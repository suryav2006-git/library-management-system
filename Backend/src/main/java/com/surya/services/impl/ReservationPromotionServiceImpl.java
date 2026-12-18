package com.surya.services.impl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.surya.modal.Book;
import com.surya.modal.Reservation;
import com.surya.domain.ReservationStatus;
import com.surya.repository.BookRepository;
import com.surya.repository.ReservationRepository;
import com.surya.services.ReservationPromotionService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReservationPromotionServiceImpl implements ReservationPromotionService {

    private final BookRepository bookRepository;
    private final ReservationRepository reservationRepository;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void promoteNextReservation(Long bookId) {

        // 1. Lock the book to prevent concurrent promotion.
        Book book = bookRepository.findByIdForUpdate(bookId)
                .orElse(null);

        if (book == null) {
            return;
        }

        // 2. Find reservations that are already AVAILABLE.
        List<Reservation> availableReservations =
                reservationRepository.findByBookIdAndStatusOrderByQueuePositionAsc(
                        bookId, ReservationStatus.AVAILABLE);

        // 3. Check whether another reservation can be promoted.
        if (book.getAvailableCopies() <= availableReservations.size()) {
            return;
        }

        // 4. Find the oldest PENDING reservation.
        List<Reservation> pendingReservations =
                reservationRepository.findByBookIdAndStatusOrderByQueuePositionAsc(
                        bookId, ReservationStatus.PENDING);

        if (pendingReservations.isEmpty()) {
            return;
        }

        // 5. Promote the first reservation in the queue.
        Reservation nextReservation = pendingReservations.get(0);

        LocalDateTime now = LocalDateTime.now();

        nextReservation.setStatus(ReservationStatus.AVAILABLE);
        nextReservation.setAvailableAt(now);
        nextReservation.setAvailableUntil(now.plusHours(48));

        reservationRepository.save(nextReservation);
    }
}