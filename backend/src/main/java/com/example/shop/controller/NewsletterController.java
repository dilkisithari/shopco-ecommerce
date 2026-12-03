package com.example.shop.controller;

import com.example.shop.dto.AccountDtos.Message;
import com.example.shop.dto.AccountDtos.NewsletterRequest;
import com.example.shop.entity.NewsletterSubscriber;
import com.example.shop.repository.NewsletterRepository;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.Locale;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class NewsletterController {
    private final NewsletterRepository subscribers;

    public NewsletterController(NewsletterRepository subscribers) {
        this.subscribers = subscribers;
    }

    @PostMapping("/api/newsletter")
    Message subscribe(@Valid @RequestBody NewsletterRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (!subscribers.existsByEmail(email)) {
            NewsletterSubscriber s = new NewsletterSubscriber();
            s.setEmail(email);
            s.setCreatedAt(Instant.now());
            subscribers.save(s);
        }
        // Same reply either way, so the endpoint does not reveal who is subscribed.
        return new Message("Thanks for subscribing");
    }
}
