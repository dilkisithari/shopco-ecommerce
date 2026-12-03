package com.example.shop.controller;

import com.example.shop.dto.OrderDtos.OrderRequest;
import com.example.shop.dto.OrderDtos.OrderResponse;
import com.example.shop.dto.OrderDtos.Quote;
import com.example.shop.dto.OrderDtos.QuoteRequest;
import com.example.shop.service.CartService;
import com.example.shop.service.OrderService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class OrderController {
    private final CartService cart;
    private final OrderService orders;

    public OrderController(CartService cart, OrderService orders) {
        this.cart = cart;
        this.orders = orders;
    }

    @PostMapping("/cart/quote")
    Quote quote(@Valid @RequestBody QuoteRequest request) {
        return cart.quote(request.items(), request.promoCode());
    }

    @PostMapping("/orders")
    @ResponseStatus(HttpStatus.CREATED)
    OrderResponse place(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody OrderRequest request) {
        return orders.place(Long.valueOf(jwt.getSubject()), request);
    }

    @GetMapping("/orders")
    List<OrderResponse> history(@AuthenticationPrincipal Jwt jwt) {
        return orders.history(Long.valueOf(jwt.getSubject()));
    }

    @GetMapping("/orders/{orderNumber}")
    OrderResponse get(@AuthenticationPrincipal Jwt jwt, @PathVariable("orderNumber") String orderNumber) {
        return orders.get(Long.valueOf(jwt.getSubject()), orderNumber);
    }
}
