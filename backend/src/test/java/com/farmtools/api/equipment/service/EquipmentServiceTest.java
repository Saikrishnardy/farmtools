package com.farmtools.api.equipment.service;

import com.farmtools.api.equipment.dto.response.EquipmentPageResponse;
import com.farmtools.api.equipment.dto.response.EquipmentResponse;
import com.farmtools.api.equipment.entity.Equipment;
import com.farmtools.api.equipment.enums.EquipmentAvailability;
import com.farmtools.api.equipment.enums.EquipmentCondition;
import com.farmtools.api.equipment.enums.EquipmentStatus;
import com.farmtools.api.equipment.enums.PricingUnit;
import com.farmtools.api.equipment.mapper.EquipmentMapper;
import com.farmtools.api.equipment.repository.EquipmentRepository;
import com.farmtools.api.exception.InvalidRequestException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.mockito.ArgumentMatchers;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EquipmentServiceTest {

    @Mock
    private EquipmentRepository equipmentRepository;

    @Mock
    private EquipmentMapper equipmentMapper;

    private EquipmentService equipmentService;

    @BeforeEach
    void setUp() {
        equipmentService = new EquipmentService(equipmentRepository, equipmentMapper);
    }

    @Test
    void appliesFiltersAndPaginationAndReturnsPageMetadata() {
        Equipment equipment = new Equipment(
                "Test Tractor",
                "Tractors",
                "FarmTools",
                "FT-100",
                "Test equipment",
                EquipmentCondition.GOOD,
                new BigDecimal("1250.00"),
                PricingUnit.DAY,
                null,
                "Hyderabad",
                null,
                null,
                EquipmentAvailability.AVAILABLE,
                EquipmentStatus.ACTIVE,
                1,
                null,
                "test-owner",
                Instant.parse("2025-01-15T10:30:00Z"),
                Instant.parse("2025-01-15T10:30:00Z")
        );
        EquipmentResponse equipmentResponse = new EquipmentResponse(
                17L,
                "Test Tractor",
                "Tractors",
                "FarmTools",
                "FT-100",
                "Test equipment",
                EquipmentCondition.GOOD,
                new BigDecimal("1250.00"),
                PricingUnit.DAY,
                null,
                "Hyderabad",
                null,
                null,
                EquipmentAvailability.AVAILABLE,
                EquipmentStatus.ACTIVE,
                1,
                null,
                "test-owner",
                Instant.parse("2025-01-15T10:30:00Z"),
                Instant.parse("2025-01-15T10:30:00Z")
        );
        when(equipmentRepository.findAll(ArgumentMatchers.<Specification<Equipment>>any(), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(equipment), PageRequest.of(1, 5), 12));
        when(equipmentMapper.toResponse(equipment)).thenReturn(equipmentResponse);

        EquipmentPageResponse result = equipmentService.getAllEquipment(
                "Tractors",
                "Hyderabad",
                new BigDecimal("500.00"),
                new BigDecimal("2000.00"),
                EquipmentAvailability.AVAILABLE,
                EquipmentCondition.GOOD,
                PricingUnit.DAY,
                1,
                5,
                "price",
                "DESC"
        );

        ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(equipmentRepository).findAll(
                ArgumentMatchers.<Specification<Equipment>>any(),
                pageableCaptor.capture()
        );
        Pageable pageable = pageableCaptor.getValue();
        assertEquals(1, pageable.getPageNumber());
        assertEquals(5, pageable.getPageSize());
        assertEquals(Sort.Direction.DESC, pageable.getSort().getOrderFor("price").getDirection());
        assertEquals(Sort.Direction.ASC, pageable.getSort().getOrderFor("id").getDirection());
        assertEquals(List.of(equipmentResponse), result.content());
        assertEquals(1, result.pageNumber());
        assertEquals(5, result.pageSize());
        assertEquals(12, result.totalElements());
        assertEquals(3, result.totalPages());
    }

    @Test
    void noArgumentSearchUsesDefaultPageAndIdAscendingSort() {
        when(equipmentRepository.findAll(ArgumentMatchers.<Specification<Equipment>>any(), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 20), 0));

        EquipmentPageResponse result = equipmentService.getAllEquipment();

        ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(equipmentRepository).findAll(
                ArgumentMatchers.<Specification<Equipment>>any(),
                pageableCaptor.capture()
        );
        Pageable pageable = pageableCaptor.getValue();
        assertEquals(0, pageable.getPageNumber());
        assertEquals(20, pageable.getPageSize());
        assertEquals(Sort.Direction.ASC, pageable.getSort().getOrderFor("id").getDirection());
        assertEquals(0, result.totalElements());
        assertEquals(0, result.totalPages());
    }

    @Test
    void rejectsInvalidPaginationAndSortValues() {
        assertThrows(InvalidRequestException.class, () -> equipmentService.getAllEquipment(
                null, null, null, null, null, null, null, -1, 20, "id", "asc"));
        assertThrows(InvalidRequestException.class, () -> equipmentService.getAllEquipment(
                null, null, null, null, null, null, null, 0, 101, "id", "asc"));
        assertThrows(InvalidRequestException.class, () -> equipmentService.getAllEquipment(
                null, null, null, null, null, null, null, 0, 20, "ownerId", "asc"));
        assertThrows(InvalidRequestException.class, () -> equipmentService.getAllEquipment(
                null, null, null, null, null, null, null, 0, 20, "id", "up"));
    }
}
