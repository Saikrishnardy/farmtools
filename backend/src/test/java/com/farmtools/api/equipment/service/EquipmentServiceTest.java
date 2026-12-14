package com.farmtools.api.equipment.service;

import com.farmtools.api.equipment.dto.response.EquipmentPageResponse;
import com.farmtools.api.equipment.dto.response.PublicEquipmentResponse;
import com.farmtools.api.equipment.entity.Equipment;
import com.farmtools.api.equipment.enums.EquipmentAvailability;
import com.farmtools.api.equipment.enums.EquipmentCondition;
import com.farmtools.api.equipment.enums.EquipmentStatus;
import com.farmtools.api.equipment.enums.PricingUnit;
import com.farmtools.api.equipment.mapper.EquipmentMapper;
import com.farmtools.api.equipment.repository.EquipmentRepository;
import com.farmtools.api.exception.InvalidRequestException;
import com.farmtools.api.exception.ResourceNotFoundException;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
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
        PublicEquipmentResponse equipmentResponse = new PublicEquipmentResponse(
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
                null
        );
        when(equipmentRepository.findAll(ArgumentMatchers.<Specification<Equipment>>any(), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(equipment), PageRequest.of(1, 5), 12));
        when(equipmentMapper.toPublicResponse(equipment)).thenReturn(equipmentResponse);

        EquipmentPageResponse<PublicEquipmentResponse> result = equipmentService.getAllEquipment(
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
    void publicEquipmentSearchIncludesOnlyActiveStatus() {
        when(equipmentRepository.findAll(ArgumentMatchers.<Specification<Equipment>>any(), any(Pageable.class)))
                .thenReturn(Page.empty());

        equipmentService.getAllEquipment(
                null, null, null, null, null, null, null, 0, 20, "id", "asc"
        );

        ArgumentCaptor<Specification<Equipment>> specificationCaptor =
                ArgumentCaptor.forClass(Specification.class);
        verify(equipmentRepository).findAll(specificationCaptor.capture(), any(Pageable.class));

        @SuppressWarnings("unchecked")
        Root<Equipment> root = (Root<Equipment>) org.mockito.Mockito.mock(Root.class);
        @SuppressWarnings("unchecked")
        CriteriaQuery<?> query = (CriteriaQuery<?>) org.mockito.Mockito.mock(CriteriaQuery.class);
        CriteriaBuilder criteriaBuilder = org.mockito.Mockito.mock(CriteriaBuilder.class);
        @SuppressWarnings("unchecked")
        Path<Object> statusPath = (Path<Object>) org.mockito.Mockito.mock(Path.class);
        Predicate activePredicate = org.mockito.Mockito.mock(Predicate.class);
        org.mockito.Mockito.when(root.get("status")).thenReturn(statusPath);
        org.mockito.Mockito.when(criteriaBuilder.equal(statusPath, EquipmentStatus.ACTIVE))
                .thenReturn(activePredicate);

        specificationCaptor.getValue().toPredicate(root, query, criteriaBuilder);

        verify(criteriaBuilder).equal(statusPath, EquipmentStatus.ACTIVE);
    }

    @Test
    void publicDetailLookupHidesDraftAndInactiveEquipment() {
        for (EquipmentStatus status : List.of(EquipmentStatus.DRAFT, EquipmentStatus.INACTIVE)) {
            when(equipmentRepository.findById(44L)).thenReturn(Optional.of(equipmentWithStatus(status)));
            assertThrows(ResourceNotFoundException.class, () -> equipmentService.getEquipmentById(44L));
        }
    }

    @Test
    void publicDetailLookupReturnsActiveEquipment() {
        Equipment activeEquipment = equipmentWithStatus(EquipmentStatus.ACTIVE);
        PublicEquipmentResponse response = org.mockito.Mockito.mock(PublicEquipmentResponse.class);
        when(equipmentRepository.findById(45L)).thenReturn(Optional.of(activeEquipment));
        when(equipmentMapper.toPublicResponse(activeEquipment)).thenReturn(response);

        assertEquals(response, equipmentService.getEquipmentById(45L));
    }

    @Test
    void paginationCanAddressCatalogRecordsBeyondTheFirstHundred() {
        when(equipmentRepository.findAll(ArgumentMatchers.<Specification<Equipment>>any(), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(2, 100), 250));

        EquipmentPageResponse<PublicEquipmentResponse> result = equipmentService.getAllEquipment(
                null, null, null, null, null, null, null, 2, 100, "id", "asc"
        );

        ArgumentCaptor<Pageable> pageableCaptor = ArgumentCaptor.forClass(Pageable.class);
        verify(equipmentRepository).findAll(ArgumentMatchers.<Specification<Equipment>>any(), pageableCaptor.capture());
        assertEquals(2, pageableCaptor.getValue().getPageNumber());
        assertEquals(100, pageableCaptor.getValue().getPageSize());
        assertEquals(250, result.totalElements());
        assertEquals(3, result.totalPages());
    }

    @Test
    void noArgumentSearchUsesDefaultPageAndIdAscendingSort() {
        when(equipmentRepository.findAll(ArgumentMatchers.<Specification<Equipment>>any(), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 20), 0));

        EquipmentPageResponse<PublicEquipmentResponse> result = equipmentService.getAllEquipment();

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

    private static Equipment equipmentWithStatus(EquipmentStatus status) {
        Instant now = Instant.parse("2025-01-15T10:30:00Z");
        Equipment equipment = new Equipment(
                "Test Tractor", "Tractors", "FarmTools", "FT-100", "Test equipment",
                EquipmentCondition.GOOD, new BigDecimal("1250.00"), PricingUnit.DAY,
                null, "Hyderabad", null, null, EquipmentAvailability.AVAILABLE,
                status, 1, null, "test-owner", now, now
        );
        equipment.setId(1L);
        return equipment;
    }
}
