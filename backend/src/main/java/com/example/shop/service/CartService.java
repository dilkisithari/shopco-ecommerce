package com.example.shop.service;

import com.example.shop.dto.OrderDtos.CartItem;
import com.example.shop.dto.OrderDtos.Line;
import com.example.shop.dto.OrderDtos.Quote;
import com.example.shop.entity.Product;
import com.example.shop.entity.ProductVariant;
import com.example.shop.entity.PromoCode;
import com.example.shop.repository.ProductVariantRepository;
import com.example.shop.repository.PromoCodeRepository;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Prices a client-side cart against current catalogue data. */
@Service
@Transactional(readOnly = true)
public class CartService {
    private final ProductVariantRepository variants;
    private final PromoCodeRepository promoCodes;
    private final PricingService pricing;

    public CartService(ProductVariantRepository variants, PromoCodeRepository promoCodes, PricingService pricing) {
        this.variants = variants;
        this.promoCodes = promoCodes;
        this.pricing = pricing;
    }

    /** Unknown variants are dropped, so a stale browser cart heals itself. */
    public Quote quote(List<CartItem> items, String promoCode) {
        Map<Long, Integer> quantities = new LinkedHashMap<>();
        items.forEach(i -> quantities.merge(i.variantId(), i.quantity(), (a, b) -> Math.min(a + b, 20)));

        List<Line> lines = new ArrayList<>();
        quantities.forEach((id, quantity) -> variants.findById(id)
                .ifPresent(v -> lines.add(line(v, quantity))));

        String applied = null;
        String error = null;
        int percent = 0;
        if (promoCode != null && !promoCode.isBlank()) {
            PromoCode promo = promoCodes.findByCodeIgnoreCaseAndActiveTrue(promoCode.trim()).orElse(null);
            if (promo == null) {
                error = "That promo code is not valid";
            } else {
                applied = promo.getCode();
                percent = promo.getPercentOff();
            }
        }
        return new Quote(lines, pricing.totals(lines, percent), applied, error);
    }

    private static Line line(ProductVariant v, int quantity) {
        Product p = v.getProduct();
        return new Line(v.getId(), p.getSlug(), p.getName(), v.getColorName(), v.getSize(),
                ProductImages.forColor(p.getSlug(), v.getColorName()), p.getPrice(), quantity, v.getStock(),
                p.getPrice().multiply(BigDecimal.valueOf(quantity)));
    }
}
