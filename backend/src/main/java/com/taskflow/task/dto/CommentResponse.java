package com.taskflow.task.dto;

import java.time.Instant;

public record CommentResponse(Long id, Long taskId, TaskUserResponse author, String body, Instant createdAt) {
}
