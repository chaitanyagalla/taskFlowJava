import { Box, Typography } from "@mui/material";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Box display="flex" alignItems="center" gap={1.25} aria-label="TaskFlow">
      <Box
        width={34}
        height={34}
        borderRadius="10px"
        bgcolor="primary.main"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <rect
            x="2"
            y="5"
            width="4"
            height="11"
            rx="1.5"
            fill="white"
            opacity=".8"
          />
          <rect x="8" y="2" width="4" height="14" rx="1.5" fill="white" />
          <rect
            x="14"
            y="7"
            width="4"
            height="9"
            rx="1.5"
            fill="white"
            opacity=".8"
          />
        </svg>
      </Box>
      {!compact && (
        <Typography fontSize={20} color="text.primary">
          <span style={{ fontWeight: 400 }}>Task</span>
          <strong>Flow</strong>
        </Typography>
      )}
    </Box>
  );
}
