package com.example.shop.repository;

import com.example.shop.entity.Review;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByProductSlugOrderByCreatedAtDesc(String slug);

    List<Review> findTop6ByRatingGreaterThanEqualOrderByCreatedAtDesc(int rating);

    boolean existsByProductIdAndUserId(Long productId, Long userId);
}
