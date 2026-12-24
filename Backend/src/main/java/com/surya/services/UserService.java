package com.surya.services;

import java.util.List;

import com.surya.modal.User;
import com.surya.payload.dto.UserDTO;
import com.surya.payload.request.ChangePasswordRequest;
import com.surya.payload.request.UpdateProfileRequest;

public interface UserService {

    User getCurrentUser() throws Exception;

    UserDTO updateCurrentUser(UpdateProfileRequest request) throws Exception;

    void changeCurrentPassword(ChangePasswordRequest request) throws Exception;

    List<UserDTO> getAllUsers();

    User findById(Long id) throws Exception;
}