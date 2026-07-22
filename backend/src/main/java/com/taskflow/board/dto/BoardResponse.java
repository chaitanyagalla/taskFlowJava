package com.taskflow.board.dto;

import java.util.List;

public record BoardResponse(Long id, Long projectId, String name, List<BoardColumnResponse> columns) {
}
