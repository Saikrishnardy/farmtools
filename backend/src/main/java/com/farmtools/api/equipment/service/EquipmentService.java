package com.farmtools.api.equipment.service;

import com.farmtools.api.equipment.entity.Equipment;
import com.farmtools.api.equipment.dto.response.EquipmentPageResponse;
import com.farmtools.api.equipment.dto.request.EquipmentRequest;
import com.farmtools.api.equipment.dto.response.EquipmentResponse;
import com.farmtools.api.equipment.dto.response.PublicEquipmentResponse;
import com.farmtools.api.equipment.enums.EquipmentAvailability;
import com.farmtools.api.equipment.enums.EquipmentCondition;
import com.farmtools.api.equipment.enums.EquipmentStatus;
import com.farmtools.api.equipment.mapper.EquipmentMapper;
import com.farmtools.api.equipment.repository.EquipmentRepository;
import com.farmtools.api.equipment.specification.EquipmentSpecification;
import com.farmtools.api.equipment.enums.PricingUnit;
import com.farmtools.api.exception.InvalidRequestException;
import com.farmtools.api.exception.ResourceNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.function.Function;

@Service
public class EquipmentService {

    private final EquipmentRepository equipmentRepository;
    private final EquipmentMapper equipmentMapper;

    public EquipmentService(EquipmentRepository equipmentRepository, EquipmentMapper equipmentMapper) {
        this.equipmentRepository = equipmentRepository;
        this.equipmentMapper = equipmentMapper;
    }

    @Transactional(readOnly = true)
    public EquipmentPageResponse<PublicEquipmentResponse> getAllEquipment() {
        return getAllEquipment(null, null, null, null, null, null, null, 0, 20, "id", "asc");
    }

    @Transactional(readOnly = true)
    public EquipmentPageResponse<PublicEquipmentResponse> getAllEquipment(
            String category,
            String location,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            EquipmentAvailability availability,
            EquipmentCondition condition,
            PricingUnit pricingUnit,
            int page,
            int size,
            String sortBy,
            String direction
    ) {
        Specification<Equipment> specification = EquipmentSpecification.withFilters(
                category,
                location,
                minPrice,
                maxPrice,
                availability,
                condition,
                pricingUnit
        ).and(EquipmentSpecification.withStatus(EquipmentStatus.ACTIVE));

        return toPageResponse(specification, page, size, sortBy, direction, equipmentMapper::toPublicResponse);
    }

    @Transactional(readOnly = true)
    public EquipmentPageResponse<EquipmentResponse> getMyEquipment(
            String ownerId,
            String category,
            String location,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            EquipmentAvailability availability,
            EquipmentCondition condition,
            PricingUnit pricingUnit,
            int page,
            int size,
            String sortBy,
            String direction
    ) {
        Specification<Equipment> specification = EquipmentSpecification.withFilters(
                category,
                location,
                minPrice,
                maxPrice,
                availability,
                condition,
                pricingUnit
        ).and(EquipmentSpecification.ownedBy(ownerId));

        return toPageResponse(specification, page, size, sortBy, direction, equipmentMapper::toResponse);
    }

    private <T> EquipmentPageResponse<T> toPageResponse(
            Specification<Equipment> specification,
            int page,
            int size,
            String sortBy,
            String direction,
            Function<Equipment, T> responseMapper
    ) {
        Pageable pageable = createPageable(page, size, sortBy, direction);
        Page<T> equipmentPage = equipmentRepository.findAll(specification, pageable)
                .map(responseMapper);

        return new EquipmentPageResponse<>(
                equipmentPage.getContent(),
                equipmentPage.getNumber(),
                equipmentPage.getSize(),
                equipmentPage.getTotalElements(),
                equipmentPage.getTotalPages()
        );
    }

    @Transactional(readOnly = true)
    public PublicEquipmentResponse getEquipmentById(Long id) {
        return equipmentMapper.toPublicResponse(findPublicEquipmentOrThrow(id));
    }

    @Transactional
    public EquipmentResponse createEquipment(EquipmentRequest request, String ownerId) {
        Instant now = Instant.now();
        Equipment equipment = equipmentMapper.toEntity(request, ownerId);
        equipment.setCreatedAt(now);
        equipment.setUpdatedAt(now);
        return equipmentMapper.toResponse(equipmentRepository.save(equipment));
    }

    @Transactional
    public EquipmentResponse updateEquipment(Long id, EquipmentRequest request, String ownerId) {
        Equipment existingEquipment = findEquipmentOwnedByOrThrow(id, ownerId);
        equipmentMapper.updateEntity(existingEquipment, request);
        existingEquipment.setUpdatedAt(Instant.now());
        return equipmentMapper.toResponse(equipmentRepository.save(existingEquipment));
    }

    @Transactional
    public void deleteEquipment(Long id, String ownerId) {
        Equipment existingEquipment = findEquipmentOwnedByOrThrow(id, ownerId);
        equipmentRepository.delete(existingEquipment);
    }

    private Equipment findPublicEquipmentOrThrow(Long id) {
        return equipmentRepository.findById(id)
                .filter(equipment -> equipment.getStatus() == EquipmentStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found with id: " + id));
    }

    private Equipment findEquipmentOwnedByOrThrow(Long id, String ownerId) {
        return equipmentRepository.findById(id)
                .filter(equipment -> ownerId.equals(equipment.getOwnerId()))
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found with id: " + id));
    }

    private Pageable createPageable(int page, int size, String sortBy, String direction) {
        if (page < 0) {
            throw new InvalidRequestException("Page must be zero or greater");
        }
        if (size < 1 || size > 100) {
            throw new InvalidRequestException("Page size must be between 1 and 100");
        }

        String property = sortBy == null || sortBy.isBlank() ? "id" : sortBy.trim();
        List<String> allowedSortProperties = List.of("id", "name", "category", "price", "location", "createdAt");
        if (!allowedSortProperties.contains(property)) {
            throw new InvalidRequestException(
                    "Unsupported sortBy field. Allowed values: " + String.join(", ", allowedSortProperties)
            );
        }

        String normalizedDirection = direction == null || direction.isBlank()
                ? "asc"
                : direction.trim().toLowerCase(Locale.ROOT);
        Sort.Direction sortDirection = switch (normalizedDirection) {
            case "asc" -> Sort.Direction.ASC;
            case "desc" -> Sort.Direction.DESC;
            default -> throw new InvalidRequestException("Direction must be either 'asc' or 'desc'");
        };

        Sort sort = Sort.by(sortDirection, property);
        if (!"id".equals(property)) {
            sort = sort.and(Sort.by(Sort.Direction.ASC, "id"));
        }

        return PageRequest.of(page, size, sort);
    }
}
