
package com.surya.services.impl;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.surya.modal.User;
import com.surya.modal.UserPreferences;
import com.surya.payload.dto.UserPreferencesDTO;
import com.surya.payload.request.UpdatePreferencesRequest;
import com.surya.repository.UserPreferencesRepository;
import com.surya.services.UserPreferencesService;
import com.surya.services.UserService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserPreferencesServiceImpl implements UserPreferencesService {

    private final UserPreferencesRepository preferencesRepository;
    private final UserService userService;

    @Override
    @Transactional
    public UserPreferencesDTO getCurrentPreferences() throws Exception {

        User user = userService.getCurrentUser();

        UserPreferences preferences = preferencesRepository
                .findByUser_Id(user.getId())
                .orElseGet(() -> {
                    UserPreferences newPreferences = new UserPreferences();
                    newPreferences.setUser(user);
                    return preferencesRepository.save(newPreferences);
                });

        return mapToDTO(preferences);
    }

    @Override
    @Transactional
    public UserPreferencesDTO updateCurrentPreferences(
            UpdatePreferencesRequest request) throws Exception {

        User user = userService.getCurrentUser();

        UserPreferences preferences = preferencesRepository
                .findByUser_Id(user.getId())
                .orElseGet(() -> {
                    UserPreferences newPreferences = new UserPreferences();
                    newPreferences.setUser(user);
                    return newPreferences;
                });

        preferences.setLanguage(request.getLanguage());
        preferences.setEmailNotifications(request.getEmailNotifications());
        preferences.setDueDateReminders(request.getDueDateReminders());
        preferences.setReservationUpdates(request.getReservationUpdates());
        preferences.setNewBookNotifications(request.getNewBookNotifications());

        UserPreferences savedPreferences =
                preferencesRepository.save(preferences);

        return mapToDTO(savedPreferences);
    }

    private UserPreferencesDTO mapToDTO(UserPreferences preferences) {

        return UserPreferencesDTO.builder()
                .language(preferences.getLanguage())
                .emailNotifications(preferences.isEmailNotifications())
                .dueDateReminders(preferences.isDueDateReminders())
                .reservationUpdates(preferences.isReservationUpdates())
                .newBookNotifications(preferences.isNewBookNotifications())
                .build();
    }
}
