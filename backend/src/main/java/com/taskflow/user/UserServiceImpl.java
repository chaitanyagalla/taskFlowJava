package com.taskflow.user;

import com.taskflow.auth.CurrentUser;
import com.taskflow.common.exception.ResourceNotFoundException;
import com.taskflow.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserServiceImpl implements UserService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final CurrentUser currentUser;

    @Override
    public UserResponse getCurrentUser() {
        User user = userRepository.findByIdAndOrganizationId(currentUser.id(), currentUser.organizationId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return userMapper.toResponse(user);
    }

    @Override
    public List<UserResponse> listOrganizationUsers() {
        return userRepository.findAllByOrganizationIdOrderByFullNameAsc(currentUser.organizationId()).stream()
                .map(userMapper::toResponse)
                .toList();
    }
}
