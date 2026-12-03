package com.example.shop.repository;

import com.example.shop.entity.ProductVariant;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {

    /** Atomic check-and-decrement, so two simultaneous orders cannot oversell. Returns rows changed. */
    @Modifying
    @Query("update ProductVariant v set v.stock = v.stock - :quantity where v.id = :id and v.stock >= :quantity")
    int reserveStock(@Param("id") Long id, @Param("quantity") int quantity);

    @Query("select distinct v.colorName, v.colorHex from ProductVariant v order by v.colorName")
    List<Object[]> findDistinctColors();
}
