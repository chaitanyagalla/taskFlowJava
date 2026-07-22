package com.taskflow.task;

import com.taskflow.common.dto.ApiResponse;
import com.taskflow.task.dto.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TaskDetailController {
    private final TaskDetailService taskDetailService;

    @GetMapping("/tasks/{taskId}/subtasks")
    public ApiResponse<List<SubtaskResponse>> listSubtasks(@PathVariable Long taskId) {
        return ApiResponse.success(taskDetailService.listSubtasks(taskId));
    }

    @PostMapping("/tasks/{taskId}/subtasks")
    public ResponseEntity<ApiResponse<SubtaskResponse>> createSubtask(
            @PathVariable Long taskId, @Valid @RequestBody CreateSubtaskRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(taskDetailService.createSubtask(taskId, request)));
    }

    @PutMapping("/subtasks/{subtaskId}")
    public ApiResponse<SubtaskResponse> updateSubtask(
            @PathVariable Long subtaskId, @Valid @RequestBody UpdateSubtaskRequest request) {
        return ApiResponse.success(taskDetailService.updateSubtask(subtaskId, request));
    }

    @DeleteMapping("/subtasks/{subtaskId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSubtask(@PathVariable Long subtaskId) {
        taskDetailService.deleteSubtask(subtaskId);
    }

    @GetMapping("/tasks/{taskId}/comments")
    public ApiResponse<List<CommentResponse>> listComments(@PathVariable Long taskId) {
        return ApiResponse.success(taskDetailService.listComments(taskId));
    }

    @PostMapping("/tasks/{taskId}/comments")
    public ResponseEntity<ApiResponse<CommentResponse>> createComment(
            @PathVariable Long taskId, @Valid @RequestBody CreateCommentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(taskDetailService.createComment(taskId, request)));
    }

    @DeleteMapping("/comments/{commentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteComment(@PathVariable Long commentId) {
        taskDetailService.deleteComment(commentId);
    }
}
