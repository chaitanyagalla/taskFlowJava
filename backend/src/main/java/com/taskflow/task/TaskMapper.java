package com.taskflow.task;

import com.taskflow.task.dto.TaskResponse;
import com.taskflow.task.dto.TaskUserResponse;
import com.taskflow.user.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface TaskMapper {
    @Mapping(target = "projectId", source = "project.id")
    @Mapping(target = "columnId", source = "boardColumn.id")
    @Mapping(target = "columnName", source = "boardColumn.name")
    @Mapping(target = "createdById", source = "createdBy.id")
    TaskResponse toResponse(Task task);

    default TaskUserResponse map(User user) {
        return user == null ? null : new TaskUserResponse(user.getId(), user.getFullName(), user.getEmail());
    }
}
