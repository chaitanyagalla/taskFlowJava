package com.taskflow.task.dto;

import com.taskflow.task.Priority;
import java.time.Instant;
import java.time.LocalDate;

public record TaskResponse(
        Long id,
        Long projectId,
        Long columnId,
        String columnName,
        String title,
        String description,
        Priority priority,
        LocalDate dueDate,
        TaskUserResponse assignee,
        Integer position,
        Long createdById,
        Instant createdAt,
        Instant updatedAt
) {
}
