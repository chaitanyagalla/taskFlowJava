import { Box, Button, Chip, Paper, TextField, Typography } from "@mui/material";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useState } from "react";
import type { BoardColumnResponse, TaskResponse } from "../../core/models/api";
import { TaskCard } from "./TaskCard";

function accent(name: string) {
  const value = name.toLowerCase();
  if (value.includes("done")) return "#16A34A";
  if (value.includes("progress")) return "#4F46E5";
  if (value.includes("to do")) return "#94A3B8";
  return "#06B6D4";
}

export function StatusColumn({
  column,
  fullWidth = false,
  pending = false,
  onTaskClick,
  onQuickCreate,
}: {
  column: BoardColumnResponse;
  fullWidth?: boolean;
  pending?: boolean;
  onTaskClick: (task: TaskResponse) => void;
  onQuickCreate: (columnId: number, title: string) => void;
}) {
  const drop = useDroppable({
    id: `column-${column.id}`,
    data: { type: "column", columnId: column.id },
  });
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const submit = () => {
    if (!title.trim()) return;
    onQuickCreate(column.id, title.trim());
    setTitle("");
    setCreating(false);
  };
  return (
    <Paper
      ref={drop.setNodeRef}
      elevation={0}
      sx={{
        width: fullWidth ? "100%" : 300,
        minWidth: fullWidth ? 0 : 300,
        bgcolor: "#F8FAFC",
        border: "1px solid",
        borderColor: drop.isOver ? "primary.main" : "divider",
        borderTop: `4px solid ${accent(column.name)}`,
        p: 1.5,
      }}
    >
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        mb={1.5}
      >
        <Typography variant="h3">{column.name}</Typography>
        <Chip size="small" label={column.tasks.length} sx={{ height: 24 }} />
      </Box>
      <SortableContext
        items={column.tasks.map((task) => `task-${task.id}`)}
        strategy={verticalListSortingStrategy}
      >
        <Box display="flex" flexDirection="column" gap={1} minHeight={48}>
          {column.tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={() => onTaskClick(task)}
            />
          ))}
          {drop.isOver && (
            <Box
              height={44}
              border="2px dashed"
              borderColor="primary.main"
              borderRadius="10px"
            />
          )}
        </Box>
      </SortableContext>
      {creating ? (
        <TextField
          autoFocus
          fullWidth
          placeholder="Task title"
          value={title}
          disabled={pending}
          onChange={(event) => setTitle(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              submit();
            }
            if (event.key === "Escape") {
              setCreating(false);
              setTitle("");
            }
          }}
          onBlur={() => !title && setCreating(false)}
          sx={{ mt: 1 }}
        />
      ) : (
        <Button
          fullWidth
          color="inherit"
          onClick={() => setCreating(true)}
          sx={{ mt: 1, justifyContent: "flex-start", color: "text.secondary" }}
        >
          + Add task
        </Button>
      )}
    </Paper>
  );
}
