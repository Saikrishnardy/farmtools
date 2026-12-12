package com.farmtools.api.equipment.entity;

import com.farmtools.api.equipment.enums.*;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "equipment")
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Equipment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 100)
    private String category;

    @Column(length = 100)
    private String brand;

    @Column(length = 100)
    private String model;

    @Column(length = 2000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "equipment_condition", nullable = false, length = 30)
    private EquipmentCondition condition;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PricingUnit pricingUnit;

    @Column(precision = 10, scale = 2)
    private BigDecimal deposit;

    @Column(nullable = false, length = 150)
    private String location;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitude;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitude;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EquipmentAvailability availability;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EquipmentStatus status;

    @Column(nullable = false)
    private Integer quantity;

    @Column(length = 1000)
    private String image;

    @Column(nullable = false, length = 255)
    private String ownerId;

    @Column(nullable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    // Parameterized constructor excluding generated ID
    public Equipment(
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
        this.name = name;
        this.category = category;
        this.brand = brand;
        this.model = model;
        this.description = description;
        this.condition = condition;
        this.price = price;
        this.pricingUnit = pricingUnit;
        this.deposit = deposit;
        this.location = location;
        this.latitude = latitude;
        this.longitude = longitude;
        this.availability = availability;
        this.status = status;
        this.quantity = quantity;
        this.image = image;
        this.ownerId = ownerId;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
}
