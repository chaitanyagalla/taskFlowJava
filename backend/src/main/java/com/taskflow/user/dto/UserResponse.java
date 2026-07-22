package com.taskflow.user.dto;

import com.taskflow.user.Role;

public record UserResponse(Long id, Long organizationId, String email, String fullName, Role role) {
}
