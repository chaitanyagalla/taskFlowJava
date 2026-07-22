package com.taskflow.task.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateSubtaskRequest(@NotBlank @Size(max = 255) String title, boolean done) {
}
