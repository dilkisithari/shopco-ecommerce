package com.example.shop.service;

import com.example.shop.entity.Product;
import java.util.Locale;

/** Image paths follow a naming convention and are served by the frontend from /public/products. */
final class ProductImages {
    private ProductImages() {
    }

    static String forColor(String slug, String colorName) {
        return "/products/" + slug + "-" + colorName.toLowerCase(Locale.ROOT) + ".svg";
    }

    static String primary(Product product) {
        return product.getVariants().isEmpty()
                ? "/products/placeholder.svg"
                : forColor(product.getSlug(), product.getVariants().get(0).getColorName());
    }
}
