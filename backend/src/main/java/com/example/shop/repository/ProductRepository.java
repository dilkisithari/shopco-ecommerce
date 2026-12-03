package com.example.shop.repository;

import com.example.shop.entity.Product;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    Optional<Product> findBySlug(String slug);

    /** Locks the row so concurrent reviews update the rating one at a time. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.slug = :slug")
    Optional<Product> findForUpdateBySlug(@Param("slug") String slug);

    List<Product> findTop4ByCategoryIdAndIdNotOrderBySoldCountDesc(Long categoryId, Long id);
}
