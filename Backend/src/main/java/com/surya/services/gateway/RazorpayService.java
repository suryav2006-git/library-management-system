
package com.surya.services.gateway;

import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.razorpay.PaymentLink;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;

import com.surya.domain.PaymentType;
import com.surya.modal.Payment;
import com.surya.modal.User;
import com.surya.payload.request.PaymentVerifyRequest;
import com.surya.payload.response.PaymentLinkResponse;

@Service
public class RazorpayService {

    @Value("${razorpay.key.id:}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret:}")
    private String razorpayKeySecret;

    @Value("${razorpay.callback.base-url:http://localhost:5173}")
    private String callbackBaseUrl;

    // --------------------------------------------------
    // CREATE PAYMENT LINK
    // --------------------------------------------------

    public PaymentLinkResponse createPaymentLink(
            User user, Payment payment) {

        try {
            RazorpayClient razorpayClient =
                    new RazorpayClient(
                            razorpayKeyId,
                            razorpayKeySecret
                    );

            long amountInPaise = Math.multiplyExact(
                    payment.getAmount(), 100L);

            JSONObject paymentLinkRequest = new JSONObject();

            paymentLinkRequest.put("amount", amountInPaise);
            paymentLinkRequest.put("currency", "INR");
            paymentLinkRequest.put(
                    "description", payment.getDescription());

            paymentLinkRequest.put(
                    "reference_id", payment.getTransactionId());

            // Customer details.
            JSONObject customer = new JSONObject();

            customer.put("name", user.getFullName());
            customer.put("email", user.getEmail());

            if (user.getPhone() != null) {
                customer.put("contact", user.getPhone());
            }

            paymentLinkRequest.put("customer", customer);

            // Notification settings.
            JSONObject notify = new JSONObject();

            notify.put("email", true);
            notify.put("sms", user.getPhone() != null);

            paymentLinkRequest.put("notify", notify);
            paymentLinkRequest.put("reminder_enable", true);

            // Callback settings.
            paymentLinkRequest.put(
                    "callback_url",
                    callbackBaseUrl + "/payment-success"
            );

            paymentLinkRequest.put("callback_method", "get");

            // Payment metadata.
            JSONObject notes = new JSONObject();

            notes.put("user_id", user.getId());
            notes.put("payment_id", payment.getId());

            if (payment.getPaymentType() == PaymentType.MEMBERSHIP) {

                notes.put(
                        "subscription_id",
                        payment.getSubscription().getId());

                notes.put(
                        "plan",
                        payment.getSubscription()
                                .getPlan().getPlanCode());

                notes.put("type", PaymentType.MEMBERSHIP);

            } else if (payment.getPaymentType() == PaymentType.FINE) {

                notes.put(
                        "fine_id",
                        payment.getFine().getId());

                notes.put("type", PaymentType.FINE);

            } else {
                throw new IllegalArgumentException(
                        "Unsupported Payment Type");
            }

            paymentLinkRequest.put("notes", notes);

            // Create Razorpay Payment Link.
            PaymentLink paymentLink =
                    razorpayClient.paymentLink.create(
                            paymentLinkRequest);

            PaymentLinkResponse response =
                    new PaymentLinkResponse();

            response.setPayment_link_url(
                    paymentLink.get("short_url"));

            response.setPayment_link_id(
                    paymentLink.get("id"));

            return response;

        } catch (RazorpayException e) {
            throw new RuntimeException(
                    "Failed to create Razorpay Payment Link", e);
        }
    }

    // --------------------------------------------------
    // FETCH PAYMENT DETAILS
    // --------------------------------------------------

    public JSONObject fetchPaymentDetails(String paymentId)
            throws Exception {

        try {
            RazorpayClient razorpay =
                    new RazorpayClient(
                            razorpayKeyId,
                            razorpayKeySecret);

            com.razorpay.Payment payment =
                    razorpay.payments.fetch(paymentId);

            return payment.toJson();

        } catch (RazorpayException e) {
            throw new Exception(
                    "Failed to fetch Payment Details", e);
        }
    }

    // --------------------------------------------------
    // FETCH PAYMENT LINK DETAILS
    // --------------------------------------------------

    public JSONObject fetchPaymentLinkDetails(
            String paymentLinkId) throws Exception {

        try {
            RazorpayClient razorpay =
                    new RazorpayClient(
                            razorpayKeyId,
                            razorpayKeySecret);

            PaymentLink paymentLink =
                    razorpay.paymentLink.fetch(paymentLinkId);

            return paymentLink.toJson();

        } catch (RazorpayException e) {
            throw new Exception(
                    "Failed to fetch Payment Link Details", e);
        }
    }

    // --------------------------------------------------
    // VERIFY PAYMENT LINK SIGNATURE
    // --------------------------------------------------

    public boolean verifyPaymentLinkSignature(
            PaymentVerifyRequest req) {

        try {
            if (req == null
                    || req.getRazorpayPaymentId() == null
                    || req.getRazorpayPaymentLinkId() == null
                    || req.getRazorpayPaymentLinkReferenceId() == null
                    || req.getRazorpayPaymentLinkStatus() == null
                    || req.getRazorpaySignature() == null
                    || razorpayKeySecret == null
                    || razorpayKeySecret.isBlank()) {

                return false;
            }

            JSONObject callbackData = new JSONObject();

            callbackData.put(
                    "payment_link_id",
                    req.getRazorpayPaymentLinkId());

            callbackData.put(
                    "payment_link_reference_id",
                    req.getRazorpayPaymentLinkReferenceId());

            callbackData.put(
                    "payment_link_status",
                    req.getRazorpayPaymentLinkStatus());

            callbackData.put(
                    "razorpay_payment_id",
                    req.getRazorpayPaymentId());

            callbackData.put(
                    "razorpay_signature",
                    req.getRazorpaySignature());

            return Utils.verifyPaymentLink(
                    callbackData,
                    razorpayKeySecret);

        } catch (Exception e) {
            System.err.println(
                    "Razorpay signature verification error: "
                    + e.getClass().getSimpleName());

            return false;
        }
    }

    // --------------------------------------------------
    // VALIDATE INDIVIDUAL PAYMENT
    // --------------------------------------------------

    public boolean isValidPayment(
            JSONObject paymentDetails, Payment payment) {

        try {
            if (paymentDetails == null || payment == null) {
                return false;
            }

            // Verify captured status.
            if (!"captured".equalsIgnoreCase(
                    paymentDetails.optString("status"))) {
                return false;
            }

            // Verify currency.
            if (!"INR".equalsIgnoreCase(
                    paymentDetails.optString("currency"))) {
                return false;
            }

            // Verify exact amount in paise.
            long expectedAmount = Math.multiplyExact(
                    payment.getAmount(), 100L);

            if (paymentDetails.optLong("amount", -1L)
                    != expectedAmount) {
                return false;
            }

            // Verify payment ID exists.
            return !paymentDetails.optString("id").isBlank();

        } catch (Exception e) {
            System.err.println(
                    "Payment validation error: "
                    + e.getClass().getSimpleName());

            return false;
        }
    }

    // --------------------------------------------------
    // VALIDATE PAYMENT LINK ASSOCIATION
    // --------------------------------------------------


    public boolean isPaymentAssociatedWithLink(
            JSONObject linkDetails,
            Payment payment,
            String paymentId) {

        try {
            if (linkDetails == null
                    || payment == null
                    || paymentId == null
                    || paymentId.isBlank()
                    || payment.getGatewayOrderId() == null) {

                return false;
            }

            // Verify the parent Payment Link ID.
            if (!payment.getGatewayOrderId().equals(
                    linkDetails.optString("id"))) {
                return false;
            }

            JSONArray payments = linkDetails.optJSONArray("payments");

            if (payments == null) {
                return false;
            }

            long expectedAmount = Math.multiplyExact(
                    payment.getAmount(), 100L);

            for (int i = 0; i < payments.length(); i++) {

                JSONObject linkedPayment = payments.optJSONObject(i);

                if (linkedPayment == null) {
                    continue;
                }

                boolean paymentIdMatches =
                        paymentId.equals(
                                linkedPayment.optString("payment_id"));

                boolean captured =
                        "captured".equalsIgnoreCase(
                                linkedPayment.optString("status"));

                boolean amountMatches =
                        linkedPayment.optLong("amount", -1L)
                                == expectedAmount;

                if (paymentIdMatches && captured && amountMatches) {
                    return true;
                }
            }

            return false;

        } catch (Exception e) {
            System.err.println(
                    "Payment Link association error: "
                    + e.getClass().getSimpleName());

            return false;
        }
    }


    // --------------------------------------------------
    // VALIDATE PAYMENT LINK AND METADATA
    // --------------------------------------------------

    public boolean isValidPaymentLink(
            JSONObject linkDetails, Payment payment) {

        try {
            if (linkDetails == null || payment == null
                    || payment.getGatewayOrderId() == null
                    || payment.getTransactionId() == null
                    || payment.getUser() == null
                    || payment.getPaymentType() == null) {

                return false;
            }

            // Verify Payment Link ID.
            if (!payment.getGatewayOrderId().equals(
                    linkDetails.optString("id"))) {
                return false;
            }

            // Verify transaction reference.
            if (!payment.getTransactionId().equals(
                    linkDetails.optString("reference_id"))) {
                return false;
            }

            // Verify amount and currency.
            long expectedAmount = Math.multiplyExact(
                    payment.getAmount(), 100L);

            if (linkDetails.optLong("amount", -1L)
                    != expectedAmount) {
                return false;
            }

            if (!"INR".equalsIgnoreCase(
                    linkDetails.optString("currency"))) {
                return false;
            }

            // Verify paid status.
            if (!"paid".equalsIgnoreCase(
                    linkDetails.optString("status"))) {
                return false;
            }

            // Verify metadata.
            JSONObject notes =
                    linkDetails.optJSONObject("notes");

            if (notes == null) {
                return false;
            }

            if (!String.valueOf(payment.getId()).equals(
                    notes.optString("payment_id"))) {
                return false;
            }

            if (!String.valueOf(payment.getUser().getId()).equals(
                    notes.optString("user_id"))) {
                return false;
            }

            if (!payment.getPaymentType().toString().equals(
                    notes.optString("type"))) {
                return false;
            }

            // Validate fine payment.
            if (payment.getPaymentType() == PaymentType.FINE) {

                return payment.getFine() != null
                        && String.valueOf(
                                payment.getFine().getId()).equals(
                                        notes.optString("fine_id"));
            }

            // Validate membership payment.
            if (payment.getPaymentType() == PaymentType.MEMBERSHIP) {

                return payment.getSubscription() != null
                        && payment.getSubscription().getPlan() != null
                        && String.valueOf(
                                payment.getSubscription().getId()).equals(
                                        notes.optString("subscription_id"))
                        && payment.getSubscription().getPlan()
                                .getPlanCode().equals(
                                        notes.optString("plan"));
            }

            return false;

        } catch (Exception e) {
            System.err.println(
                    "Payment Link validation error: "
                    + e.getClass().getSimpleName());

            return false;
        }
    }
}
