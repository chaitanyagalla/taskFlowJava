package com.taskflow.project;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    Optional<Project> findByIdAndOrganizationId(Long id, Long organizationId);
    List<Project> findAllByOrganizationIdOrderByUpdatedAtDesc(Long organizationId);
}
