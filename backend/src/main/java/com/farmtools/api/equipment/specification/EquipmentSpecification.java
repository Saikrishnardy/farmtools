package com.farmtools.api.equipment.specification;

import com.farmtools.api.equipment.entity.Equipment;
import com.farmtools.api.equipment.enums.EquipmentAvailability;
import com.farmtools.api.equipment.enums.EquipmentCondition;
import com.farmtools.api.equipment.enums.EquipmentStatus;
import com.farmtools.api.equipment.enums.PricingUnit;
import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Predicate;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public final class EquipmentSpecification {

    private EquipmentSpecification() {
    }

    public static Specification<Equipment> withFilters(
            String category,
            String location,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            EquipmentAvailability availability,
            EquipmentCondition condition,
            PricingUnit pricingUnit
    ) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (category != null && !category.isBlank()) {
                predicates.add(criteriaBuilder.equal(root.get("category"), category.trim()));
            }

            if (location != null && !location.isBlank()) {
                String normalizedLocation = location.trim().toLowerCase(Locale.ROOT);
                String pattern = "%" + escapeLikeWildcards(normalizedLocation) + "%";
                predicates.add(criteriaBuilder.like(
                        criteriaBuilder.lower(root.get("location")),
                        pattern,
                        '\\'
                ));
            }

            if (minPrice != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(
                        root.<BigDecimal>get("price"),
                        minPrice
                ));
            }

            if (maxPrice != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(
                        root.<BigDecimal>get("price"),
                        maxPrice
                ));
            }

            if (availability != null) {
                predicates.add(criteriaBuilder.equal(
                        root.<EquipmentAvailability>get("availability"),
                        availability
                ));
            }

            if (condition != null) {
                predicates.add(criteriaBuilder.equal(
                        root.<EquipmentCondition>get("condition"),
                        condition
                ));
            }

            if (pricingUnit != null) {
                predicates.add(criteriaBuilder.equal(
                        root.<PricingUnit>get("pricingUnit"),
                        pricingUnit
                ));
            }

            return criteriaBuilder.and(predicates.toArray(Predicate[]::new));
        };
    }

    public static Specification<Equipment> ownedBy(String ownerId) {
        return (root, query, criteriaBuilder) -> criteriaBuilder.equal(root.get("ownerId"), ownerId);
    }

    public static Specification<Equipment> withStatus(EquipmentStatus status) {
        return (root, query, criteriaBuilder) -> criteriaBuilder.equal(root.get("status"), status);
    }

    private static String escapeLikeWildcards(String value) {
        return value.replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
    }
}
