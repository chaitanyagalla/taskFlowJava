package com.taskflow.board.dto;

import com.taskflow.task.dto.TaskResponse;
import java.util.List;

public record BoardColumnResponse(Long id, String name, Integer position, List<TaskResponse> tasks) {
}
