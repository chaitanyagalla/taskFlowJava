package com.taskflow.task;

import com.taskflow.common.dto.ApiResponse;
import com.taskflow.common.dto.PageResponse;
import com.taskflow.task.dto.CreateTaskRequest;
import com.taskflow.task.dto.MoveTaskRequest;
import com.taskflow.task.dto.TaskResponse;
import com.taskflow.task.dto.UpdateTaskRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TaskController {
    private final TaskService taskService;

    @PostMapping("/projects/{projectId}/tasks")
    public ResponseEntity<ApiResponse<TaskResponse>> create(@PathVariable Long projectId,
                                                            @Valid @RequestBody CreateTaskRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(taskService.createTask(projectId, request)));
    }

    @GetMapping("/projects/{projectId}/tasks")
    public ApiResponse<PageResponse<TaskResponse>> list(
            @PathVariable Long projectId,
            @RequestParam(required = false) Long columnId,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) Long assigneeId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dueBefore,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "updatedAt,desc") String sort) {
        return ApiResponse.success(taskService.listTasks(projectId, columnId, priority, assigneeId,
                dueBefore, search, page, size, sort));
    }

    @GetMapping("/tasks/{taskId}")
    public ApiResponse<TaskResponse> get(@PathVariable Long taskId) {
        return ApiResponse.success(taskService.getTask(taskId));
    }

    @PutMapping("/tasks/{taskId}")
    public ApiResponse<TaskResponse> update(@PathVariable Long taskId,
                                            @Valid @RequestBody UpdateTaskRequest request) {
        return ApiResponse.success(taskService.updateTask(taskId, request));
    }

    @PatchMapping("/tasks/{taskId}/move")
    public ApiResponse<TaskResponse> move(@PathVariable Long taskId,
                                          @Valid @RequestBody MoveTaskRequest request) {
        return ApiResponse.success(taskService.moveTask(taskId, request));
    }

    @DeleteMapping("/tasks/{taskId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long taskId) {
        taskService.deleteTask(taskId);
    }
}
