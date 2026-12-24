package com.surya.payload.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ChangePasswordRequest {

    @NotBlank(message = "Current Password Is Required")
    private String currentPassword;

    @NotBlank(message = "New Password Is Required")
    @Size(min = 8, max = 72, message = "New Password Must Be Between 8 And 72 Characters")
    private String newPassword;
}