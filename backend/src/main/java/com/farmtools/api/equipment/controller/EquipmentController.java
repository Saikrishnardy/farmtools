package com.farmtools.api.equipment.controller;

import com.farmtools.api.equipment.dto.request.EquipmentRequest;
import com.farmtools.api.equipment.dto.response.EquipmentPageResponse;
import com.farmtools.api.equipment.dto.response.EquipmentResponse;
import com.farmtools.api.equipment.dto.response.PublicEquipmentResponse;
import com.farmtools.api.equipment.enums.EquipmentAvailability;
import com.farmtools.api.equipment.enums.EquipmentCondition;
import com.farmtools.api.equipment.enums.PricingUnit;
import com.farmtools.api.equipment.service.EquipmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
@RestController
@RequestMapping(EquipmentController.BASE_PATH)
public class EquipmentController {

    public static final String BASE_PATH = "/api/equipment";

    private final EquipmentService equipmentService;

    public EquipmentController(EquipmentService equipmentService) {
        this.equipmentService = equipmentService;
    }

    @GetMapping
    public ResponseEntity<EquipmentPageResponse<PublicEquipmentResponse>> getAllEquipment(
            @RequestParam(name = "category", required = false) String category,
            @RequestParam(name = "location", required = false) String location,
            @RequestParam(name = "minPrice", required = false) BigDecimal minPrice,
            @RequestParam(name = "maxPrice", required = false) BigDecimal maxPrice,
            @RequestParam(name = "availability", required = false) EquipmentAvailability availability,
            @RequestParam(name = "condition", required = false) EquipmentCondition condition,
            @RequestParam(name = "pricingUnit", required = false) PricingUnit pricingUnit,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "20") int size,
            @RequestParam(name = "sortBy", defaultValue = "id") String sortBy,
            @RequestParam(name = "direction", defaultValue = "asc") String direction
    ) {
        return ResponseEntity.ok(equipmentService.getAllEquipment(
                category,
                location,
                minPrice,
                maxPrice,
                availability,
                condition,
                pricingUnit,
                page,
                size,
                sortBy,
                direction
        ));
    }

    @GetMapping("/mine")
    public ResponseEntity<EquipmentPageResponse<EquipmentResponse>> getMyEquipment(
            @RequestParam(name = "category", required = false) String category,
            @RequestParam(name = "location", required = false) String location,
            @RequestParam(name = "minPrice", required = false) BigDecimal minPrice,
            @RequestParam(name = "maxPrice", required = false) BigDecimal maxPrice,
            @RequestParam(name = "availability", required = false) EquipmentAvailability availability,
            @RequestParam(name = "condition", required = false) EquipmentCondition condition,
            @RequestParam(name = "pricingUnit", required = false) PricingUnit pricingUnit,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "20") int size,
            @RequestParam(name = "sortBy", defaultValue = "id") String sortBy,
            @RequestParam(name = "direction", defaultValue = "asc") String direction,
            @AuthenticationPrincipal String ownerId
    ) {
        return ResponseEntity.ok(equipmentService.getMyEquipment(
                ownerId,
                category,
                location,
                minPrice,
                maxPrice,
                availability,
                condition,
                pricingUnit,
                page,
                size,
                sortBy,
                direction
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PublicEquipmentResponse> getEquipmentById(@PathVariable Long id) {
        return ResponseEntity.ok(equipmentService.getEquipmentById(id));
    }

    @PostMapping
    public ResponseEntity<EquipmentResponse> createEquipment(
            @Valid @RequestBody EquipmentRequest request,
            @AuthenticationPrincipal String ownerId
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(equipmentService.createEquipment(request, ownerId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EquipmentResponse> updateEquipment(
            @PathVariable Long id,
            @Valid @RequestBody EquipmentRequest request,
            @AuthenticationPrincipal String ownerId
    ) {
        return ResponseEntity.ok(equipmentService.updateEquipment(id, request, ownerId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEquipment(
            @PathVariable Long id,
            @AuthenticationPrincipal String ownerId
    ) {
        equipmentService.deleteEquipment(id, ownerId);
        return ResponseEntity.noContent().build();
    }
}
