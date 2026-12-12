package com.farmtools.api.equipment.repository;

import com.farmtools.api.equipment.entity.Equipment;
import com.farmtools.api.equipment.enums.EquipmentAvailability;
import com.farmtools.api.equipment.enums.EquipmentCondition;
import com.farmtools.api.equipment.enums.EquipmentStatus;
import com.farmtools.api.equipment.enums.PricingUnit;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class EquipmentRepositoryTest {

    @Autowired
    private EquipmentRepository repository;

    @Test
    void savesAndRetrievesEquipment() {
        Instant timestamp = Instant.parse("2025-01-15T10:30:00Z");
        Equipment equipment = new Equipment(
                "Test Farm Tractor",
                "Tractors",
                "FarmTools",
                "FT-100",
                "Integration test equipment record",
                EquipmentCondition.GOOD,
                new BigDecimal("1250.00"),
                PricingUnit.DAY,
                new BigDecimal("5000.00"),
                "Hyderabad",
                new BigDecimal("17.3850"),
                new BigDecimal("78.4867"),
                EquipmentAvailability.AVAILABLE,
                EquipmentStatus.ACTIVE,
                1,
                "https://example.com/test-tractor.jpg",
                "integration-test-owner",
                timestamp,
                timestamp
        );

        Equipment savedEquipment = repository.save(equipment);
        repository.flush();

        assertNotNull(savedEquipment.getId(), "The database should generate an equipment ID");

        Optional<Equipment> retrievedEquipment = repository.findById(savedEquipment.getId());
        assertTrue(retrievedEquipment.isPresent(), "The saved equipment should be retrievable by ID");
        assertEquals("Test Farm Tractor", retrievedEquipment.get().getName());
        assertEquals("Tractors", retrievedEquipment.get().getCategory());
        assertEquals(new BigDecimal("1250.00"), retrievedEquipment.get().getPrice());
        assertEquals("integration-test-owner", retrievedEquipment.get().getOwnerId());
        assertTrue(repository.findAll().stream()
                .anyMatch(item -> savedEquipment.getId().equals(item.getId())));
    }
}
