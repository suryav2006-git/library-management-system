
package com.surya.services;

import com.surya.payload.dto.UserPreferencesDTO;
import com.surya.payload.request.UpdatePreferencesRequest;

public interface UserPreferencesService {

    UserPreferencesDTO getCurrentPreferences() throws Exception;

    UserPreferencesDTO updateCurrentPreferences(
            UpdatePreferencesRequest request) throws Exception;
}
