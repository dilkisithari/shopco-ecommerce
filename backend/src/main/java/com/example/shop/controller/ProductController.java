package com.example.shop.controller;

import com.example.shop.dto.CatalogDtos.Filters;
import com.example.shop.dto.CatalogDtos.PageResponse;
import com.example.shop.dto.CatalogDtos.ProductDetail;
import com.example.shop.dto.CatalogDtos.ProductSummary;
import com.example.shop.dto.CatalogDtos.ReviewRequest;
import com.example.shop.dto.CatalogDtos.ReviewResponse;
import com.example.shop.service.CatalogService;
import com.example.shop.service.ProductQuery;
import com.example.shop.service.ReviewService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ProductController {
    private final CatalogService catalog;
    private final ReviewService reviews;

    public ProductController(CatalogService catalog, ReviewService reviews) {
        this.catalog = catalog;
        this.reviews = reviews;
    }

    @GetMapping("/products")
    PageResponse<ProductSummary> search(
            @RequestParam(name = "category", required = false) String category,
            @RequestParam(name = "style", required = false) String style,
            @RequestParam(name = "color", required = false) String color,
            @RequestParam(name = "size", required = false) String size,
            @RequestParam(name = "q", required = false) String q,
            @RequestParam(name = "minPrice", required = false) BigDecimal minPrice,
            @RequestParam(name = "maxPrice", required = false) BigDecimal maxPrice,
            @RequestParam(name = "onSale", defaultValue = "false") boolean onSale,
            @RequestParam(name = "sort", defaultValue = "popular") String sort,
            @RequestParam(name = "page", defaultValue = "1") int page,
            @RequestParam(name = "limit", defaultValue = "9") int limit) {
        return catalog.search(new ProductQuery(category, style, color, size, q, minPrice, maxPrice, onSale),
                sort, page, limit);
    }

    @GetMapping("/products/{slug}")
    ProductDetail detail(@PathVariable("slug") String slug) {
        return catalog.detail(slug);
    }

    @GetMapping("/products/{slug}/related")
    List<ProductSummary> related(@PathVariable("slug") String slug) {
        return catalog.related(slug);
    }

    @GetMapping("/products/{slug}/reviews")
    List<ReviewResponse> reviews(@PathVariable("slug") String slug) {
        return reviews.forProduct(slug);
    }

    @PostMapping("/products/{slug}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    ReviewResponse addReview(@PathVariable("slug") String slug, @AuthenticationPrincipal Jwt jwt,
                             @Valid @RequestBody ReviewRequest request) {
        return reviews.add(slug, Long.valueOf(jwt.getSubject()), request);
    }

    @GetMapping("/reviews/featured")
    List<ReviewResponse> featured() {
        return reviews.featured();
    }

    @GetMapping("/filters")
    Filters filters() {
        return catalog.filters();
    }
}
