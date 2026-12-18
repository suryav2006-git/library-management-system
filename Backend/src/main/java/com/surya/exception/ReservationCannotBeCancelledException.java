package com.surya.exception;

public class ReservationCannotBeCancelledException extends RuntimeException {

    public ReservationCannotBeCancelledException(String message) {
        super(message);
    }
}