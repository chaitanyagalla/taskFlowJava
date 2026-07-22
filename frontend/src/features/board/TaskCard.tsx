import { Box, Card, CardContent, IconButton, Typography } from "@mui/material";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { PriorityChip } from "../../components/PriorityChip";
import { UserAvatar } from "../../components/UserAvatar";
import type { Priority, TaskResponse } from "../../core/models/api";
import { formatDate, isOverdue } from "../../core/utils/date";

const borders: Record<Priority, string> = {
  CRITICAL: "#DC2626",
  HIGH: "#EA580C",
  MEDIUM: "#D97706",
  LOW: "#64748B",
};

export function TaskCard({
  task,
  onClick,
}: {
  task: TaskResponse;
  onClick: () => void;
}) {
  const sortable = useSortable({
    id: `task-${task.id}`,
    data: { type: "task", task },
  });
  return (
    <Card
      ref={sortable.setNodeRef}
      style={{
        transform: CSS.Transform.toString(sortable.transform),
        transition: sortable.transition,
        opacity: sortable.isDragging ? 0.35 : 1,
      }}
      sx={{
        borderLeft: `4px solid ${borders[task.priority]}`,
        cursor: "pointer",
        transition: "box-shadow 120ms",
        "&:hover": { boxShadow: "var(--shadow-raised)" },
      }}
      onClick={onClick}
    >
      <CardContent sx={{ p: "12px !important" }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
          gap={1}
        >
          <Typography fontWeight={600} lineHeight="20px">
            {task.title}
          </Typography>
          <IconButton
            className="focus-ring"
            aria-label={`Drag ${task.title}`}
            size="small"
            {...sortable.attributes}
            {...sortable.listeners}
            onClick={(event) => event.stopPropagation()}
            sx={{
              mt: -0.75,
              mr: -0.75,
              cursor: "grab",
              color: "text.secondary",
              fontSize: 17,
            }}
          >
            ⋮⋮
          </IconButton>
        </Box>
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          gap={1}
          mt={1.5}
        >
          <PriorityChip priority={task.priority} />
          {task.assignee && (
            <UserAvatar name={task.assignee.fullName} size="sm" />
          )}
        </Box>
        {task.dueDate && (
          <Typography
            fontSize={12}
            color={isOverdue(task.dueDate) ? "error.main" : "text.secondary"}
            mt={1.25}
          >
            {isOverdue(task.dueDate) ? "⚠ " : ""}
            {formatDate(task.dueDate)}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
