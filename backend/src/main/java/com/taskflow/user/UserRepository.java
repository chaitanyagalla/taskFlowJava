package com.taskflow.user;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    Optional<User> findByIdAndOrganizationId(Long id, Long organizationId);
    List<User> findAllByOrganizationIdOrderByFullNameAsc(Long organizationId);
}
