package com.taskflow.task.dto;

import com.taskflow.task.Priority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CreateTaskRequest(
        @NotBlank @Size(max = 255) String title,
        @Size(max = 10000) String description,
        Priority priority,
        LocalDate dueDate,
        Long assigneeId,
        Long columnId
) {
}
