package com.surya.exception;

public class ActiveBookLoanException extends RuntimeException {

    public ActiveBookLoanException(String message) {
        super(message);
    }
}