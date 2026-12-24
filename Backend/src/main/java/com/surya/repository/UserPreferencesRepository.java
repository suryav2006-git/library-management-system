
package com.surya.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.surya.modal.UserPreferences;

public interface UserPreferencesRepository
        extends JpaRepository<UserPreferences, Long> {

    Optional<UserPreferences> findByUser_Id(Long userId);
}
