package com.example.shop.service;

import com.example.shop.dto.CatalogDtos.Color;
import com.example.shop.dto.CatalogDtos.Filters;
import com.example.shop.dto.CatalogDtos.Option;
import com.example.shop.dto.CatalogDtos.PageResponse;
import com.example.shop.dto.CatalogDtos.ProductDetail;
import com.example.shop.dto.CatalogDtos.ProductSummary;
import com.example.shop.dto.CatalogDtos.Variant;
import com.example.shop.entity.Product;
import com.example.shop.exception.ApiException;
import com.example.shop.repository.CategoryRepository;
import com.example.shop.repository.ProductRepository;
import com.example.shop.repository.ProductVariantRepository;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class CatalogService {
    private static final List<String> SIZES = List.of("Small", "Medium", "Large", "X-Large");

    private final ProductRepository products;
    private final ProductVariantRepository variants;
    private final CategoryRepository categories;

    public CatalogService(ProductRepository products, ProductVariantRepository variants,
                          CategoryRepository categories) {
        this.products = products;
        this.variants = variants;
        this.categories = categories;
    }

    public PageResponse<ProductSummary> search(ProductQuery query, String sort, int page, int limit) {
        int safeLimit = Math.min(Math.max(limit, 1), 48);
        int safePage = Math.min(Math.max(page, 1), 10_000);
        Page<Product> result = products.findAll(ProductSpecifications.matching(query),
                PageRequest.of(safePage - 1, safeLimit, sortFor(sort)));
        return new PageResponse<>(result.map(this::summary).getContent(), safePage, safeLimit,
                result.getTotalElements(), result.getTotalPages());
    }

    public ProductDetail detail(String slug) {
        Product p = find(slug);
        List<Variant> options = p.getVariants().stream()
                .map(v -> new Variant(v.getId(), v.getColorName(), v.getColorHex(), v.getSize(), v.getStock(),
                        ProductImages.forColor(p.getSlug(), v.getColorName())))
                .toList();
        return new ProductDetail(p.getId(), p.getSlug(), p.getName(), p.getDescription(), p.getPrice(),
                p.getOriginalPrice(), p.getRating(), p.getReviewCount(), p.getCategory().getSlug(),
                p.getCategory().getName(), p.getStyle(), ProductImages.primary(p), options);
    }

    public List<ProductSummary> related(String slug) {
        Product p = find(slug);
        return products.findTop4ByCategoryIdAndIdNotOrderBySoldCountDesc(p.getCategory().getId(), p.getId())
                .stream().map(this::summary).toList();
    }

    public Filters filters() {
        return new Filters(
                categories.findAll(Sort.by("name")).stream()
                        .map(c -> new Option(c.getSlug(), c.getName())).toList(),
                variants.findDistinctColors().stream()
                        .map(row -> new Color((String) row[0], (String) row[1])).toList(),
                SIZES,
                List.of(new Option("casual", "Casual"), new Option("formal", "Formal"),
                        new Option("party", "Party"), new Option("gym", "Gym")));
    }

    private Product find(String slug) {
        return products.findBySlug(slug).orElseThrow(() -> ApiException.notFound("Product not found"));
    }

    private ProductSummary summary(Product p) {
        return new ProductSummary(p.getId(), p.getSlug(), p.getName(), p.getPrice(), p.getOriginalPrice(),
                p.getRating(), p.getReviewCount(), ProductImages.primary(p));
    }

    private static Sort sortFor(String sort) {
        Sort primary = switch (sort == null ? "" : sort) {
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt");
            case "price-asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price-desc" -> Sort.by(Sort.Direction.DESC, "price");
            case "rating" -> Sort.by(Sort.Direction.DESC, "rating");
            default -> Sort.by(Sort.Direction.DESC, "soldCount");
        };
        // The id tie-breaker keeps pagination stable.
        return primary.and(Sort.by("id"));
    }
}
