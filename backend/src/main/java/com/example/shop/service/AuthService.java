package com.example.shop.service;

import com.example.shop.dto.AccountDtos.AuthResponse;
import com.example.shop.dto.AccountDtos.LoginRequest;
import com.example.shop.dto.AccountDtos.RegisterRequest;
import com.example.shop.dto.AccountDtos.UserResponse;
import com.example.shop.entity.User;
import com.example.shop.exception.ApiException;
import com.example.shop.repository.UserRepository;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final JwtEncoder jwt;
    private final Duration expiry;

    public AuthService(UserRepository users, PasswordEncoder passwords, JwtEncoder jwt,
                       @Value("${app.jwt.expiry-hours}") long expiryHours) {
        this.users = users;
        this.passwords = passwords;
        this.jwt = jwt;
        this.expiry = Duration.ofHours(expiryHours);
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // BCrypt limits passwords by bytes, not characters.
        if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw ApiException.badRequest("Password is too long");
        }
        String email = normalise(request.email());
        if (users.existsByEmail(email)) {
            throw ApiException.conflict("An account with this email already exists");
        }
        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPasswordHash(passwords.encode(request.password()));
        user.setCreatedAt(Instant.now());
        return session(users.save(user));
    }

    public AuthResponse login(LoginRequest request) {
        return users.findByEmail(normalise(request.email()))
                .filter(u -> passwords.matches(request.password(), u.getPasswordHash()))
                .map(this::session)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Incorrect email or password"));
    }

    public UserResponse profile(Long userId) {
        return users.findById(userId).map(AuthService::toResponse)
                .orElseThrow(() -> ApiException.notFound("User not found"));
    }

    private AuthResponse session(User user) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(String.valueOf(user.getId()))
                .issuedAt(now)
                .expiresAt(now.plus(expiry))
                .build();
        String token = jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();
        return new AuthResponse(token, toResponse(user));
    }

    private static UserResponse toResponse(User u) {
        return new UserResponse(u.getId(), u.getName(), u.getEmail());
    }

    private static String normalise(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
