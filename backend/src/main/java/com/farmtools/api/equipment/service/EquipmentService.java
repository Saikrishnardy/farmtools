package com.farmtools.api.equipment.service;

import com.farmtools.api.equipment.entity.Equipment;
import com.farmtools.api.equipment.dto.response.EquipmentPageResponse;
import com.farmtools.api.equipment.dto.request.EquipmentRequest;
import com.farmtools.api.equipment.dto.response.EquipmentResponse;
import com.farmtools.api.equipment.enums.EquipmentAvailability;
import com.farmtools.api.equipment.enums.EquipmentCondition;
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

@Service
public class EquipmentService {

    private final EquipmentRepository equipmentRepository;
    private final EquipmentMapper equipmentMapper;

    public EquipmentService(EquipmentRepository equipmentRepository, EquipmentMapper equipmentMapper) {
        this.equipmentRepository = equipmentRepository;
        this.equipmentMapper = equipmentMapper;
    }

    @Transactional(readOnly = true)
    public EquipmentPageResponse getAllEquipment() {
        return getAllEquipment(null, null, null, null, null, null, null, 0, 20, "id", "asc");
    }

    @Transactional(readOnly = true)
    public EquipmentPageResponse getAllEquipment(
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
        Pageable pageable = createPageable(page, size, sortBy, direction);
        Specification<Equipment> specification = EquipmentSpecification.withFilters(
                category,
                location,
                minPrice,
                maxPrice,
                availability,
                condition,
                pricingUnit
        );

        Page<EquipmentResponse> equipmentPage = equipmentRepository.findAll(specification, pageable)
                .map(equipmentMapper::toResponse);

        return new EquipmentPageResponse(
                equipmentPage.getContent(),
                equipmentPage.getNumber(),
                equipmentPage.getSize(),
                equipmentPage.getTotalElements(),
                equipmentPage.getTotalPages()
        );
    }

    @Transactional(readOnly = true)
    public EquipmentResponse getEquipmentById(Long id) {
        return equipmentMapper.toResponse(findEquipmentOrThrow(id));
    }

    @Transactional
    public EquipmentResponse createEquipment(EquipmentRequest request) {
        Instant now = Instant.now();
        Equipment equipment = equipmentMapper.toEntity(request);
        equipment.setCreatedAt(now);
        equipment.setUpdatedAt(now);
        return equipmentMapper.toResponse(equipmentRepository.save(equipment));
    }

    @Transactional
    public EquipmentResponse updateEquipment(Long id, EquipmentRequest request) {
        Equipment existingEquipment = findEquipmentOrThrow(id);
        equipmentMapper.updateEntity(existingEquipment, request);
        existingEquipment.setUpdatedAt(Instant.now());
        return equipmentMapper.toResponse(equipmentRepository.save(existingEquipment));
    }

    @Transactional
    public void deleteEquipment(Long id) {
        Equipment existingEquipment = findEquipmentOrThrow(id);
        equipmentRepository.delete(existingEquipment);
    }

    private Equipment findEquipmentOrThrow(Long id) {
        return equipmentRepository.findById(id)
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
