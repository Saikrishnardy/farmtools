package com.farmtools.api.equipment.dto.response;

import java.util.List;

public record EquipmentPageResponse(
        List<EquipmentResponse> content,
        int pageNumber,
        int pageSize,
        long totalElements,
        int totalPages
) {
}
