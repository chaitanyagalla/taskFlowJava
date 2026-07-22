package com.taskflow.user;

import com.taskflow.user.dto.UserResponse;
import java.util.List;

public interface UserService {
    UserResponse getCurrentUser();
    List<UserResponse> listOrganizationUsers();
}
