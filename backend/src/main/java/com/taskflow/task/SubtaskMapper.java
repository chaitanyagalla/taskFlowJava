package com.taskflow.task;

import com.taskflow.task.dto.SubtaskResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface SubtaskMapper {
    @Mapping(target = "taskId", source = "task.id")
    SubtaskResponse toResponse(Subtask subtask);
}
