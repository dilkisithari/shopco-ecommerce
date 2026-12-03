package com.example.shop.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.shop.dto.OrderDtos.CartItem;
import com.example.shop.dto.OrderDtos.Line;
import com.example.shop.dto.OrderDtos.OrderRequest;
import com.example.shop.dto.OrderDtos.Quote;
import com.example.shop.dto.OrderDtos.Totals;
import com.example.shop.exception.ApiException;
import com.example.shop.repository.OrderRepository;
import com.example.shop.repository.ProductVariantRepository;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;

class OrderServiceTest {
    private final OrderRepository orders = mock(OrderRepository.class);
    private final ProductVariantRepository variants = mock(ProductVariantRepository.class);
    private final CartService cart = mock(CartService.class);
    private final OrderService service = new OrderService(orders, variants, cart);

    @Test
    void refusesOrderWhenStockCannotBeReserved() {
        Line line = new Line(7L, "slug", "Tee", "Black", "Large", "/x.svg", BigDecimal.TEN, 2, 1,
                new BigDecimal("20"));
        Totals totals = new Totals(new BigDecimal("20"), BigDecimal.ZERO, 0, BigDecimal.TEN, new BigDecimal("30"));
        when(cart.quote(anyList(), any())).thenReturn(new Quote(List.of(line), totals, null, null));
        when(variants.reserveStock(7L, 2)).thenReturn(0);
        OrderRequest request = new OrderRequest(List.of(new CartItem(7L, 2)), null, "A Buyer", "0771234567",
                "1 Main Street", "Colombo", "00100", "COD");

        assertThatThrownBy(() -> service.place(1L, request))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("Not enough stock");
        verify(orders, never()).save(any());
    }
}
