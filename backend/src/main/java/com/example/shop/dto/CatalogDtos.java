package com.example.shop.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class CatalogDtos {
    private CatalogDtos() {
    }

    public record ProductSummary(Long id, String slug, String name, BigDecimal price, BigDecimal originalPrice,
                                 BigDecimal rating, int reviewCount, String image) {
    }

    public record Variant(Long id, String colorName, String colorHex, String size, int stock, String image) {
    }

    public record ProductDetail(Long id, String slug, String name, String description, BigDecimal price,
                                BigDecimal originalPrice, BigDecimal rating, int reviewCount, String category,
                                String categoryName, String style, String image, List<Variant> variants) {
    }

    public record PageResponse<T>(List<T> items, int page, int limit, long total, int totalPages) {
    }

    public record Option(String value, String label) {
    }

    public record Color(String name, String hex) {
    }

    public record Filters(List<Option> categories, List<Color> colors, List<String> sizes, List<Option> styles) {
    }

    public record ReviewResponse(Long id, String author, int rating, String comment, Instant createdAt,
                                 String productName) {
    }

    public record ReviewRequest(@Min(1) @Max(5) int rating, @NotBlank @Size(max = 1000) String comment) {
    }
}
