package com.farmtools.api.equipment.mapper;

import com.farmtools.api.equipment.dto.request.EquipmentRequest;
import com.farmtools.api.equipment.dto.response.EquipmentResponse;
import com.farmtools.api.equipment.dto.response.PublicEquipmentResponse;
import com.farmtools.api.equipment.entity.Equipment;
import org.springframework.stereotype.Component;

@Component
public class EquipmentMapper {

    public Equipment toEntity(EquipmentRequest request, String ownerId) {
        return new Equipment(
                request.name(),
                request.category(),
                request.brand(),
                request.model(),
                request.description(),
                request.condition(),
                request.price(),
                request.pricingUnit(),
                request.deposit(),
                request.location(),
                request.latitude(),
                request.longitude(),
                request.availability(),
                request.status(),
                request.quantity(),
                request.image(),
                ownerId,
                null,
                null
        );
    }

    public EquipmentResponse toResponse(Equipment equipment) {
        return new EquipmentResponse(
                equipment.getId(),
                equipment.getName(),
                equipment.getCategory(),
                equipment.getBrand(),
                equipment.getModel(),
                equipment.getDescription(),
                equipment.getCondition(),
                equipment.getPrice(),
                equipment.getPricingUnit(),
                equipment.getDeposit(),
                equipment.getLocation(),
                equipment.getLatitude(),
                equipment.getLongitude(),
                equipment.getAvailability(),
                equipment.getStatus(),
                equipment.getQuantity(),
                equipment.getImage(),
                equipment.getOwnerId(),
                equipment.getCreatedAt(),
                equipment.getUpdatedAt()
        );
    }

    public PublicEquipmentResponse toPublicResponse(Equipment equipment) {
        return new PublicEquipmentResponse(
                equipment.getId(),
                equipment.getName(),
                equipment.getCategory(),
                equipment.getBrand(),
                equipment.getModel(),
                equipment.getDescription(),
                equipment.getCondition(),
                equipment.getPrice(),
                equipment.getPricingUnit(),
                equipment.getDeposit(),
                equipment.getLocation(),
                equipment.getLatitude(),
                equipment.getLongitude(),
                equipment.getAvailability(),
                equipment.getStatus(),
                equipment.getQuantity(),
                equipment.getImage()
        );
    }

    public void updateEntity(Equipment existing, EquipmentRequest request) {
        existing.setName(request.name());
        existing.setCategory(request.category());
        existing.setBrand(request.brand());
        existing.setModel(request.model());
        existing.setDescription(request.description());
        existing.setCondition(request.condition());
        existing.setPrice(request.price());
        existing.setPricingUnit(request.pricingUnit());
        existing.setDeposit(request.deposit());
        existing.setLocation(request.location());
        existing.setLatitude(request.latitude());
        existing.setLongitude(request.longitude());
        existing.setAvailability(request.availability());
        existing.setStatus(request.status());
        existing.setQuantity(request.quantity());
        existing.setImage(request.image());
    }
}
