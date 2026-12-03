package com.example.shop.service;

import com.example.shop.dto.CatalogDtos.ReviewRequest;
import com.example.shop.dto.CatalogDtos.ReviewResponse;
import com.example.shop.entity.Product;
import com.example.shop.entity.Review;
import com.example.shop.entity.User;
import com.example.shop.exception.ApiException;
import com.example.shop.repository.ProductRepository;
import com.example.shop.repository.ReviewRepository;
import com.example.shop.repository.UserRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ReviewService {
    private final ReviewRepository reviews;
    private final ProductRepository products;
    private final UserRepository users;

    public ReviewService(ReviewRepository reviews, ProductRepository products, UserRepository users) {
        this.reviews = reviews;
        this.products = products;
        this.users = users;
    }

    public List<ReviewResponse> forProduct(String slug) {
        return reviews.findByProductSlugOrderByCreatedAtDesc(slug).stream().map(ReviewService::toResponse).toList();
    }

    public List<ReviewResponse> featured() {
        return reviews.findTop6ByRatingGreaterThanEqualOrderByCreatedAtDesc(4).stream()
                .map(ReviewService::toResponse).toList();
    }

    @Transactional
    public ReviewResponse add(String slug, Long userId, ReviewRequest request) {
        Product product = products.findForUpdateBySlug(slug).orElseThrow(() -> ApiException.notFound("Product not found"));
        User user = users.findById(userId).orElseThrow(() -> ApiException.notFound("User not found"));
        if (reviews.existsByProductIdAndUserId(product.getId(), userId)) {
            throw ApiException.conflict("You have already reviewed this product");
        }
        Review review = new Review();
        review.setProduct(product);
        review.setUserId(userId);
        review.setAuthor(user.getName());
        review.setRating(request.rating());
        review.setComment(request.comment().trim());
        review.setCreatedAt(Instant.now());
        reviews.save(review);

        List<Review> all = reviews.findByProductSlugOrderByCreatedAtDesc(slug);
        double average = all.stream().mapToInt(Review::getRating).average().orElse(0);
        product.setRating(BigDecimal.valueOf(average).setScale(1, RoundingMode.HALF_UP));
        product.setReviewCount(all.size());
        return toResponse(review);
    }

    private static ReviewResponse toResponse(Review r) {
        return new ReviewResponse(r.getId(), r.getAuthor(), r.getRating(), r.getComment(), r.getCreatedAt(),
                r.getProduct().getName());
    }
}
