package com.example.shop.service;

import com.example.shop.entity.Product;
import com.example.shop.entity.ProductVariant;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.data.jpa.domain.Specification;

/** Builds the catalogue filter. Colour and size must match on the same variant. */
final class ProductSpecifications {
    private ProductSpecifications() {
    }

    static Specification<Product> matching(ProductQuery q) {
        return (root, query, cb) -> {
            List<Predicate> where = new ArrayList<>();
            if (hasText(q.category())) {
                where.add(cb.equal(root.get("category").get("slug"), q.category()));
            }
            if (hasText(q.style())) {
                where.add(cb.equal(root.get("style"), q.style()));
            }
            if (hasText(q.q())) {
                String term = q.q().trim().toLowerCase(Locale.ROOT)
                        .replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
                where.add(cb.like(cb.lower(root.get("name")), "%" + term + "%", '\\'));
            }
            if (q.minPrice() != null) {
                where.add(cb.greaterThanOrEqualTo(root.get("price"), q.minPrice()));
            }
            if (q.maxPrice() != null) {
                where.add(cb.lessThanOrEqualTo(root.get("price"), q.maxPrice()));
            }
            if (q.onSale()) {
                where.add(cb.isNotNull(root.get("originalPrice")));
            }
            if (hasText(q.color()) || hasText(q.size())) {
                Subquery<Long> sub = query.subquery(Long.class);
                Root<ProductVariant> variant = sub.from(ProductVariant.class);
                List<Predicate> match = new ArrayList<>();
                match.add(cb.equal(variant.get("product"), root));
                if (hasText(q.color())) {
                    match.add(cb.equal(variant.get("colorName"), q.color()));
                }
                if (hasText(q.size())) {
                    match.add(cb.equal(variant.get("size"), q.size()));
                }
                sub.select(variant.get("id")).where(match.toArray(Predicate[]::new));
                where.add(cb.exists(sub));
            }
            return cb.and(where.toArray(Predicate[]::new));
        };
    }

    private static boolean hasText(String s) {
        return s != null && !s.isBlank();
    }
}
