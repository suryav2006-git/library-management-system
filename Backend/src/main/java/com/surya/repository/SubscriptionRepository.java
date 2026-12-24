package com.surya.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;

import com.surya.modal.Subscription;

public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {

    @Query("select s from Subscription s where s.user.id = :userId AND " +
            "s.isActive = true and " +
            "s.startDate <= :today and s.endDate >= :today ")
    Optional<Subscription> findActiveSubscriptionByUserId(
            @Param("userId") Long userId,
            @Param("today") LocalDate today);

    @Query("select s from Subscription s where s.isActive = true " +
            "AND s.endDate < :today ")
    List<Subscription> findExpiredActiveSubscription(
            @Param("today") LocalDate today);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Subscription s WHERE s.id = :subscriptionId")
    Optional<Subscription> findByIdForUpdate(
            @Param("subscriptionId") Long subscriptionId
    );

}
