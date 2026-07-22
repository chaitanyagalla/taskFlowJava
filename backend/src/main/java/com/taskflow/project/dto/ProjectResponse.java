package com.taskflow.project.dto;

import java.time.Instant;

public record ProjectResponse(
        Long id,
        Long boardId,
        String name,
        String description,
        Long createdById,
        String createdByName,
        Instant createdAt,
        Instant updatedAt
) {
}
