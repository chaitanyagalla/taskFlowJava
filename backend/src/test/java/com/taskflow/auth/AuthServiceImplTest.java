package com.taskflow.auth;

import com.taskflow.auth.dto.AuthResponse;
import com.taskflow.auth.dto.LoginRequest;
import com.taskflow.auth.dto.RegisterRequest;
import com.taskflow.common.exception.BadRequestException;
import com.taskflow.common.exception.DuplicateResourceException;
import com.taskflow.organization.OrganizationRepository;
import com.taskflow.user.*;
import com.taskflow.user.dto.UserResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {
    @Mock OrganizationRepository organizationRepository;
    @Mock UserRepository userRepository;
    @Mock PasswordEncoder passwordEncoder;
    @Mock JwtService jwtService;
    @Mock UserMapper userMapper;
    @InjectMocks AuthServiceImpl authService;

    @Test
    void register_withValidInput_createsAdminAndReturnsToken() {
        RegisterRequest request = new RegisterRequest("Acme Team", "Ada Lovelace", "ADA@example.com", "password123");
        when(userRepository.existsByEmailIgnoreCase("ada@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("hash");
        when(organizationRepository.save(any())).thenAnswer(invocation -> {
            var organization = invocation.getArgument(0, com.taskflow.organization.Organization.class);
            organization.setId(10L);
            return organization;
        });
        when(userRepository.save(any())).thenAnswer(invocation -> {
            User user = invocation.getArgument(0, User.class);
            user.setId(20L);
            return user;
        });
        UserResponse userResponse = new UserResponse(20L, 10L, "ada@example.com", "Ada Lovelace", Role.ADMIN);
        when(userMapper.toResponse(any())).thenReturn(userResponse);
        when(jwtService.generateToken(any())).thenReturn("jwt");
        when(jwtService.getExpirationSeconds()).thenReturn(86400L);

        AuthResponse response = authService.register(request);

        assertThat(response.accessToken()).isEqualTo("jwt");
        assertThat(response.user().role()).isEqualTo(Role.ADMIN);
        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        assertThat(userCaptor.getValue().getEmail()).isEqualTo("ada@example.com");
        assertThat(userCaptor.getValue().getPasswordHash()).isEqualTo("hash");
    }

    @Test
    void register_withExistingEmail_rejectsDuplicate() {
        RegisterRequest request = new RegisterRequest("Acme", "Ada", "ada@example.com", "password123");
        when(userRepository.existsByEmailIgnoreCase("ada@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(request)).isInstanceOf(DuplicateResourceException.class);
        verifyNoInteractions(organizationRepository);
    }

    @Test
    void login_withBadPassword_returnsGenericError() {
        User user = new User();
        user.setPasswordHash("hash");
        when(userRepository.findByEmailIgnoreCase("ada@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-password", "hash")).thenReturn(false);

        assertThatThrownBy(() -> authService.login(new LoginRequest("ada@example.com", "wrong-password")))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Invalid email or password");
    }
}
