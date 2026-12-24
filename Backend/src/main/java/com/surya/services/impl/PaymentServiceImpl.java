
package com.surya.services.impl;

import java.time.LocalDateTime;
import java.util.Objects;
import java.util.UUID;

import org.json.JSONObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.surya.domain.FineStatus;
import com.surya.domain.PaymentGateway;
import com.surya.domain.PaymentStatus;
import com.surya.domain.PaymentType;
import com.surya.event.publisher.PaymentEventPublisher;
import com.surya.mapper.PaymentMapper;
import com.surya.modal.Fine;
import com.surya.modal.Payment;
import com.surya.modal.Subscription;
import com.surya.modal.User;
import com.surya.payload.dto.PaymentDTO;
import com.surya.payload.request.PaymentInitiateRequest;
import com.surya.payload.request.PaymentVerifyRequest;
import com.surya.payload.response.PaymentInitiateResponse;
import com.surya.payload.response.PaymentLinkResponse;
import com.surya.repository.FineRepository;
import com.surya.repository.PaymentRepository;
import com.surya.repository.SubscriptionRepository;
import com.surya.services.PaymentService;
import com.surya.services.UserService;
import com.surya.services.gateway.RazorpayService;

import org.json.JSONArray;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final FineRepository fineRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PaymentRepository paymentRepository;
    private final RazorpayService razorpayService;
    private final PaymentMapper paymentMapper;
    private final PaymentEventPublisher paymentEventPublisher;
    private final UserService userService;

    @Override
    public PaymentInitiateResponse initiatePayment(
            PaymentInitiateRequest request) throws Exception {

        // 1. Identify the authenticated user.
        User user = userService.getCurrentUser();

        if (request == null) {
            throw new Exception("Invalid Payment Request");
        }

        if (!user.getId().equals(request.getUserId())) {
            throw new Exception(
                    "Payment User ID Does Not Match Authenticated User");
        }

        // 2. Validate amount and gateway.
        if (request.getAmount() == null || request.getAmount() <= 0) {
            throw new Exception("Invalid Payment Amount");
        }

        if (request.getGateway() != PaymentGateway.RAZORPAY) {
            throw new Exception("Unsupported Payment Gateway");
        }

        if (request.getPaymentType() == null) {
            throw new Exception("Invalid Payment Type");
        }

        // 3. Create payment record.
        Payment payment = new Payment();

        payment.setUser(user);
        payment.setPaymentType(request.getPaymentType());
        payment.setGateway(request.getGateway());
        payment.setAmount(request.getAmount());
        payment.setDescription(request.getDescription());
        payment.setStatus(PaymentStatus.PENDING);
        payment.setTransactionId("TXN_" + UUID.randomUUID());
        payment.setInitiatedAt(LocalDateTime.now());

        // 4. Validate fine payment.
        if (request.getPaymentType() == PaymentType.FINE) {

            if (request.getFineId() == null
                    || request.getSubscriptionId() != null) {
                throw new Exception("Invalid Fine Payment Request");
            }

            Fine fine = fineRepository.findById(request.getFineId())
                    .orElseThrow(() -> new Exception("Fine Not Found"));

            if (!fine.getUser().getId().equals(user.getId())) {
                throw new Exception(
                        "You Are Not Authorized To Pay This Fine");
            }

            if (fine.getStatus() != FineStatus.PENDING) {
                throw new Exception(
                        "This Fine Is Not Available For Payment");
            }

            if (!Objects.equals(request.getAmount(), fine.getAmount())) {
                throw new Exception(
                        "Payment Amount Does Not Match Fine Amount");
            }

            payment.setFine(fine);
        }

        // 5. Validate membership payment.
        else if (request.getPaymentType() == PaymentType.MEMBERSHIP) {

            if (request.getSubscriptionId() == null
                    || request.getFineId() != null) {
                throw new Exception(
                        "Invalid Membership Payment Request");
            }

            Subscription subscription = subscriptionRepository
                    .findById(request.getSubscriptionId())
                    .orElseThrow(() ->
                            new Exception("Subscription Not Found"));

            if (subscription.getUser() == null
                    || !subscription.getUser().getId().equals(user.getId())) {
                throw new Exception(
                        "You Are Not Authorized To Pay For This Subscription");
            }

            if (Boolean.TRUE.equals(subscription.getIsActive())) {
                throw new Exception(
                        "Subscription Is Already Active");
            }

            if (subscription.getCancelledAt() != null) {
                throw new Exception(
                        "Cancelled Subscription Cannot Be Paid");
            }

            if (!Objects.equals(
                    request.getAmount(), subscription.getPrice())) {
                throw new Exception(
                        "Payment Amount Does Not Match Subscription Price");
            }

            payment.setSubscription(subscription);

        } else {
            throw new Exception("Unsupported Payment Type");
        }

        // 6. Save payment before creating Razorpay Payment Link.
        payment = paymentRepository.save(payment);

        // 7. Create Razorpay Payment Link.
        PaymentLinkResponse paymentLinkResponse =
                razorpayService.createPaymentLink(user, payment);

        if (paymentLinkResponse == null
                || paymentLinkResponse.getPayment_link_id() == null
                || paymentLinkResponse.getPayment_link_url() == null) {
            throw new Exception(
                    "Failed To Create Razorpay Payment Link");
        }

        // 8. Update payment with Razorpay details.
        payment.setGatewayOrderId(
                paymentLinkResponse.getPayment_link_id());

        payment.setStatus(PaymentStatus.PROCESSING);

        paymentRepository.save(payment);

        // 9. Return checkout response.
        return PaymentInitiateResponse.builder()
                .paymentId(payment.getId())
                .gateway(payment.getGateway())
                .checkoutUrl(paymentLinkResponse.getPayment_link_url())
                .transactionId(payment.getTransactionId())
                .amount(payment.getAmount())
                .description(payment.getDescription())
                .success(true)
                .message("Payment Initiated Successfully")
                .build();
    }

    @Override
    public Page<PaymentDTO> getMyPayments(Pageable pageable)
            throws Exception {

        User currentUser = userService.getCurrentUser();

        Page<Payment> payments = paymentRepository.findByUserId(
                currentUser.getId(), pageable);

        return payments.map(paymentMapper::toDTO);
    }

    @Override
    @Transactional
    public PaymentDTO verifyPayment(PaymentVerifyRequest req)
            throws Exception {

        // 1. Validate callback input.
        if (req == null
                || req.getRazorpayPaymentId() == null
                || req.getRazorpayPaymentId().isBlank()
                || req.getRazorpayPaymentLinkId() == null
                || req.getRazorpayPaymentLinkId().isBlank()
                || req.getRazorpayPaymentLinkReferenceId() == null
                || req.getRazorpayPaymentLinkReferenceId().isBlank()
                || req.getRazorpayPaymentLinkStatus() == null
                || req.getRazorpaySignature() == null
                || req.getRazorpaySignature().isBlank()) {

            throw new Exception("Invalid Razorpay Callback Data");
        }

        // 2. Verify callback signature before trusting callback data.
        if (!razorpayService.verifyPaymentLinkSignature(req)) {
            throw new Exception("Invalid Razorpay Payment Signature");
        }

        // 3. Require a paid callback.
        if (!"paid".equalsIgnoreCase(
                req.getRazorpayPaymentLinkStatus())) {
            throw new Exception("Razorpay Payment Link Is Not Paid");
        }

        // 4. Identify authenticated user.
        User currentUser = userService.getCurrentUser();

        // 5. Find payment using signed transaction reference.
        // Pessimistic lock prevents concurrent verification updates.
        Payment payment = paymentRepository
                .findByTransactionIdForUpdate(
                        req.getRazorpayPaymentLinkReferenceId())
                .orElseThrow(() ->
                        new Exception("Payment Record Not Found"));

        // 6. Verify payment ownership.
        if (payment.getUser() == null
                || !payment.getUser().getId().equals(
                        currentUser.getId())) {
            throw new Exception(
                    "Unauthorized Payment Verification");
        }

        // 7. Verify payment gateway.
        if (payment.getGateway() != PaymentGateway.RAZORPAY) {
            throw new Exception("Invalid Payment Gateway");
        }

        // 8. Verify Razorpay Payment Link ID.
        if (payment.getGatewayOrderId() == null
                || !payment.getGatewayOrderId().equals(
                        req.getRazorpayPaymentLinkId())) {
            throw new Exception("Payment Link ID Mismatch");
        }

        // 9. Handle duplicate verification idempotently.
        if (payment.getStatus() == PaymentStatus.SUCCESS) {

            if (!req.getRazorpayPaymentId().equals(
                    payment.getGatewayPaymentId())) {
                throw new Exception(
                        "Payment Already Completed With Another Transaction");
            }

            return paymentMapper.toDTO(payment);
        }

        // 10. Verify payment is in a processable state.
        if (payment.getStatus() != PaymentStatus.PENDING
                && payment.getStatus() != PaymentStatus.PROCESSING) {
            throw new Exception(
                    "Payment Cannot Be Verified In Its Current State");
        }

        // 11. Fetch original Payment Link directly from Razorpay.
        JSONObject linkDetails =
                razorpayService.fetchPaymentLinkDetails(
                        req.getRazorpayPaymentLinkId());


        // 12. Validate Payment Link, transaction reference,
        // amount, currency, status and metadata.
        if (!razorpayService.isValidPaymentLink(
                linkDetails, payment)) {
            throw new Exception(
                    "Razorpay Payment Link Verification Failed");
        }

        // 13. Verify callback payment belongs to this Payment Link.
        if (!razorpayService.isPaymentAssociatedWithLink(
                linkDetails,
                payment,
                req.getRazorpayPaymentId())) {
            throw new Exception(
                    "Payment Is Not Associated With This Payment Link");
        }

        // 14. Fetch individual payment directly from Razorpay.
        JSONObject paymentDetails =
                razorpayService.fetchPaymentDetails(
                        req.getRazorpayPaymentId());

        // 15. Validate captured status, amount and currency.
        if (!razorpayService.isValidPayment(
                paymentDetails, payment)) {
            throw new Exception(
                    "Razorpay Payment Verification Failed");
        }

        // 16. Ensure fetched payment ID matches callback payment ID.
        if (!req.getRazorpayPaymentId().equals(
                paymentDetails.optString("id"))) {
            throw new Exception(
                    "Razorpay Payment ID Mismatch");
        }

        // 17. Update payment record.
        payment.setGatewayPaymentId(
                req.getRazorpayPaymentId());

        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setCompletedAt(LocalDateTime.now());

        payment = paymentRepository.save(payment);

        // 18. Publish success event.
        // Subscription/fine activation should happen through
        // the AFTER_COMMIT event listener.
        paymentEventPublisher.publishPaymentSuccessEvent(payment);

        return paymentMapper.toDTO(payment);
    }


    @Override
    @Transactional
    public PaymentDTO reconcilePayment(String transactionId)
            throws Exception {

        // 1. Validate transaction reference.
        if (transactionId == null || transactionId.isBlank()) {
            throw new Exception("Invalid Transaction ID");
        }

        // 2. Identify authenticated user.
        User currentUser = userService.getCurrentUser();

        // 3. Fetch and lock the existing payment record.
        Payment payment = paymentRepository
                .findByTransactionIdForUpdate(transactionId)
                .orElseThrow(() ->
                        new Exception("Payment Record Not Found"));

        // 4. Verify ownership.
        if (payment.getUser() == null
                || !payment.getUser().getId().equals(currentUser.getId())) {
            throw new Exception("Unauthorized Payment Reconciliation");
        }

        // 5. Verify gateway.
        if (payment.getGateway() != PaymentGateway.RAZORPAY) {
            throw new Exception("Invalid Payment Gateway");
        }

        // 6. Handle already successful payment idempotently.
        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            return paymentMapper.toDTO(payment);
        }

        // 7. Only PROCESSING or PENDING payments can be reconciled.
        if (payment.getStatus() != PaymentStatus.PROCESSING
                && payment.getStatus() != PaymentStatus.PENDING) {
            throw new Exception("Payment Cannot Be Reconciled");
        }

        if (payment.getGatewayOrderId() == null
                || payment.getGatewayOrderId().isBlank()) {
            throw new Exception("Razorpay Payment Link ID Not Found");
        }

        // 8. Fetch Payment Link directly from Razorpay.
        JSONObject linkDetails =
                razorpayService.fetchPaymentLinkDetails(
                        payment.getGatewayOrderId());

        // 9. Validate link, reference, amount, currency and metadata.
        if (!razorpayService.isValidPaymentLink(linkDetails, payment)) {
            throw new Exception("Razorpay Payment Link Verification Failed");
        }

        // 10. Find the captured payment associated with this link.
        JSONArray linkedPayments = linkDetails.optJSONArray("payments");

        if (linkedPayments == null || linkedPayments.length() == 0) {
            throw new Exception("No Captured Payment Found In Razorpay");
        }

        String capturedPaymentId = null;

        for (int i = 0; i < linkedPayments.length(); i++) {

            JSONObject linkedPayment = linkedPayments.optJSONObject(i);

            if (linkedPayment == null) {
                continue;
            }

            boolean captured =
                    "captured".equalsIgnoreCase(
                            linkedPayment.optString("status"));

            long expectedAmount =
                    Math.multiplyExact(payment.getAmount(), 100L);

            boolean correctAmount =
                    linkedPayment.optLong("amount", -1L) == expectedAmount;

            String candidatePaymentId =
                    linkedPayment.optString("payment_id");

            if (captured && correctAmount
                    && !candidatePaymentId.isBlank()) {

                if (capturedPaymentId != null) {
                    throw new Exception(
                            "Multiple Captured Payments Found For This Payment Link");
                }

                capturedPaymentId = candidatePaymentId;
            }
        }

        if (capturedPaymentId == null) {
            throw new Exception("No Matching Captured Payment Found");
        }

        // 11. Verify payment-to-link association.
        if (!razorpayService.isPaymentAssociatedWithLink(
                linkDetails, payment, capturedPaymentId)) {
            throw new Exception("Payment Is Not Associated With This Payment Link");
        }

        // 12. Fetch individual payment directly from Razorpay.
        JSONObject paymentDetails =
                razorpayService.fetchPaymentDetails(capturedPaymentId);

        // 13. Validate captured status, amount and currency.
        if (!razorpayService.isValidPayment(paymentDetails, payment)) {
            throw new Exception("Razorpay Payment Verification Failed");
        }

        // 14. Verify the fetched payment ID.
        if (!capturedPaymentId.equals(paymentDetails.optString("id"))) {
            throw new Exception("Razorpay Payment ID Mismatch");
        }

        // 15. Update existing payment record.
        payment.setGatewayPaymentId(capturedPaymentId);
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setCompletedAt(LocalDateTime.now());

        payment = paymentRepository.save(payment);

        // 16. Publish success event after successful verification.
        paymentEventPublisher.publishPaymentSuccessEvent(payment);

        return paymentMapper.toDTO(payment);
    }


    @Override
    public Page<PaymentDTO> getAllPayments(Pageable pageable) {

        Page<Payment> payments = paymentRepository.findAll(pageable);

        return payments.map(paymentMapper::toDTO);
    }
}
