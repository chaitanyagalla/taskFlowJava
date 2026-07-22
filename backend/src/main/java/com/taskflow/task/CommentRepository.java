package com.taskflow.task;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findAllByTaskIdAndTaskOrganizationIdOrderByCreatedAtAsc(Long taskId, Long organizationId);
    Optional<Comment> findByIdAndTaskOrganizationId(Long id, Long organizationId);
}
