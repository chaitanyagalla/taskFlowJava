package com.taskflow.task;

import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import jakarta.persistence.criteria.Predicate;

public final class TaskSpecifications {
    private TaskSpecifications() {
    }

    public static Specification<Task> filtered(Long organizationId, Long projectId, Long columnId,
                                                Priority priority, Long assigneeId, LocalDate dueBefore,
                                                String search) {
        return (root, query, builder) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(builder.equal(root.get("organization").get("id"), organizationId));
            predicates.add(builder.equal(root.get("project").get("id"), projectId));
            if (columnId != null) {
                predicates.add(builder.equal(root.get("boardColumn").get("id"), columnId));
            }
            if (priority != null) {
                predicates.add(builder.equal(root.get("priority"), priority));
            }
            if (assigneeId != null) {
                predicates.add(builder.equal(root.get("assignee").get("id"), assigneeId));
            }
            if (dueBefore != null) {
                predicates.add(builder.lessThanOrEqualTo(root.get("dueDate"), dueBefore));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(builder.or(
                        builder.like(builder.lower(root.get("title")), pattern),
                        builder.like(builder.lower(root.get("description")), pattern)));
            }
            return builder.and(predicates.toArray(Predicate[]::new));
        };
    }
}
