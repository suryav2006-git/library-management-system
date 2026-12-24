
package com.surya.payload.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserPreferencesDTO {

    private String language;

    private boolean emailNotifications;

    private boolean dueDateReminders;

    private boolean reservationUpdates;

    private boolean newBookNotifications;
}
