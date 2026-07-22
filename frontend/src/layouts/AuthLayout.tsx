import { Box, Paper, Typography } from "@mui/material";
import { Outlet } from "react-router-dom";
import { Logo } from "../components/Logo";

export default function AuthLayout() {
  return (
    <Box
      minHeight="100vh"
      display="grid"
      gridTemplateColumns={{ xs: "1fr", md: "minmax(360px, 42%) 1fr" }}
    >
      <Box
        display={{ xs: "none", md: "flex" }}
        flexDirection="column"
        justifyContent="space-between"
        p={6}
        color="white"
        sx={{
          background:
            "linear-gradient(145deg, #312E81 0%, #4F46E5 55%, #06B6D4 135%)",
        }}
      >
        <Box sx={{ "& *": { color: "white !important" } }}>
          <Logo />
        </Box>
        <Box maxWidth={480}>
          <Typography fontSize={40} lineHeight={1.15} fontWeight={700}>
            Move work forward without losing the thread.
          </Typography>
          <Typography mt={2} fontSize={16} sx={{ opacity: 0.82 }}>
            Projects, priorities, and people—clear in one focused workspace.
          </Typography>
        </Box>
        <Typography fontSize={12} sx={{ opacity: 0.7 }}>
          A production-style project workspace
        </Typography>
      </Box>
      <Box
        display="grid"
        sx={{ placeItems: "center" }}
        p={{ xs: 2, sm: 4 }}
        position="relative"
      >
        <Box
          display={{ xs: "block", md: "none" }}
          position="absolute"
          top={24}
          left={24}
        >
          <Logo />
        </Box>
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 440,
            p: { xs: 3, sm: 4 },
            border: "1px solid",
            borderColor: "divider",
            borderRadius: "16px",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <Outlet />
        </Paper>
      </Box>
    </Box>
  );
}
