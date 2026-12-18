package com.surya.repository;

import java.util.Optional;
import java.time.LocalDateTime;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;

import com.surya.domain.ReservationStatus;
import java.util.List;
import com.surya.modal.Reservation;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

        @Lock(LockModeType.PESSIMISTIC_WRITE)
        @Query("SELECT r FROM Reservation r WHERE r.id = :reservationId")
        Optional<Reservation> findByIdForUpdate(
                @Param("reservationId") Long reservationId);

        @Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END FROM Reservation r " +
                        "WHERE r.user.id = :userId AND r.book.id = :bookId " +
                        "AND (r.status = 'PENDING' OR r.status = 'AVAILABLE') ")
        boolean hasActiveReservation(
                        @Param("userId") Long userId, @Param("bookId") Long bookId);

        @Query("SELECT COUNT(r) FROM Reservation r WHERE r.user.id = :userId " +
                        "AND (r.status = 'PENDING' OR r.status = 'AVAILABLE') ")
        long countActiveReservationsByUser(@Param("userId") Long userId);

        @Query("SELECT COUNT(r) FROM Reservation r WHERE r.book.id = :bookId " +
                        "AND r.status = 'PENDING' ")
        long countPendingReservationsByBook(@Param("bookId") Long bookId);

        @Query("SELECT r FROM Reservation r WHERE " +
                        "(:userId IS NULL OR r.user.id = :userId) AND " +
                        "(:bookId IS NULL OR r.book.id = :bookId) AND " +
                        "(:status IS NULL OR r.status = :status) AND " +
                        "(:activeOnly = false OR (r.status = 'PENDING' OR r.status = 'AVAILABLE'))")
        Page<Reservation> searchReservationsWithFilters(
                        @Param("userId") Long userId,
                        @Param("bookId") Long bookId,
                        @Param("status") ReservationStatus status,
                        @Param("activeOnly") boolean activeOnly,
                        Pageable pageable);

        List<Reservation> findByBookIdAndStatusOrderByQueuePositionAsc(
                Long bookId,
                ReservationStatus status
        );

        List<Reservation> findByStatusAndAvailableUntilBefore(
                ReservationStatus status,
                LocalDateTime dateTime
        );

        Optional<Reservation> findFirstByBook_IdAndUser_IdAndStatusOrderByQueuePositionAsc(
                Long bookId,
                Long userId,
                ReservationStatus status
        );

        @Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END " +
               "FROM Reservation r " +
               "WHERE r.book.id = :bookId " +
               "AND r.status = 'AVAILABLE' " +
               "AND r.user.id <> :userId " +
               "AND r.availableUntil > :now")
        boolean hasAvailableReservationForAnotherUser(
                @Param("bookId") Long bookId,
                @Param("userId") Long userId,
                @Param("now") LocalDateTime now
        );

        @Query("SELECT COALESCE(MAX(r.queuePosition), 0) " +
               "FROM Reservation r " +
               "WHERE r.book.id = :bookId")
        Integer findMaxQueuePositionByBookId(
                @Param("bookId") Long bookId);
}
