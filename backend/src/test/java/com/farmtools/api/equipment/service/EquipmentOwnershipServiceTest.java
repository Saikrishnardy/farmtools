package com.farmtools.api.equipment.service;

import com.farmtools.api.equipment.dto.request.EquipmentRequest;
import com.farmtools.api.equipment.entity.Equipment;
import com.farmtools.api.equipment.enums.EquipmentAvailability;
import com.farmtools.api.equipment.enums.EquipmentCondition;
import com.farmtools.api.equipment.enums.EquipmentStatus;
import com.farmtools.api.equipment.enums.PricingUnit;
import com.farmtools.api.equipment.mapper.EquipmentMapper;
import com.farmtools.api.equipment.repository.EquipmentRepository;
import com.farmtools.api.exception.ResourceNotFoundException;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentMatchers;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EquipmentOwnershipServiceTest {

    private static final String VERIFIED_UID = "verified-owner";
    private EquipmentService equipmentService;

    @Mock
    private EquipmentRepository equipmentRepository;

    private final EquipmentMapper equipmentMapper = new EquipmentMapper();

    @BeforeEach
    void setUp() {
        equipmentService = new EquipmentService(equipmentRepository, equipmentMapper);
    }

    @Test
    void createUsesVerifiedUidInsteadOfRequestOwnerId() {
        EquipmentRequest request = request("request-body-owner");
        when(equipmentRepository.save(any(Equipment.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var response = equipmentService.createEquipment(request, VERIFIED_UID);

        ArgumentCaptor<Equipment> savedEquipment = ArgumentCaptor.forClass(Equipment.class);
        verify(equipmentRepository).save(savedEquipment.capture());
        assertEquals(VERIFIED_UID, savedEquipment.getValue().getOwnerId());
        assertEquals(VERIFIED_UID, response.ownerId());
    }

    @Test
    void updatePreservesOwnerAndRejectsOtherUsers() {
        Equipment ownedEquipment = equipment(VERIFIED_UID);
        when(equipmentRepository.findById(1L)).thenReturn(Optional.of(ownedEquipment));
        when(equipmentRepository.save(any(Equipment.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var response = equipmentService.updateEquipment(1L, request("spoofed-owner"), VERIFIED_UID);
        assertEquals(VERIFIED_UID, response.ownerId());
        assertEquals(VERIFIED_UID, ownedEquipment.getOwnerId());
        verify(equipmentRepository, times(1)).save(any(Equipment.class));

        when(equipmentRepository.findById(2L)).thenReturn(Optional.of(equipment("someone-else")));
        assertThrows(ResourceNotFoundException.class,
                () -> equipmentService.updateEquipment(2L, request(VERIFIED_UID), VERIFIED_UID));
        verify(equipmentRepository, times(1)).save(any(Equipment.class));
    }

    @Test
    void updateAppliesSubmittedStatusPricingAndAvailabilityWithoutChangingOwnerOrCreatedAt() {
        Equipment ownedEquipment = equipment(VERIFIED_UID);
        Instant originalCreatedAt = ownedEquipment.getCreatedAt();
        when(equipmentRepository.findById(1L)).thenReturn(Optional.of(ownedEquipment));
        when(equipmentRepository.save(any(Equipment.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        EquipmentRequest update = new EquipmentRequest(
                "Updated Equipment", "Tractors", "Brand", "Model", "Updated description",
                EquipmentCondition.EXCELLENT, new BigDecimal("250.00"), PricingUnit.WEEK,
                BigDecimal.ZERO, "Hyderabad", null, null, EquipmentAvailability.MAINTENANCE,
                EquipmentStatus.DRAFT, 3, "https://images.example/equipment.jpg", "spoofed-owner"
        );

        var response = equipmentService.updateEquipment(1L, update, VERIFIED_UID);

        assertEquals(PricingUnit.WEEK, response.pricingUnit());
        assertEquals(EquipmentStatus.DRAFT, response.status());
        assertEquals(EquipmentAvailability.MAINTENANCE, response.availability());
        assertEquals(VERIFIED_UID, response.ownerId());
        assertEquals(originalCreatedAt, ownedEquipment.getCreatedAt());
        assertNotEquals(originalCreatedAt, ownedEquipment.getUpdatedAt());
        assertEquals(3, response.quantity());
        assertEquals(new BigDecimal("250.00"), response.price());
    }

    @Test
    void deleteRejectsOtherUsersAndDeletesOwnedEquipment() {
        Equipment someoneElsesEquipment = equipment("someone-else");
        when(equipmentRepository.findById(2L)).thenReturn(Optional.of(someoneElsesEquipment));
        assertThrows(ResourceNotFoundException.class, () -> equipmentService.deleteEquipment(2L, VERIFIED_UID));
        verify(equipmentRepository, never()).delete(someoneElsesEquipment);

        Equipment ownedEquipment = equipment(VERIFIED_UID);
        when(equipmentRepository.findById(1L)).thenReturn(Optional.of(ownedEquipment));
        equipmentService.deleteEquipment(1L, VERIFIED_UID);
        verify(equipmentRepository).delete(ownedEquipment);
    }

    @Test
    void myEquipmentQueryIncludesVerifiedOwnerPredicate() {
        when(equipmentRepository.findAll(
                ArgumentMatchers.<Specification<Equipment>>any(), any(Pageable.class)
        )).thenReturn(Page.empty());

        equipmentService.getMyEquipment(
                VERIFIED_UID, null, null, null, null, null, null, null,
                0, 20, "id", "asc"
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
        Path<Object> ownerPath = (Path<Object>) org.mockito.Mockito.mock(Path.class);
        Predicate predicate = org.mockito.Mockito.mock(Predicate.class);
        org.mockito.Mockito.when(root.get("ownerId")).thenReturn(ownerPath);
        org.mockito.Mockito.when(criteriaBuilder.equal(ownerPath, VERIFIED_UID)).thenReturn(predicate);
        specificationCaptor.getValue().toPredicate(root, query, criteriaBuilder);
        verify(criteriaBuilder).equal(ownerPath, VERIFIED_UID);
        verify(root, never()).get("status");
    }

    @Test
    void myEquipmentReturnsTheFullOwnerResponse() {
        Equipment ownedEquipment = equipment(VERIFIED_UID);
        when(equipmentRepository.findAll(
                ArgumentMatchers.<Specification<Equipment>>any(), any(Pageable.class)
        )).thenReturn(new PageImpl<>(List.of(ownedEquipment), PageRequest.of(0, 20), 1));

        var result = equipmentService.getMyEquipment(
                VERIFIED_UID, null, null, null, null, null, null, null,
                0, 20, "id", "asc"
        );

        assertEquals(VERIFIED_UID, result.content().get(0).ownerId());
        assertEquals(ownedEquipment.getCreatedAt(), result.content().get(0).createdAt());
        assertEquals(ownedEquipment.getUpdatedAt(), result.content().get(0).updatedAt());
    }

    private static EquipmentRequest request(String ownerId) {
        return new EquipmentRequest(
                "Equipment", "Tractors", null, null, "Description", EquipmentCondition.GOOD,
                new BigDecimal("100.00"), PricingUnit.DAY, BigDecimal.ZERO, "Hyderabad",
                null, null, EquipmentAvailability.AVAILABLE, EquipmentStatus.ACTIVE,
                1, null, ownerId
        );
    }

    private static Equipment equipment(String ownerId) {
        Instant now = Instant.parse("2025-01-01T00:00:00Z");
        Equipment equipment = new Equipment(
                "Equipment", "Tractors", null, null, "Description", EquipmentCondition.GOOD,
                new BigDecimal("100.00"), PricingUnit.DAY, BigDecimal.ZERO, "Hyderabad",
                null, null, EquipmentAvailability.AVAILABLE, EquipmentStatus.ACTIVE,
                1, null, ownerId, now, now
        );
        equipment.setId(1L);
        return equipment;
    }
}
