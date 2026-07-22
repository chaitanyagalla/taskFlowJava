package com.taskflow.task;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long>, JpaSpecificationExecutor<Task> {
    Optional<Task> findByIdAndOrganizationId(Long id, Long organizationId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select t from Task t where t.boardColumn.id = :columnId and t.organization.id = :organizationId order by t.position asc, t.id asc")
    List<Task> findColumnTasksForUpdate(@Param("columnId") Long columnId,
                                        @Param("organizationId") Long organizationId);

    List<Task> findAllByProjectIdAndOrganizationIdOrderByBoardColumnPositionAscPositionAsc(
            Long projectId, Long organizationId);
}
