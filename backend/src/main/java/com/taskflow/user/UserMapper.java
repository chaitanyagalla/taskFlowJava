package com.taskflow.user;

import com.taskflow.user.dto.UserResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface UserMapper {
    @Mapping(target = "organizationId", source = "organization.id")
    UserResponse toResponse(User user);
}
