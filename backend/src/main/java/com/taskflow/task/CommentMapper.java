package com.taskflow.task;

import com.taskflow.task.dto.CommentResponse;
import com.taskflow.task.dto.TaskUserResponse;
import com.taskflow.user.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface CommentMapper {
    @Mapping(target = "taskId", source = "task.id")
    CommentResponse toResponse(Comment comment);

    default TaskUserResponse map(User user) {
        return new TaskUserResponse(user.getId(), user.getFullName(), user.getEmail());
    }
}
