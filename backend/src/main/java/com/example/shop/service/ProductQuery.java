package com.example.shop.service;

import java.math.BigDecimal;

public record ProductQuery(String category, String style, String color, String size, String q,
                           BigDecimal minPrice, BigDecimal maxPrice, boolean onSale) {
}
