package com.farmtools.api.equipment.service;

import com.farmtools.api.equipment.entity.Equipment;
import com.farmtools.api.equipment.dto.request.EquipmentRequest;
import com.farmtools.api.equipment.dto.response.EquipmentResponse;
import com.farmtools.api.equipment.mapper.EquipmentMapper;
import com.farmtools.api.equipment.repository.EquipmentRepository;
import com.farmtools.api.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class EquipmentService {

    private final EquipmentRepository equipmentRepository;
    private final EquipmentMapper equipmentMapper;

    public EquipmentService(EquipmentRepository equipmentRepository, EquipmentMapper equipmentMapper) {
        this.equipmentRepository = equipmentRepository;
        this.equipmentMapper = equipmentMapper;
    }

    @Transactional(readOnly = true)
    public List<EquipmentResponse> getAllEquipment() {
        return equipmentRepository.findAll().stream()
                .map(equipmentMapper::toResponse)
                .toList();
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
}
