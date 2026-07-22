import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: { main: "#4F46E5", dark: "#4338CA", light: "#E0E7FF" },
    secondary: { main: "#06B6D4" },
    error: { main: "#DC2626" },
    success: { main: "#16A34A" },
    warning: { main: "#D97706" },
    background: { default: "#F1F5F9", paper: "#FFFFFF" },
    text: { primary: "#0F172A", secondary: "#64748B" },
    divider: "#E2E8F0",
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: "Inter, system-ui, sans-serif",
    h1: { fontSize: 28, lineHeight: "36px", fontWeight: 700 },
    h2: { fontSize: 22, lineHeight: "30px", fontWeight: 600 },
    h3: { fontSize: 18, lineHeight: "26px", fontWeight: 600 },
    body1: { fontSize: 14, lineHeight: "22px" },
    button: {
      fontSize: 14,
      lineHeight: "20px",
      fontWeight: 500,
      textTransform: "none",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, textTransform: "none", boxShadow: "none" },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid #E2E8F0",
          boxShadow: "0 1px 3px rgba(15,23,42,.08)",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          boxShadow: "0 12px 32px rgba(15,23,42,.22)",
        },
      },
    },
    MuiTextField: { defaultProps: { variant: "outlined", size: "small" } },
  },
});
