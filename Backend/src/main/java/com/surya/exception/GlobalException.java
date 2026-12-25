
package com.surya.exception;

import com.surya.exception.ActiveBookLoanException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import com.surya.exception.BookAlreadyAvailableException;
import com.surya.exception.ReservationLimitExceededException;
import com.surya.exception.UserException;

import com.surya.payload.response.ApiResponse;

@RestControllerAdvice
public class GlobalException {

    @ExceptionHandler(GenreException.class)
    public ResponseEntity<ApiResponse> handleGenreException(GenreException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ApiResponse(e.getMessage(), false));
    }

    @ExceptionHandler(DuplicateReservationException.class)
    public ResponseEntity<ApiResponse> handleDuplicateReservation(
            DuplicateReservationException e) {

        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ApiResponse(e.getMessage(), false));
    }

    @ExceptionHandler(ActiveBookLoanException.class)
    public ResponseEntity<ApiResponse> handleActiveBookLoan(
            ActiveBookLoanException e) {

        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ApiResponse(e.getMessage(), false));
    }

    @ExceptionHandler(BookAlreadyAvailableException.class)
    public ResponseEntity<ApiResponse> handleBookAlreadyAvailable(
            BookAlreadyAvailableException e) {

        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ApiResponse(e.getMessage(), false));
    }

    @ExceptionHandler(ReservationLimitExceededException.class)
    public ResponseEntity<ApiResponse> handleReservationLimitExceeded(
            ReservationLimitExceededException e) {

        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ApiResponse(e.getMessage(), false));
    }

    @ExceptionHandler(ReservationCannotBeCancelledException.class)
    public ResponseEntity<ApiResponse> handleReservationCannotBeCancelled(
            ReservationCannotBeCancelledException e) {

        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(new ApiResponse(e.getMessage(), false));
    }

    @ExceptionHandler(PasswordChangeException.class)
    public ResponseEntity<ApiResponse> handlePasswordChangeException(
            PasswordChangeException e) {

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(new ApiResponse(e.getMessage(), false));
    }

    @ExceptionHandler(UserException.class)
    public ResponseEntity<ApiResponse> handleUserException(UserException e) {

        String message = e.getMessage();

        if ("Email Id Already Registered".equals(message)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(new ApiResponse(message, false));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new ApiResponse(message, false));
    }

}
