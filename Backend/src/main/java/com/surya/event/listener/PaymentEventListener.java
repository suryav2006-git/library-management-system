
package com.surya.event.listener;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.surya.modal.Payment;
import com.surya.services.FineService;
import com.surya.services.SubscriptionService;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class PaymentEventListener {

    private final SubscriptionService subscriptionService;
    private final FineService fineService;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void handlePaymentSuccess(Payment payment) throws Exception {

        switch (payment.getPaymentType()) {

            case FINE:
            case LOST_BOOK_PENALTY:
            case DAMAGED_BOOK_PENALTY:

                if (payment.getFine() == null) {
                    throw new IllegalStateException(
                            "Fine not associated with successful payment");
                }

                fineService.markFineAsPaid(
                        payment.getFine().getId(),
                        payment.getAmount(),
                        payment.getTransactionId()
                );
                break;

            case MEMBERSHIP:

                if (payment.getSubscription() == null) {
                    throw new IllegalStateException(
                            "Subscription not associated with successful payment");
                }

                subscriptionService.activateSubscription(
                        payment.getSubscription().getId(),
                        payment.getId()
                );
                break;

            case REFUND:
                break;

            default:
                break;
        }
    }
}
