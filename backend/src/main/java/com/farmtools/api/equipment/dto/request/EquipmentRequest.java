package com.farmtools.api.equipment.dto.request;

import com.farmtools.api.equipment.enums.EquipmentAvailability;
import com.farmtools.api.equipment.enums.EquipmentCondition;
import com.farmtools.api.equipment.enums.EquipmentStatus;
import com.farmtools.api.equipment.enums.PricingUnit;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record EquipmentRequest(
        @NotBlank(message = "Name is required")
        @Size(max = 150, message = "Name must be 150 characters or fewer")
        String name,
        @NotBlank(message = "Category is required")
        @Size(max = 100, message = "Category must be 100 characters or fewer")
        String category,
        @Size(max = 100, message = "Brand must be 100 characters or fewer")
        String brand,
        @Size(max = 100, message = "Model must be 100 characters or fewer")
        String model,
        @Size(max = 2000, message = "Description must be 2000 characters or fewer")
        String description,
        @NotNull(message = "Condition is required")
        EquipmentCondition condition,
        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than zero")
        BigDecimal price,
        @NotNull(message = "Pricing unit is required")
        PricingUnit pricingUnit,
        @DecimalMin(value = "0.0", message = "Deposit must be zero or greater")
        BigDecimal deposit,
        @NotBlank(message = "Location is required")
        @Size(max = 150, message = "Location must be 150 characters or fewer")
        String location,
        @DecimalMin(value = "-90.0", message = "Latitude must be at least -90")
        @DecimalMax(value = "90.0", message = "Latitude must be at most 90")
        BigDecimal latitude,
        @DecimalMin(value = "-180.0", message = "Longitude must be at least -180")
        @DecimalMax(value = "180.0", message = "Longitude must be at most 180")
        BigDecimal longitude,
        @NotNull(message = "Availability is required")
        EquipmentAvailability availability,
        @NotNull(message = "Status is required")
        EquipmentStatus status,
        @NotNull(message = "Quantity is required")
        @Positive(message = "Quantity must be greater than zero")
        Integer quantity,
        @Size(max = 1000, message = "Image URL must be 1000 characters or fewer")
        String image,
        @NotBlank(message = "Owner ID is required")
        @Size(max = 255, message = "Owner ID must be 255 characters or fewer")
        String ownerId
) {
}
