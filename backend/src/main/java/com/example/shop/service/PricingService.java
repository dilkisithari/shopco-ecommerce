package com.example.shop.service;

import com.example.shop.dto.OrderDtos.Line;
import com.example.shop.dto.OrderDtos.Totals;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/** The only place order totals are calculated. Client-supplied prices are never used. */
@Service
public class PricingService {
    private final BigDecimal deliveryFee;

    public PricingService(@Value("${app.delivery-fee}") BigDecimal deliveryFee) {
        this.deliveryFee = deliveryFee;
    }

    public Totals totals(List<Line> lines, int discountPercent) {
        BigDecimal subtotal = lines.stream().map(Line::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add).setScale(2, RoundingMode.HALF_UP);
        BigDecimal discount = subtotal.multiply(BigDecimal.valueOf(discountPercent))
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal delivery = (lines.isEmpty() ? BigDecimal.ZERO : deliveryFee).setScale(2, RoundingMode.HALF_UP);
        return new Totals(subtotal, discount, discountPercent, delivery, subtotal.subtract(discount).add(delivery));
    }
}
