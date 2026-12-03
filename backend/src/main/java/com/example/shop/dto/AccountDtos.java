package com.example.shop.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AccountDtos {
    private AccountDtos() {
    }

    public record RegisterRequest(@NotBlank @Size(max = 100) String name,
                                  @NotBlank @Email @Size(max = 190) String email,
                                  @NotBlank @Size(min = 8, max = 72) String password) {
    }

    public record LoginRequest(@NotBlank @Email String email, @NotBlank @Size(max = 72) String password) {
    }

    public record UserResponse(Long id, String name, String email) {
    }

    public record AuthResponse(String token, UserResponse user) {
    }

    public record NewsletterRequest(@NotBlank @Email @Size(max = 190) String email) {
    }

    public record Message(String message) {
    }
}
