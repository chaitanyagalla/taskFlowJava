package com.taskflow.task;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SubtaskRepository extends JpaRepository<Subtask, Long> {
    List<Subtask> findAllByTaskIdAndTaskOrganizationIdOrderByIdAsc(Long taskId, Long organizationId);
    Optional<Subtask> findByIdAndTaskOrganizationId(Long id, Long organizationId);
}
