package com.surya.services.impl;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;
import com.surya.services.ReservationPromotionService;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.surya.domain.FineStatus;
import com.surya.domain.FineType;
import com.surya.modal.Fine;
import com.surya.repository.FineRepository;

import java.time.LocalDateTime;

import com.surya.domain.ReservationStatus;
import com.surya.modal.Reservation;
import com.surya.repository.ReservationRepository;

import com.surya.domain.BookLoanStatus;
import com.surya.domain.BookLoanType;
import com.surya.exception.BookException;
import com.surya.mapper.BookLoanMapper;
import com.surya.modal.Book;
import com.surya.modal.BookLoan;
import com.surya.modal.User;
import com.surya.payload.dto.BookLoanDTO;
import com.surya.payload.dto.SubscriptionDTO;
import com.surya.payload.request.BookLoanSearchRequest;
import com.surya.payload.request.CheckinRequest;
import com.surya.payload.request.CheckoutRequest;
import com.surya.payload.request.RenewalRequest;
import com.surya.payload.response.PageResponse;
import com.surya.repository.BookLoanRepository;
import com.surya.repository.BookRepository;
import com.surya.services.BookLoanService;
import com.surya.services.SubscriptionService;
import com.surya.services.UserService;
import java.util.Optional;
import org.springframework.transaction.annotation.Transactional;


import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BookLoanServiceImpl implements BookLoanService {

    private final BookLoanRepository bookLoanRepository;
    private final UserService userService;
    private final SubscriptionService subscriptionService;
    private final BookRepository bookRepository;
    private final BookLoanMapper bookLoanMapper;
    private final ReservationRepository reservationRepository;
    private final ReservationPromotionService reservationPromotionService;
    private final FineRepository fineRepository;


    @Override
    @Transactional(rollbackFor = Exception.class)
    public BookLoanDTO checkoutBook(CheckoutRequest checkoutRequest) throws Exception {

        User user = userService.getCurrentUser();

        return checkoutBookForUser(user.getId(), checkoutRequest);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public BookLoanDTO checkoutBookForUser(
            Long userId, CheckoutRequest checkoutRequest) throws Exception {

        User user = userService.findById(userId);

        SubscriptionDTO subscription =
                subscriptionService.getUsersActiveSubscription(user.getId());

        // 1. Lock the book first.
        Book book = bookRepository.findByIdForUpdate(checkoutRequest.getBookId())
                .orElseThrow(() -> new BookException(
                        "Book Not Found With Id " + checkoutRequest.getBookId()));

        if (!book.getActive()) {
            throw new BookException("Book is Not active");
        }

        // 2. Check whether another user has an available reservation.
        if (reservationRepository.hasAvailableReservationForAnotherUser(
                book.getId(), userId, LocalDateTime.now())) {
            throw new BookException("This book is reserved for another user");
        }

        if (book.getAvailableCopies() <= 0) {
            throw new BookException("Book is Not Available");
        }

        if (bookLoanRepository.hasActiveCheckout(userId, book.getId())) {
            throw new BookException("Book Already Has Active Checkout");
        }

        long activeCheckouts =
                bookLoanRepository.countActiveBookLoansByUser(userId);

        int maxBookAllowed = subscription.getMaxBooksAllowed();

        if (activeCheckouts >= maxBookAllowed) {
            throw new Exception(
                    "You Have Reached You Maximum Allowed Book Count");
        }

        long overdueCount =
                bookLoanRepository.countOverdueBookLoansByUser(userId);

        if (overdueCount > 0) {
            throw new Exception("First Return Old Overdue Book!");
        }

        // 3. Create the loan.
        BookLoan bookLoan = BookLoan.builder()
                .user(user)
                .book(book)
                .type(BookLoanType.CHECKOUT)
                .status(BookLoanStatus.CHECKED_OUT)
                .checkoutDate(LocalDate.now())
                .dueDate(LocalDate.now().plusDays(checkoutRequest.getCheckoutDays()))
                .renewalCount(0)
                .maxRenewals(2)
                .notes(checkoutRequest.getNotes())
                .isOverdue(false)
                .overdueDays(0)
                .build();

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        BookLoan savedBookLoan = bookLoanRepository.save(bookLoan);

        // 4. Find this user's AVAILABLE reservation.
        Optional<Reservation> availableReservation =
                reservationRepository
                        .findFirstByBook_IdAndUser_IdAndStatusOrderByQueuePositionAsc(
                                book.getId(),
                                userId,
                                ReservationStatus.AVAILABLE);

        // 5. Lock and recheck the reservation before fulfilling it.
        if (availableReservation.isPresent()) {

            Long reservationId = availableReservation.get().getId();

            Reservation reservation =
                    reservationRepository.findByIdForUpdate(reservationId)
                            .orElseThrow(() -> new BookException(
                                    "Reservation Not Found"));

            if (reservation.getStatus() == ReservationStatus.AVAILABLE) {
                reservation.setStatus(ReservationStatus.FULFILLED);
                reservation.setFulfilledAt(LocalDateTime.now());

                reservationRepository.save(reservation);
            }
        }

        return bookLoanMapper.toDTO(savedBookLoan);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public BookLoanDTO checkinBook(CheckinRequest checkinRequest) throws Exception {

        // 1. Read the loan to identify its associated book.
        BookLoan existingLoan = bookLoanRepository.findById(
                checkinRequest.getBookLoanId())
                .orElseThrow(() -> new Exception("Bookloan Not Found"));

        Long bookId = existingLoan.getBook().getId();

        // 2. Lock the book first.
        Book book = bookRepository.findByIdForUpdate(bookId)
                .orElseThrow(() -> new BookException("Book Not Found"));

        // 3. Lock the loan row.
        BookLoan bookLoan = bookLoanRepository.findByIdForUpdate(
                checkinRequest.getBookLoanId())
                .orElseThrow(() -> new Exception("Bookloan Not Found"));

        // 4. Validate loan status after acquiring locks.
        if (!bookLoan.isActive()) {
            throw new Exception("Book Loan is NOT Active");
        }

        // 5. Determine return condition.
        BookLoanStatus condition = checkinRequest.getCondition();

        if (condition == null) {
            condition = BookLoanStatus.RETURNED;
        }

        bookLoan.setReturnDate(LocalDate.now());
        bookLoan.setStatus(condition);
        bookLoan.setOverdueDays(0);
        bookLoan.setIsOverdue(false);
        bookLoan.setNotes("Book Returned By User");

        // 6. Update available copies only for a successful return.
        if (condition == BookLoanStatus.RETURNED) {

            book.setAvailableCopies(book.getAvailableCopies() + 1);
            bookRepository.save(book);

            reservationPromotionService.promoteNextReservation(book.getId());
        }

        // 7. Save the updated loan.
        BookLoan savedBookLoan = bookLoanRepository.save(bookLoan);

        return bookLoanMapper.toDTO(savedBookLoan);
    }


    @Override
    public BookLoanDTO renewCheckout(RenewalRequest renewalRequest) throws Exception {

        BookLoan bookLoan = bookLoanRepository.findById(renewalRequest.getBookLoanId())
                .orElseThrow(
                        () -> new Exception("Bookloan Not Found"));

        if (!bookLoan.canRenew()) {
            throw new BookException("Book Cannot Be Renewed");
        }

        bookLoan.setDueDate(bookLoan.getDueDate()
                .plusDays(renewalRequest.getExtensionDays()));

        bookLoan.setRenewalCount(bookLoan.getRenewalCount() + 1);

        bookLoan.setNotes("Book Renamed By User");

        BookLoan savedBookLoan = bookLoanRepository.save(bookLoan);

        return bookLoanMapper.toDTO(savedBookLoan);
    }

    @Override
    public PageResponse<BookLoanDTO> getMyBookLoans(BookLoanStatus status, int page, int size) throws Exception {

        User currentUser = userService.getCurrentUser();
        Page<BookLoan> bookLoanPage;

        if (status != null) {
            Pageable pageable = PageRequest.of(page, size, Sort.by("dueDate").ascending());
            bookLoanPage = bookLoanRepository.findByStatusAndUser(status, currentUser, pageable);
        } else {
            Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
            bookLoanPage = bookLoanRepository.findByUserId(currentUser.getId(), pageable);
        }

        return convertToPageResponse(bookLoanPage);
    }

    @Override
    public PageResponse<BookLoanDTO> getBookLoans(BookLoanSearchRequest searchRequest) throws Exception {

        Pageable pageable = createPageable(
                searchRequest.getPage(),
                searchRequest.getSize(),
                searchRequest.getSortBy(),
                searchRequest.getSortDirection());

        Page<BookLoan> bookLoanPage;

        if (Boolean.TRUE.equals(searchRequest.getOverdueOnly())) {
            bookLoanPage = bookLoanRepository.findOverdueBookLoans(LocalDate.now(), pageable);
        }

        else if (searchRequest.getUserId() != null) {
            bookLoanPage = bookLoanRepository.findByUserId(searchRequest.getUserId(), pageable);
        }

        else if (searchRequest.getBookId() != null) {
            bookLoanPage = bookLoanRepository.findByBookId(searchRequest.getBookId(), pageable);
        } else if (searchRequest.getStatus() != null) {
            bookLoanPage = bookLoanRepository.findByStatus(searchRequest.getStatus(), pageable);
        } else if (searchRequest.getStartDate() != null && searchRequest.getEndDate() != null) {
            bookLoanPage = bookLoanRepository.findBookLoansByDateRange(
                    searchRequest.getStartDate(),
                    searchRequest.getEndDate(),
                    pageable);
        } else {
            bookLoanPage = bookLoanRepository.findAll(pageable);
        }

        return convertToPageResponse(bookLoanPage);
    }


    @Override
    @Transactional(rollbackFor = Exception.class)
    public int updateOverdueBookLoan() {

        LocalDate today = LocalDate.now();

        Pageable pageable = PageRequest.of(0, 1000);

        Page<BookLoan> overduePage =
                bookLoanRepository.findOverdueBookLoans(today, pageable);

        int updateCount = 0;

        for (BookLoan overdueLoan : overduePage.getContent()) {

            // Lock and reload the loan before processing.
            Optional<BookLoan> lockedLoan =
                    bookLoanRepository.findByIdForUpdate(overdueLoan.getId());

            if (lockedLoan.isEmpty()) {
                continue;
            }

            BookLoan bookLoan = lockedLoan.get();

            // Ignore loans that are no longer active.
            if (bookLoan.getStatus() != BookLoanStatus.CHECKED_OUT
                    && bookLoan.getStatus() != BookLoanStatus.OVERDUE) {
                continue;
            }

            int overdueDays =
                    calculateOverDueDate(bookLoan.getDueDate(), today);

            // Update overdue information.
            bookLoan.setOverdueDays(overdueDays);
            bookLoan.setIsOverdue(true);

            if (bookLoan.getStatus() == BookLoanStatus.CHECKED_OUT) {
                bookLoan.setStatus(BookLoanStatus.OVERDUE);
                updateCount++;
            }

            // Generate a one-time fine after 3 grace days.
            if (overdueDays > 3) {

                boolean fineAlreadyExists =
                        fineRepository.findByBookLoanIdAndType(
                                bookLoan.getId(),
                                FineType.OVERDUE
                        ).isPresent();

                if (!fineAlreadyExists) {

                    Fine fine = Fine.builder()
                            .user(bookLoan.getUser())
                            .bookLoan(bookLoan)
                            .type(FineType.OVERDUE)
                            .amount(150L)
                            .status(FineStatus.PENDING)
                            .reason("Overdue book return")
                            .notes("One-time fixed fine after 3 grace days")
                            .build();

                    fineRepository.save(fine);
                }
            }

            bookLoanRepository.save(bookLoan);
        }

        return updateCount;
    }


    private Pageable createPageable(int page, int size, String sortBy, String sortDirection) {
        size = Math.min(size, 100);
        size = Math.max(size, 1);

        Sort sort = sortDirection.equalsIgnoreCase("ASC")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();

        return PageRequest.of(page, size, sort);
    }

    private PageResponse<BookLoanDTO> convertToPageResponse(Page<BookLoan> bookLoanPage) {
        List<BookLoanDTO> bookLoanDTOs = bookLoanPage.getContent()
                .stream()
                .map(bookLoanMapper::toDTO)
                .collect(Collectors.toList());

        return new PageResponse<>(
                bookLoanDTOs,
                bookLoanPage.getNumber(),
                bookLoanPage.getSize(),
                bookLoanPage.getTotalElements(),
                bookLoanPage.getTotalPages(),
                bookLoanPage.isLast(),
                bookLoanPage.isFirst(),
                bookLoanPage.isEmpty());

    }

    public int calculateOverDueDate(LocalDate dueDate, LocalDate today) {
        if (today.isBefore(dueDate) || today.isEqual(dueDate)) {
            return 0;
        }

        return (int) ChronoUnit.DAYS.between(dueDate, today);
    }

}
