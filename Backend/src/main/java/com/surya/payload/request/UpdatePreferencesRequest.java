
package com.surya.payload.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class UpdatePreferencesRequest {

    @NotBlank(message = "Language Is Required")
    @Pattern(
        regexp = "English|Tamil|Hindi",
        message = "Language Must Be English, Tamil, Or Hindi"
    )
    private String language;

    @NotNull(message = "Email Notification Preference Is Required")
    private Boolean emailNotifications;

    @NotNull(message = "Due Date Reminder Preference Is Required")
    private Boolean dueDateReminders;

    @NotNull(message = "Reservation Update Preference Is Required")
    private Boolean reservationUpdates;

    @NotNull(message = "New Book Notification Preference Is Required")
    private Boolean newBookNotifications;
}
