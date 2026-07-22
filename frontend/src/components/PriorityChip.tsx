import { Chip } from "@mui/material";
import type { Priority } from "../core/models/api";

const colors: Record<Priority, string> = {
  CRITICAL: "#DC2626",
  HIGH: "#EA580C",
  MEDIUM: "#D97706",
  LOW: "#64748B",
};
export function PriorityChip({ priority }: { priority: Priority }) {
  const color = colors[priority];
  return (
    <Chip
      size="small"
      label={priority[0] + priority.slice(1).toLowerCase()}
      sx={{
        height: 24,
        borderRadius: "6px",
        color,
        bgcolor: `${color}1F`,
        fontSize: 12,
        fontWeight: 600,
      }}
    />
  );
}
