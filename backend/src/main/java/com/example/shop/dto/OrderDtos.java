package com.example.shop.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class OrderDtos {
    private OrderDtos() {
    }

    public record CartItem(@NotNull Long variantId, @Min(1) @Max(20) int quantity) {
    }

    public record QuoteRequest(@NotNull @Size(max = 50) List<@Valid @NotNull CartItem> items,
                               @Size(max = 40) String promoCode) {
    }

    public record Line(Long variantId, String productSlug, String productName, String colorName, String size,
                       String image, BigDecimal unitPrice, int quantity, int stock, BigDecimal lineTotal) {
    }

    public record Totals(BigDecimal subtotal, BigDecimal discount, int discountPercent, BigDecimal deliveryFee,
                         BigDecimal total) {
    }

    public record Quote(List<Line> items, Totals totals, String promoCode, String promoError) {
    }

    public record OrderRequest(@NotEmpty @Size(max = 50) List<@Valid @NotNull CartItem> items,
                               @Size(max = 40) String promoCode,
                               @NotBlank @Size(max = 100) String fullName,
                               @NotBlank @Pattern(regexp = "[0-9+ ()-]{7,20}", message = "is not a valid phone number") String phone,
                               @NotBlank @Size(max = 255) String address,
                               @NotBlank @Size(max = 100) String city,
                               @NotBlank @Size(max = 20) String postalCode,
                               @NotNull @Pattern(regexp = "COD|BANK_TRANSFER", message = "must be COD or BANK_TRANSFER") String paymentMethod) {
    }

    public record OrderItemResponse(String productSlug, String productName, String colorName, String size,
                                    String image, BigDecimal unitPrice, int quantity) {
    }

    public record OrderResponse(String orderNumber, String status, Instant createdAt, String fullName, String phone,
                                String address, String city, String postalCode, String paymentMethod,
                                BigDecimal subtotal, BigDecimal discount, BigDecimal deliveryFee, BigDecimal total,
                                String promoCode, List<OrderItemResponse> items) {
    }
}
