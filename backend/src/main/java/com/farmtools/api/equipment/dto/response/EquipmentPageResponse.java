package com.farmtools.api.equipment.dto.response;

import java.util.List;

public record EquipmentPageResponse<T>(
        List<T> content,
        int pageNumber,
        int pageSize,
        long totalElements,
        int totalPages
) {
}
