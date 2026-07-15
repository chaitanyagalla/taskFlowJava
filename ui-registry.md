# TaskFlow - UI Registry

> Single source of truth for every page, layout, and reusable component. Before creating any component, check here. After creating one, register it here.

## Layouts

| Component | Export | Path | Status | Notes |
|---|---|---|---|---|
| AuthLayout | `AuthLayout` | `layouts/AuthLayout/` | Not built | Centered card on branded background, logo top |
| MainLayout | `MainLayout` | `layouts/MainLayout/` | Not built | App bar + collapsible drawer + `<Outlet />` |

## Pages (routed, lazy-loaded)

| Page | Route | Path | Guard | Status |
|---|---|---|---|---|
| Login | `/login` | `features/auth/LoginPage/` | guest | Not built |
| Register | `/register` | `features/auth/RegisterPage/` | guest | Not built |
| Dashboard | `/dashboard` | `features/dashboard/DashboardPage/` | auth | Not built |
| Projects List | `/projects` | `features/projects/ProjectsPage/` | auth | Not built |
| Project Detail (Board) | `/projects/:id/board` | `features/board/BoardPage/` | auth | Not built |
| Task List View | `/projects/:id/tasks` | `features/tasks/TaskListPage/` | auth | Not built |
| Analytics | `/projects/:id/analytics` | `features/analytics/AnalyticsPage/` | auth | Not built - Phase 7 |
| Admin - Users | `/admin/users` | `features/admin/UsersPage/` | auth + role ADMIN | Not built - Phase 7 |
| Not Found | `*` | `components/NotFound/` | - | Not built |

## Shared / Presentational Components

| Component | Export | Props | Events | Status | Notes |
|---|---|---|---|---|---|
| TaskCard | `TaskCard` | `task: TaskResponse` | `onClick` | Not built | Draggable kanban card: title, priority chip, assignee avatar, due date |
| PriorityChip | `PriorityChip` | `priority: Priority` | - | Not built | Colored per `ui-tokens.md` |
| UserAvatar | `UserAvatar` | `name: string; size?: 'sm' \| 'md'` | - | Not built | Initials circle, deterministic bg color from name hash |
| StatusColumn | `StatusColumn` | `column: ColumnResponse; tasks: TaskResponse[]` | `onTaskDrop` | Not built | dnd-kit sortable column wrapper |
| EmptyState | `EmptyState` | `icon; title; subtitle; ctaLabel?` | `onCtaClick` | Not built | Used on empty projects/board/list |
| ConfirmDialog | `ConfirmDialog` | `open; title; message; confirmLabel` | `onConfirm`, `onClose` | Not built | Destructive action confirmations |
| PageHeader | `PageHeader` | `title; subtitle?; actions?` | - | Not built | Primary page heading and action area |
| FilterBar | `FilterBar` | `users: UserResponse[]; value: TaskFilters` | `onChange` | Not built | Status/priority/assignee/search, debounced 300ms |

## Dialogs

| Dialog | Path | Status | Notes |
|---|---|---|---|
| TaskDialog (create/edit) | `features/board/TaskDialog/` | Not built | React Hook Form, subtask checklist, comments tab (Phase 6) |
| ProjectDialog (create/edit) | `features/projects/ProjectDialog/` | Not built | Name + description |
| InviteUserDialog | `features/admin/InviteUserDialog/` | Not built - Phase 7 | Email + role select |

## Core (non-visual)

| Item | Path | Status |
|---|---|---|
| AuthProvider / useAuth | `core/auth/` | Not built |
| TokenService | `core/auth/tokenService.ts` | Not built |
| RequireAuth / GuestRoute / RequireRole | `core/auth/routes/` | Not built |
| API client + typed endpoint helpers | `core/api/` | Not built |
| QueryClient setup | `app/queryClient.ts` | Not built |
| WebSocketProvider / useBoardSocket | `core/websocket/` | Not built - Phase 6 |
| API models (mirror backend DTOs) | `core/models/` | Not built |

Legend: Not built / In progress / Done

## Rules
1. New visual pattern used twice -> extract to shared component and register it.
2. Shared components are presentational by default: props/events only, no API calls.
3. Names and file paths follow `code-standards.md`.
