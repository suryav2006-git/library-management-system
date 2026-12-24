package com.surya.services.impl;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.surya.mapper.UserMapper;
import com.surya.modal.User;
import com.surya.payload.dto.UserDTO;
import com.surya.repository.UserRepository;
import com.surya.services.UserService;
import com.surya.payload.request.UpdateProfileRequest;
import com.surya.exception.PasswordChangeException;

import org.springframework.security.crypto.password.PasswordEncoder;

import com.surya.domain.Authprovider;
import com.surya.payload.request.ChangePasswordRequest;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;


    @Override
    public User getCurrentUser() throws Exception {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        User user = userRepository.findByEmail(email);

        if (user == null) {
            throw new Exception("User Not Found");
        }

        return user;
    }

    @Override
    public UserDTO updateCurrentUser(UpdateProfileRequest request) throws Exception {

        User currentUser = getCurrentUser();

        currentUser.setFullName(request.getFullName().trim());

        if (request.getPhone() != null) {
            currentUser.setPhone(request.getPhone().trim());
        }

        User updatedUser = userRepository.save(currentUser);

        return UserMapper.toDTO(updatedUser);
    }

    @Override
    public void changeCurrentPassword(ChangePasswordRequest request) throws Exception {

        User currentUser = getCurrentUser();

        if (currentUser.getAuthProvider() != Authprovider.LOCAL) {
            throw new PasswordChangeException("Password Changes Are Not Available For Google Accounts");
        }

        if (currentUser.getPassword() == null ||
                currentUser.getPassword().isBlank()) {
            throw new PasswordChangeException("No Local Password Found For This Account");
        }

        if (!passwordEncoder.matches(
                request.getCurrentPassword(),
                currentUser.getPassword())) {
            throw new PasswordChangeException("Current Password Is Incorrect");
        }

        if (passwordEncoder.matches(
                request.getNewPassword(),
                currentUser.getPassword())) {
            throw new PasswordChangeException("New Password Must Be Different From Current Password");
        }

        currentUser.setPassword(
                passwordEncoder.encode(request.getNewPassword()));

        userRepository.save(currentUser);
    }

    @Override
    public List<UserDTO> getAllUsers() {
        List<User> users = userRepository.findAll();

        return users.stream()
                .map(UserMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public User findById(Long id) throws Exception {
        return userRepository.findById(id).orElseThrow(
                () -> new Exception("User Not Found With Given Id"));
    }

}