package com.surya.services.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.surya.domain.PaymentGateway;
import com.surya.domain.PaymentType;
import com.surya.exception.SubscriptionException;
import com.surya.mapper.SubscriptionMapper;
import com.surya.modal.Subscription;
import com.surya.modal.SubscriptionPlan;
import com.surya.modal.User;
import com.surya.payload.dto.SubscriptionDTO;
import com.surya.payload.request.PaymentInitiateRequest;
import com.surya.payload.response.PaymentInitiateResponse;
import com.surya.repository.SubscriptionPlanRepository;
import com.surya.repository.SubscriptionRepository;
import com.surya.services.PaymentService;
import com.surya.services.SubscriptionService;
import com.surya.services.UserService;

import com.surya.domain.PaymentStatus;
import com.surya.domain.PaymentType;
import com.surya.modal.Payment;
import com.surya.repository.PaymentRepository;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SubscriptionImpl implements SubscriptionService {

    private final SubscriptionRepository subscriptionRepository;
    private final SubscriptionMapper subscriptionMapper;
    private final UserService userService;
    private final SubscriptionPlanRepository subscriptionPlanRepository;
    private final PaymentService paymentService;
    private final PaymentRepository paymentRepository;

    @Override
    public PaymentInitiateResponse subscribe(SubscriptionDTO subscriptionDTO) throws Exception {

        User user = userService.getCurrentUser();

        SubscriptionPlan plan = subscriptionPlanRepository
                .findById(subscriptionDTO.getPlanId()).orElseThrow(
                        () -> new Exception("Plan Not Found!"));

        Subscription subscription = subscriptionMapper.toEntity(subscriptionDTO, plan, user);
        subscription.initializeFromPlan();
        subscription.setIsActive(false);
        Subscription savedSubscription = subscriptionRepository.save(subscription);

        // create payment( todo)

        PaymentInitiateRequest paymentInitiateRequest = PaymentInitiateRequest.builder()
                .userId(user.getId())
                .subscriptionId(subscription.getId())
                .paymentType(PaymentType.MEMBERSHIP)
                .gateway(PaymentGateway.RAZORPAY)
                .amount(subscription.getPrice())
                .description("Library Subscription - " + plan.getName())
                .build();

        return paymentService.initiatePayment(paymentInitiateRequest);
    }

    @Override
    public SubscriptionDTO getUsersActiveSubscription(Long userId) throws Exception {

        User user = userService.getCurrentUser();

        Subscription subscription = subscriptionRepository
                .findActiveSubscriptionByUserId(user.getId(), LocalDate.now())
                .orElseThrow(() -> new SubscriptionException("No Active Subscription Found!"));

        return subscriptionMapper.toDTO(subscription);
    }

    @Override
    public SubscriptionDTO cancelSubscription(
            Long subscriptionId,
            String reason
    ) throws SubscriptionException {

        User currentUser;

        try {
            currentUser = userService.getCurrentUser();
        } catch (Exception e) {
            throw new SubscriptionException("Unable to identify authenticated user");
        }

        Subscription subscription = subscriptionRepository
                .findById(subscriptionId)
                .orElseThrow(
                        () -> new SubscriptionException(
                                "Subscription Not Found With Id : " + subscriptionId
                        )
                );

        // Verify subscription ownership
        if (!subscription.getUser().getId().equals(currentUser.getId())) {
            throw new SubscriptionException(
                    "You Are Not Authorized To Cancel This Subscription!"
            );
        }

        if (!Boolean.TRUE.equals(subscription.getIsActive())) {
            throw new SubscriptionException(
                    "Subscription Is Already Inactive!"
            );
        }

        subscription.setIsActive(false);
        subscription.setCancelledAt(LocalDateTime.now());
        subscription.setCancellationReason(
                reason != null && !reason.isBlank()
                        ? reason
                        : "Cancelled By User"
        );

        subscription = subscriptionRepository.save(subscription);

        return subscriptionMapper.toDTO(subscription);
    }

    @Override
    @Transactional
    public SubscriptionDTO activateSubscription(
            Long subscriptionId,
            Long paymentId
    ) throws SubscriptionException {

        Subscription subscription = subscriptionRepository.findByIdForUpdate(subscriptionId)
            .orElseThrow(
                    () -> new SubscriptionException(
                            "Subscription Not Found!"
                    )
            );

        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(
                        () -> new SubscriptionException(
                                "Payment Not Found!"
                        )
                );

        // Payment must be successfully verified
        if (payment.getStatus() != PaymentStatus.SUCCESS) {
            throw new SubscriptionException(
                    "Subscription Cannot Be Activated Without Successful Payment!"
            );
        }

        // Only membership payments can activate subscriptions
        if (payment.getPaymentType() != PaymentType.MEMBERSHIP) {
            throw new SubscriptionException(
                    "Invalid Payment Type For Subscription Activation!"
            );
        }

        // Payment must reference this exact subscription
        if (payment.getSubscription() == null ||
                !payment.getSubscription().getId().equals(subscriptionId)) {
            throw new SubscriptionException(
                    "Payment Does Not Belong To This Subscription!"
            );
        }

        // Payment and subscription must belong to the same user
        if (payment.getUser() == null ||
                !payment.getUser().getId().equals(subscription.getUser().getId())) {
            throw new SubscriptionException(
                    "Payment And Subscription User Mismatch!"
            );
        }

        // Prevent repeated activation
        if (Boolean.TRUE.equals(subscription.getIsActive())) {
            return subscriptionMapper.toDTO(subscription);
        }

        // Cancelled subscriptions cannot be reactivated
        if (subscription.getCancelledAt() != null) {
            throw new SubscriptionException(
                    "Cancelled Subscription Cannot Be Reactivated!"
            );
        }

        // Expired subscriptions cannot be reactivated using an old payment
        if (subscription.isExpired()) {
            throw new SubscriptionException(
                    "Expired Subscription Cannot Be Reactivated!"
            );
        }

        subscription.setIsActive(true);

        subscription = subscriptionRepository.save(subscription);

        return subscriptionMapper.toDTO(subscription);
    }

    @Override
    public List<SubscriptionDTO> getAllSubscriptions(Pageable pageable) {

        List<Subscription> subscriptions = subscriptionRepository.findAll();

        return subscriptionMapper.toDTOList(subscriptions);
    }

    @Override
    public void deactivateExpiredSubscriptions() throws Exception {
        List<Subscription> expiredSubscriptions = subscriptionRepository
                .findExpiredActiveSubscription(LocalDate.now());

        for (Subscription subscription : expiredSubscriptions) {
            subscription.setIsActive(false);
            subscriptionRepository.save(subscription);
        }
    }

}
