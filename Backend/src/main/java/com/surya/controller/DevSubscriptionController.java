
package com.surya.controller;

import java.time.LocalDate;

import org.springframework.context.annotation.Profile;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.surya.mapper.SubscriptionMapper;
import com.surya.modal.Subscription;
import com.surya.modal.SubscriptionPlan;
import com.surya.modal.User;
import com.surya.payload.dto.SubscriptionDTO;
import com.surya.repository.SubscriptionPlanRepository;
import com.surya.repository.SubscriptionRepository;
import com.surya.services.UserService;

import com.surya.exception.SubscriptionException;
import com.surya.services.SubscriptionService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@Profile("dev")
@RequestMapping("/api/dev/subscriptions")
public class DevSubscriptionController {

    private final UserService userService;
    private final SubscriptionPlanRepository planRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final SubscriptionMapper subscriptionMapper;
    private final SubscriptionService subscriptionService;

    @PostMapping("/activate")
    @Transactional
    public ResponseEntity<SubscriptionDTO> activateDevelopmentSubscription(
            @RequestParam Long planId) throws Exception {

        User user = userService.getCurrentUser();

        // Return the existing active subscription if one exists
        var existingSubscription = subscriptionRepository
                .findActiveSubscriptionByUserId(user.getId(), LocalDate.now());

        if (existingSubscription.isPresent()) {
            return ResponseEntity.ok(
                    subscriptionMapper.toDTO(existingSubscription.get()));
        }

        // Find an active subscription plan
        SubscriptionPlan plan = planRepository.findById(planId)
                .orElseThrow(() -> new Exception("Subscription Plan Not Found"));

        if (!Boolean.TRUE.equals(plan.getIsActive())) {
            throw new Exception("Subscription Plan Is Inactive");
        }

        // Create a development-only subscription
        Subscription subscription = new Subscription();
        subscription.setUser(user);
        subscription.setPlan(plan);
        subscription.setIsActive(true);
        subscription.setNotes("Development subscription - no payment processed");

        subscription.initializeFromPlan();

        Subscription savedSubscription = subscriptionRepository.save(subscription);

        return ResponseEntity.ok(subscriptionMapper.toDTO(savedSubscription));
    }

    @PostMapping("/activate-paid")
    public ResponseEntity<SubscriptionDTO> activatePaidSubscription(
            @RequestParam Long subscriptionId,
            @RequestParam Long paymentId) throws Exception {

        User user = userService.getCurrentUser();

        Subscription subscription = subscriptionRepository
                .findById(subscriptionId)
                .orElseThrow(() -> new SubscriptionException(
                        "Subscription Not Found"));

        // Only allow the owner to activate their subscription
        if (!subscription.getUser().getId().equals(user.getId())) {
            throw new SubscriptionException(
                    "You Cannot Activate Another User's Subscription");
        }

        SubscriptionDTO activatedSubscription =
                subscriptionService.activateSubscription(
                        subscriptionId,
                        paymentId);

        return ResponseEntity.ok(activatedSubscription);
    }


}
