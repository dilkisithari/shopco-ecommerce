package com.example.shop.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.shop.dto.OrderDtos.Line;
import com.example.shop.dto.OrderDtos.Totals;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;

class PricingServiceTest {
    private final PricingService pricing = new PricingService(new BigDecimal("15.00"));

    private static Line line(String total) {
        return new Line(1L, "slug", "Name", "Black", "Large", "/x.svg", new BigDecimal(total), 1, 5,
                new BigDecimal(total));
    }

    @Test
    void appliesDiscountThenAddsDelivery() {
        Totals totals = pricing.totals(List.of(line("145"), line("180"), line("240")), 20);

        assertThat(totals.subtotal()).isEqualByComparingTo("565");
        assertThat(totals.discount()).isEqualByComparingTo("113");
        assertThat(totals.total()).isEqualByComparingTo("467");
    }

    @Test
    void roundsDiscountToCents() {
        assertThat(pricing.totals(List.of(line("10.03")), 15).discount()).isEqualByComparingTo("1.50");
    }

    @Test
    void emptyCartCostsNothing() {
        assertThat(pricing.totals(List.of(), 0).total()).isEqualByComparingTo("0");
    }
}
