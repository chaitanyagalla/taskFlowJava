package com.taskflow.task.dto;

public record SubtaskResponse(Long id, Long taskId, String title, boolean done) {
}
