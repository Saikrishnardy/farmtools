package com.farmtools.api.equipment.dto.response;

import com.farmtools.api.equipment.enums.EquipmentAvailability;
import com.farmtools.api.equipment.enums.EquipmentCondition;
import com.farmtools.api.equipment.enums.EquipmentStatus;
import com.farmtools.api.equipment.enums.PricingUnit;

import java.math.BigDecimal;
import java.time.Instant;

public record EquipmentResponse(
        Long id,
        String name,
        String category,
        String brand,
        String model,
        String description,
        EquipmentCondition condition,
        BigDecimal price,
        PricingUnit pricingUnit,
        BigDecimal deposit,
        String location,
        BigDecimal latitude,
        BigDecimal longitude,
        EquipmentAvailability availability,
        EquipmentStatus status,
        Integer quantity,
        String image,
        String ownerId,
        Instant createdAt,
        Instant updatedAt
) {
}
