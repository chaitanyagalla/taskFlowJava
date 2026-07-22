package com.taskflow.board;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BoardColumnRepository extends JpaRepository<BoardColumn, Long> {
    Optional<BoardColumn> findByIdAndBoardProjectOrganizationId(Long id, Long organizationId);
    Optional<BoardColumn> findByIdAndBoardProjectIdAndBoardProjectOrganizationId(
            Long id, Long projectId, Long organizationId);
}
