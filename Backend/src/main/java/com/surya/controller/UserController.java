package com.surya.controller;

import java.util.List;
import com.surya.payload.request.ChangePasswordRequest;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.surya.payload.dto.UserDTO;
import com.surya.services.UserService;

import com.surya.payload.request.UpdateProfileRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    @GetMapping("/list")
    public ResponseEntity<List<UserDTO>> getAllUsers() {

        return ResponseEntity.ok(
                userService.getAllUsers());
    }

    @GetMapping("/profile")
    public ResponseEntity<UserDTO> getUserProfile() throws Exception {

        return ResponseEntity.ok(
                com.surya.mapper.UserMapper.toDTO(
                        userService.getCurrentUser()));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserDTO> updateUserProfile(
            @Valid @RequestBody UpdateProfileRequest request) throws Exception {

        return ResponseEntity.ok(
                userService.updateCurrentUser(request));
    }

    @PutMapping("/change-password")
    public ResponseEntity<String> changePassword(
            @Valid @RequestBody ChangePasswordRequest request) throws Exception {

        userService.changeCurrentPassword(request);

        return ResponseEntity.ok("Password Updated Successfully");
    }



}