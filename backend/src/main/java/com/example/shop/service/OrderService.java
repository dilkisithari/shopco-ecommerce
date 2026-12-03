package com.example.shop.service;

import com.example.shop.dto.OrderDtos.Line;
import com.example.shop.dto.OrderDtos.OrderItemResponse;
import com.example.shop.dto.OrderDtos.OrderRequest;
import com.example.shop.dto.OrderDtos.OrderResponse;
import com.example.shop.dto.OrderDtos.Quote;
import com.example.shop.entity.Order;
import com.example.shop.entity.OrderItem;
import com.example.shop.exception.ApiException;
import com.example.shop.repository.OrderRepository;
import com.example.shop.repository.ProductVariantRepository;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class OrderService {
    private final OrderRepository orders;
    private final ProductVariantRepository variants;
    private final CartService cart;

    public OrderService(OrderRepository orders, ProductVariantRepository variants, CartService cart) {
        this.orders = orders;
        this.variants = variants;
        this.cart = cart;
    }

    /** Runs in one transaction: if any line is out of stock, all reservations roll back. */
    @Transactional
    public OrderResponse place(Long userId, OrderRequest request) {
        Quote quote = cart.quote(request.items(), request.promoCode());
        if (quote.promoError() != null) {
            throw ApiException.badRequest(quote.promoError());
        }
        long requested = request.items().stream().map(i -> i.variantId()).distinct().count();
        if (quote.items().size() != requested) {
            throw ApiException.badRequest("Some items in your cart are no longer available");
        }
        // A fixed lock order prevents deadlocks between concurrent orders.
        quote.items().stream().sorted(Comparator.comparing(Line::variantId)).forEach(line -> {
            if (variants.reserveStock(line.variantId(), line.quantity()) == 0) {
                throw ApiException.conflict("Not enough stock for " + line.productName()
                        + " (" + line.colorName() + ", " + line.size() + ")");
            }
        });

        Order order = new Order();
        order.setOrderNumber("ORD-" + UUID.randomUUID().toString().replace("-", "")
                .substring(0, 12).toUpperCase(Locale.ROOT));
        order.setUserId(userId);
        order.setStatus("PLACED");
        order.setFullName(request.fullName().trim());
        order.setPhone(request.phone().trim());
        order.setAddress(request.address().trim());
        order.setCity(request.city().trim());
        order.setPostalCode(request.postalCode().trim());
        order.setPaymentMethod(request.paymentMethod());
        order.setSubtotal(quote.totals().subtotal());
        order.setDiscount(quote.totals().discount());
        order.setDeliveryFee(quote.totals().deliveryFee());
        order.setTotal(quote.totals().total());
        order.setPromoCode(quote.promoCode());
        order.setCreatedAt(Instant.now());
        quote.items().forEach(line -> {
            OrderItem item = new OrderItem();
            item.setVariantId(line.variantId());
            item.setProductName(line.productName());
            item.setProductSlug(line.productSlug());
            item.setColorName(line.colorName());
            item.setSize(line.size());
            item.setUnitPrice(line.unitPrice());
            item.setQuantity(line.quantity());
            item.setImage(line.image());
            order.addItem(item);
        });
        return toResponse(orders.save(order));
    }

    public List<OrderResponse> history(Long userId) {
        return orders.findByUserIdOrderByCreatedAtDesc(userId).stream().map(OrderService::toResponse).toList();
    }

    public OrderResponse get(Long userId, String orderNumber) {
        // Scoped by user id so one customer cannot read another's order.
        return orders.findByOrderNumberAndUserId(orderNumber, userId).map(OrderService::toResponse)
                .orElseThrow(() -> ApiException.notFound("Order not found"));
    }

    private static OrderResponse toResponse(Order o) {
        return new OrderResponse(o.getOrderNumber(), o.getStatus(), o.getCreatedAt(), o.getFullName(), o.getPhone(),
                o.getAddress(), o.getCity(), o.getPostalCode(), o.getPaymentMethod(), o.getSubtotal(),
                o.getDiscount(), o.getDeliveryFee(), o.getTotal(), o.getPromoCode(),
                o.getItems().stream().map(i -> new OrderItemResponse(i.getProductSlug(), i.getProductName(),
                        i.getColorName(), i.getSize(), i.getImage(), i.getUnitPrice(), i.getQuantity())).toList());
    }
}
