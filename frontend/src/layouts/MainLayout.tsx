import {
  AppBar,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Logo } from "../components/Logo";
import { UserAvatar } from "../components/UserAvatar";
import { useAuth } from "../core/auth/AuthProvider";

const EXPANDED = 240;
const COLLAPSED = 72;
const navItems = [
  { label: "Dashboard", path: "/dashboard", symbol: "⌂" },
  { label: "Projects", path: "/projects", symbol: "▦" },
];

export default function MainLayout() {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("taskflow.drawerCollapsed") === "true",
  );
  const { user, logout } = useAuth();
  const location = useLocation();
  const width = collapsed ? COLLAPSED : EXPANDED;
  const toggleCollapsed = () =>
    setCollapsed((value) => {
      localStorage.setItem("taskflow.drawerCollapsed", String(!value));
      return !value;
    });

  const drawer = (
    <Box height="100%" display="flex" flexDirection="column">
      <Toolbar sx={{ px: collapsed ? "19px !important" : "20px !important" }}>
        <Logo compact={collapsed} />
      </Toolbar>
      <Divider />
      <List sx={{ px: 1, pt: 2 }}>
        {navItems.map((item) => (
          <Tooltip
            key={item.path}
            title={collapsed ? item.label : ""}
            placement="right"
          >
            <ListItemButton
              component={Link}
              to={item.path}
              selected={location.pathname.startsWith(item.path)}
              onClick={() => setMobileOpen(false)}
              sx={{
                mb: 0.5,
                minHeight: 44,
                justifyContent: collapsed ? "center" : "flex-start",
                borderRadius: "10px",
              }}
            >
              <Box
                component="span"
                width={32}
                textAlign="center"
                fontSize={20}
                aria-hidden
              >
                {item.symbol}
              </Box>
              {!collapsed && (
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{ fontWeight: 500 }}
                />
              )}
            </ListItemButton>
          </Tooltip>
        ))}
      </List>
      <Box flex={1} />
      <Divider />
      {!mobile && (
        <Button
          onClick={toggleCollapsed}
          color="inherit"
          sx={{
            m: 1,
            justifyContent: collapsed ? "center" : "flex-start",
            color: "text.secondary",
          }}
        >
          {collapsed ? "›" : "‹  Collapse"}
        </Button>
      )}
    </Box>
  );

  return (
    <Box display="flex" minHeight="100vh">
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{
          borderBottom: "1px solid",
          borderColor: "divider",
          zIndex: theme.zIndex.drawer + 1,
          ml: mobile ? 0 : `${width}px`,
          width: mobile ? "100%" : `calc(100% - ${width}px)`,
          transition: "width 200ms, margin 200ms",
        }}
      >
        <Toolbar>
          <IconButton
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
            sx={{ display: { md: "none" }, mr: 1 }}
          >
            ☰
          </IconButton>
          <Typography flex={1} fontWeight={600}>
            Workspace
          </Typography>
          {user && (
            <Box display="flex" alignItems="center" gap={1.5}>
              <Chip
                size="small"
                label={user.role[0] + user.role.slice(1).toLowerCase()}
              />
              <Box display={{ xs: "none", sm: "block" }} textAlign="right">
                <Typography fontSize={13} fontWeight={600}>
                  {user.fullName}
                </Typography>
                <Typography fontSize={11} color="text.secondary">
                  {user.email}
                </Typography>
              </Box>
              <UserAvatar name={user.fullName} size="sm" />
              <Button onClick={logout} color="inherit" size="small">
                Sign out
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: EXPANDED },
        }}
      >
        {drawer}
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width,
            transition: "width 200ms",
            overflowX: "hidden",
          },
        }}
      >
        {drawer}
      </Drawer>
      <Box component="main" flex={1} minWidth={0} pt="64px">
        <Outlet />
      </Box>
    </Box>
  );
}
