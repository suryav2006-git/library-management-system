package com.surya.payload.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateProfileRequest {

    @NotBlank(message = "Full Name Is Required")
    private String fullName;

    private String phone;
}
