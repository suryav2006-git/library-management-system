
package com.surya.services.impl;

import java.time.LocalDateTime;
import java.util.List;
import com.surya.services.ReservationPromotionService;
import com.surya.exception.BookAlreadyAvailableException;
import com.surya.exception.ActiveBookLoanException;
import com.surya.exception.DuplicateReservationException;
import com.surya.exception.ReservationLimitExceededException;
import com.surya.exception.ReservationCannotBeCancelledException;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.transaction.annotation.Isolation;
import com.surya.domain.BookLoanStatus;
import com.surya.domain.ReservationStatus;
import com.surya.domain.UserRole;
import com.surya.mapper.ReservationMapper;
import com.surya.modal.Book;
import com.surya.modal.Reservation;
import com.surya.modal.User;
import com.surya.payload.dto.ReservationDTO;
import com.surya.payload.request.CheckoutRequest;
import com.surya.payload.request.ReservationRequest;
import com.surya.payload.request.ReservationSearchRequest;
import com.surya.payload.response.PageResponse;
import com.surya.repository.BookLoanRepository;
import com.surya.repository.BookRepository;
import com.surya.repository.ReservationRepository;
import com.surya.services.BookLoanService;
import com.surya.services.ReservationService;
import com.surya.services.UserService;
import com.surya.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReservationServiceImpl implements ReservationService {

    private final BookLoanRepository bookLoanRepository;
    private final UserService userService;
    private final BookRepository bookRepository;
    private final ReservationRepository reservationRepository;
    private final ReservationMapper reservationMapper;
    private final BookLoanService bookLoanService;
    private final ReservationPromotionService reservationPromotionService;
    private final UserRepository userRepository;

    private final int MAX_RESERVATION = 5;

    @Override
    @Transactional(
        rollbackFor = Exception.class,
        isolation = Isolation.READ_COMMITTED
    )
    public ReservationDTO createReservation(ReservationRequest reservationRequest) throws Exception {
        User user = userService.getCurrentUser();
        return createReservationForUser(reservationRequest, user.getId());
    }

    @Override
    @Transactional(
        rollbackFor = Exception.class,
        isolation = Isolation.READ_COMMITTED
    )
    public ReservationDTO createReservationForUser(
            ReservationRequest reservationRequest, Long userId) throws Exception {

        // 1. Lock the user to prevent concurrent reservation-limit violations
        User user = userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new Exception("User Not Found"));

        // 2. Lock the book to prevent concurrent booking/availability conflicts
        Book book = bookRepository.findByIdForUpdate(reservationRequest.getBookId())
                .orElseThrow(() -> new Exception("Book Not Found"));

        // 3. Check whether the user already has an active loan for this book
        boolean alreadyHasLoan = bookLoanRepository.existsByUserIdAndBookIdAndStatus(
                userId, book.getId(), BookLoanStatus.CHECKED_OUT);

        if (alreadyHasLoan) {
            throw new ActiveBookLoanException(
                    "You Already Have A Loan On This Book");
        }

        // 4. Prevent duplicate active reservations
        if (reservationRepository.hasActiveReservation(userId, book.getId())) {
            throw new DuplicateReservationException(
                    "You Already Have A Reservation on This Book");
        }

        // 5. Reservation is allowed only when no copies are available
        if (book.getAvailableCopies() > 0) {
            throw new BookAlreadyAvailableException(
                    "Book Is Already Available");
        }

        // 6. Enforce the maximum active reservation limit
        long activeReservation =
                reservationRepository.countActiveReservationsByUser(userId);

        if (activeReservation >= MAX_RESERVATION) {
            throw new ReservationLimitExceededException(
                    "You Have Reserved " + MAX_RESERVATION + " Times");
        }

        // 7. Create the reservation
        Reservation reservation = new Reservation();
        reservation.setUser(user);
        reservation.setBook(book);
        reservation.setStatus(ReservationStatus.PENDING);
        reservation.setReservedAt(LocalDateTime.now());
        reservation.setNotificationSent(false);
        reservation.setNotes(reservationRequest.getNotes());

        // 8. Assign the next queue position
        Integer maxQueuePosition =
                reservationRepository.findMaxQueuePositionByBookId(book.getId());

        int queuePosition = (maxQueuePosition == null ? 0 : maxQueuePosition) + 1;

        reservation.setQueuePosition(queuePosition);

        // 9. Save and return
        Reservation savedReservation = reservationRepository.save(reservation);

        return reservationMapper.toDTO(savedReservation);
    }


    @Override
    @Transactional(rollbackFor = Exception.class)
    public ReservationDTO cancelReservation(Long reservationId) throws Exception {

        // 1. Find the reservation to identify its associated book.
        Reservation existingReservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new Exception(
                        "Reservation Not Found With Id : " + reservationId));

        Long bookId = existingReservation.getBook().getId();

        // 2. Lock the book first.
        Book book = bookRepository.findByIdForUpdate(bookId)
                .orElseThrow(() -> new Exception("Book Not Found"));

        // 3. Lock the reservation after locking the book.
        Reservation reservation = reservationRepository.findByIdForUpdate(reservationId)
                .orElseThrow(() -> new Exception(
                        "Reservation Not Found With Id : " + reservationId));

        User currentUser = userService.getCurrentUser();

        // 4. Verify ownership or admin permission.
        if (!reservation.getUser().getId().equals(currentUser.getId())
                && currentUser.getRole() != UserRole.ROLE_ADMIN) {
            throw new Exception("You Can Only Cancel Your Own Reservation");
        }

        // 5. Remember whether this reservation was AVAILABLE.
        boolean wasAvailable =
                reservation.getStatus() == ReservationStatus.AVAILABLE;

        // 6. Validate cancellation eligibility.
        if (!reservation.canBeCancelled()) {
            throw new ReservationCannotBeCancelledException(
                    "Reservation Cannot Be Cancelled (Current Status : "
                            + reservation.getStatus() + ")");
        }

        // 7. Cancel the reservation.
        reservation.setStatus(ReservationStatus.CANCELLED);
        reservation.setCancelledAt(LocalDateTime.now());

        Reservation savedReservation = reservationRepository.save(reservation);

        // 8. Promote the next user if this reservation was AVAILABLE.
        if (wasAvailable) {
            reservationPromotionService.promoteNextReservation(book.getId());
        }

        return reservationMapper.toDTO(savedReservation);
    }


    @Override
    @Transactional(rollbackFor = Exception.class)
    public ReservationDTO fulfillReservation(Long reservationId) throws Exception {

        // 1. Find the reservation to identify its book.
        Reservation existingReservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new Exception(
                        "Reservation Not Found With ID : " + reservationId));

        Long bookId = existingReservation.getBook().getId();

        // 2. Lock the book first.
        Book book = bookRepository.findByIdForUpdate(bookId)
                .orElseThrow(() -> new Exception("Book Not Found"));

        // 3. Lock the reservation.
        Reservation reservation = reservationRepository.findByIdForUpdate(reservationId)
                .orElseThrow(() -> new Exception(
                        "Reservation Not Found With ID : " + reservationId));

        // 4. Validate reservation status.
        if (reservation.getStatus() != ReservationStatus.AVAILABLE) {
            throw new Exception("Only AVAILABLE reservations can be fulfilled");
        }

        // 5. Validate book availability.
        if (book.getAvailableCopies() <= 0) {
            throw new Exception("Reservation Is Not Available For Pickup");
        }

        // 6. Prepare checkout request.
        CheckoutRequest request = new CheckoutRequest();
        request.setBookId(book.getId());
        request.setNotes("Assigned Book By Admin");

        // 7. Checkout the book.
        bookLoanService.checkoutBookForUser(
                reservation.getUser().getId(), request);

        // 8. Mark reservation as fulfilled.
        reservation.setStatus(ReservationStatus.FULFILLED);
        reservation.setFulfilledAt(LocalDateTime.now());

        Reservation savedReservation = reservationRepository.save(reservation);

        return reservationMapper.toDTO(savedReservation);
    }

    @Override
    public PageResponse<ReservationDTO> getMyReservations(
            ReservationSearchRequest searchRequest) throws Exception {

        User user = userService.getCurrentUser();
        searchRequest.setUserId(user.getId());

        return searchReservations(searchRequest);
    }

    @Override
    public PageResponse<ReservationDTO> searchReservations(
            ReservationSearchRequest searchRequest) {

        Pageable pageable = createPageable(searchRequest);

        Page<Reservation> reservationPage =
                reservationRepository.searchReservationsWithFilters(
                        searchRequest.getUserId(),
                        searchRequest.getBookId(),
                        searchRequest.getStatus(),
                        searchRequest.getActiveOnly() != null
                                ? searchRequest.getActiveOnly()
                                : false,
                        pageable);

        return buildPageResponse(reservationPage);
    }

    private PageResponse<ReservationDTO> buildPageResponse(
            Page<Reservation> reservationPage) {

        List<ReservationDTO> dtos = reservationPage.getContent().stream()
                .map(reservationMapper::toDTO)
                .toList();

        PageResponse<ReservationDTO> response = new PageResponse<>();

        response.setContent(dtos);
        response.setPageNumber(reservationPage.getNumber());
        response.setPageSize(reservationPage.getSize());
        response.setTotalElements(reservationPage.getTotalElements());
        response.setTotalPages(reservationPage.getTotalPages());
        response.setLast(reservationPage.isLast());
        response.setFirst(reservationPage.isFirst());
        response.setEmpty(reservationPage.isEmpty());

        return response;
    }

    private Pageable createPageable(ReservationSearchRequest searchRequest) {

        Sort sort = "ASC".equalsIgnoreCase(searchRequest.getSortDirection())
                ? Sort.by(searchRequest.getSortBy()).ascending()
                : Sort.by(searchRequest.getSortBy()).descending();

        return PageRequest.of(
                searchRequest.getPage(),
                searchRequest.getSize(),
                sort);
    }

    // Automatically expire reservations and promote the next user.
    @Scheduled(fixedDelay = 60000)
    @Transactional(rollbackFor = Exception.class)
    public void expireReservations() {

        LocalDateTime now = LocalDateTime.now();

        // 1. Find reservations whose availability period has expired.
        List<Reservation> expiredReservations =
                reservationRepository.findByStatusAndAvailableUntilBefore(
                        ReservationStatus.AVAILABLE,
                        now);

        for (Reservation existingReservation : expiredReservations) {

            Long reservationId = existingReservation.getId();
            Long bookId = existingReservation.getBook().getId();

            // 2. Lock the book first.
            Book book = bookRepository.findByIdForUpdate(bookId)
                    .orElseThrow(() -> new RuntimeException("Book Not Found"));

            // 3. Lock the reservation.
            Reservation reservation =
                    reservationRepository.findByIdForUpdate(reservationId)
                            .orElseThrow(() -> new RuntimeException(
                                    "Reservation Not Found"));

            // 4. Recheck status and expiry after acquiring locks.
            if (reservation.getStatus() != ReservationStatus.AVAILABLE) {
                continue;
            }

            if (reservation.getAvailableUntil() == null
                    || reservation.getAvailableUntil().isAfter(now)) {
                continue;
            }

            // 5. Mark reservation as expired.
            reservation.setStatus(ReservationStatus.EXPIRED);
            reservationRepository.save(reservation);

            // 6. Promote the next pending reservation.
            reservationPromotionService.promoteNextReservation(book.getId());
        }
    }






}
