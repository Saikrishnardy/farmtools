package com.farmtools.api.equipment.mapper;

import com.farmtools.api.equipment.dto.response.EquipmentPageResponse;
import com.farmtools.api.equipment.dto.response.EquipmentResponse;
import com.farmtools.api.equipment.dto.response.PublicEquipmentResponse;
import com.farmtools.api.equipment.entity.Equipment;
import com.farmtools.api.equipment.enums.EquipmentAvailability;
import com.farmtools.api.equipment.enums.EquipmentCondition;
import com.farmtools.api.equipment.enums.EquipmentStatus;
import com.farmtools.api.equipment.enums.PricingUnit;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class EquipmentResponsePrivacyTest {

    private final EquipmentMapper equipmentMapper = new EquipmentMapper();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void publicListResponseExcludesOwnerIdAndInternalTimestamps() throws Exception {
        PublicEquipmentResponse publicEquipment = equipmentMapper.toPublicResponse(equipment());
        EquipmentPageResponse<PublicEquipmentResponse> page = new EquipmentPageResponse<>(
                List.of(publicEquipment), 0, 20, 1, 1
        );

        String json = objectMapper.writeValueAsString(page);

        assertFalse(json.contains("\"ownerId\""));
        assertFalse(json.contains("\"createdAt\""));
        assertFalse(json.contains("\"updatedAt\""));
        assertTrue(json.contains("\"content\""));
        assertTrue(json.contains("\"totalElements\":1"));
    }

    @Test
    void publicDetailResponseExcludesOwnerIdAndInternalTimestamps() throws Exception {
        String json = objectMapper.writeValueAsString(equipmentMapper.toPublicResponse(equipment()));

        assertFalse(json.contains("\"ownerId\""));
        assertFalse(json.contains("\"createdAt\""));
        assertFalse(json.contains("\"updatedAt\""));
        assertTrue(json.contains("\"name\":\"Tractor\""));
    }

    @Test
    void ownerResponseRetainsOwnerIdAndTimestamps() {
        EquipmentResponse response = equipmentMapper.toResponse(equipment());

        assertEquals("verified-owner", response.ownerId());
        assertTrue(response.createdAt() != null);
        assertTrue(response.updatedAt() != null);
    }

    private static Equipment equipment() {
        Instant now = Instant.parse("2026-01-01T00:00:00Z");
        Equipment equipment = new Equipment(
                "Tractor", "Tractors", "FarmTools", "FT-1", "Equipment description",
                EquipmentCondition.GOOD, new BigDecimal("100.00"), PricingUnit.DAY,
                BigDecimal.ZERO, "Hyderabad", null, null, EquipmentAvailability.AVAILABLE,
                EquipmentStatus.ACTIVE, 1, "https://images.example/tractor.jpg", "verified-owner", now, now
        );
        equipment.setId(10L);
        return equipment;
    }
}
