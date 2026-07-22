package com.taskflow.auth;

import com.taskflow.common.exception.ForbiddenException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class CurrentUser {
    public UserPrincipal principal() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserPrincipal userPrincipal) {
            return userPrincipal;
        }
        throw new ForbiddenException("Authentication is required");
    }

    public Long id() {
        return principal().id();
    }

    public Long organizationId() {
        return principal().organizationId();
    }
}
