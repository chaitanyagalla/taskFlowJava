package com.taskflow.task;

import com.taskflow.common.dto.PageResponse;
import com.taskflow.task.dto.CreateTaskRequest;
import com.taskflow.task.dto.MoveTaskRequest;
import com.taskflow.task.dto.TaskResponse;
import com.taskflow.task.dto.UpdateTaskRequest;

import java.time.LocalDate;

public interface TaskService {
    TaskResponse createTask(Long projectId, CreateTaskRequest request);
    PageResponse<TaskResponse> listTasks(Long projectId, Long columnId, Priority priority,
                                         Long assigneeId, LocalDate dueBefore, String search,
                                         int page, int size, String sort);
    TaskResponse getTask(Long taskId);
    TaskResponse updateTask(Long taskId, UpdateTaskRequest request);
    TaskResponse moveTask(Long taskId, MoveTaskRequest request);
    void deleteTask(Long taskId);
}
