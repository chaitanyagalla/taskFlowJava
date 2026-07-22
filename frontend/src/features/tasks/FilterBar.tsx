import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import type {
  BoardColumnResponse,
  TaskFilters,
  UserResponse,
} from "../../core/models/api";

export function FilterBar({
  columns,
  users,
  value,
  onChange,
}: {
  columns: BoardColumnResponse[];
  users: UserResponse[];
  value: TaskFilters;
  onChange: (filters: TaskFilters) => void;
}) {
  const patch = (next: Partial<TaskFilters>) => onChange({ ...value, ...next });
  return (
    <Box
      className="content-card"
      p={2}
      mb={2}
      display="grid"
      gridTemplateColumns={{ xs: "1fr", sm: "2fr 1fr", lg: "2fr 1fr 1fr 1fr" }}
      gap={1.5}
    >
      <TextField
        label="Search tasks"
        placeholder="Title or description"
        value={value.search}
        onChange={(event) => patch({ search: event.target.value })}
      />
      <FormControl size="small">
        <InputLabel>Column</InputLabel>
        <Select
          label="Column"
          value={value.columnId}
          onChange={(event) =>
            patch({
              columnId:
                String(event.target.value) === "" ? "" : Number(event.target.value),
            })
          }
        >
          <MenuItem value="">All columns</MenuItem>
          {columns.map((column) => (
            <MenuItem key={column.id} value={column.id}>
              {column.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl size="small">
        <InputLabel>Priority</InputLabel>
        <Select
          label="Priority"
          value={value.priority}
          onChange={(event) =>
            patch({ priority: event.target.value as TaskFilters["priority"] })
          }
        >
          <MenuItem value="">All priorities</MenuItem>
          {["CRITICAL", "HIGH", "MEDIUM", "LOW"].map((priority) => (
            <MenuItem key={priority} value={priority}>
              {priority[0] + priority.slice(1).toLowerCase()}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <FormControl size="small">
        <InputLabel>Assignee</InputLabel>
        <Select
          label="Assignee"
          value={value.assigneeId}
          onChange={(event) =>
            patch({
              assigneeId:
                String(event.target.value) === "" ? "" : Number(event.target.value),
            })
          }
        >
          <MenuItem value="">All assignees</MenuItem>
          {users.map((user) => (
            <MenuItem key={user.id} value={user.id}>
              {user.fullName}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}
