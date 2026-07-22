# TaskFlow - UI Registry

> Single source of truth for every page, layout, and reusable component. Before creating any component, check here. After creating one, register it here.

## Layouts

| Component | Export | Path | Status | Notes |
|---|---|---|---|---|
| AuthLayout | `AuthLayout` | `layouts/AuthLayout.tsx` | Done | Centered card plus branded desktop panel |
| MainLayout | `MainLayout` | `layouts/MainLayout.tsx` | Done | App bar + responsive/collapsible drawer + `<Outlet />` |

## Pages (routed, lazy-loaded)

| Page | Route | Path | Guard | Status |
|---|---|---|---|---|
| Login | `/login` | `features/auth/LoginPage.tsx` | guest | Done |
| Register | `/register` | `features/auth/RegisterPage.tsx` | guest | Done |
| Dashboard | `/dashboard` | `features/dashboard/DashboardPage.tsx` | auth | Done |
| Projects List | `/projects` | `features/projects/ProjectsPage.tsx` | auth | Done |
| Project Detail (Board) | `/projects/:id/board` | `features/board/BoardPage.tsx` | auth | Done |
| Task List View | `/projects/:id/tasks` | `features/tasks/TaskListPage.tsx` | auth | Done |
| Analytics | `/projects/:id/analytics` | `features/analytics/AnalyticsPage/` | auth | Not built - Phase 7 |
| Admin - Users | `/admin/users` | `features/admin/UsersPage/` | auth + role ADMIN | Not built - Phase 7 |
| Not Found | `*` | `components/NotFoundPage.tsx` | - | Done |

## Shared / Presentational Components

| Component | Export | Props | Events | Status | Notes |
|---|---|---|---|---|---|
| TaskCard | `TaskCard` | `task: TaskResponse` | `onClick` | Done | Draggable task summary with dedicated handle |
| PriorityChip | `PriorityChip` | `priority: Priority` | - | Done | Colored per `ui-tokens.md` |
| UserAvatar | `UserAvatar` | `name: string; size?: 'sm' \| 'md'` | - | Done | Initials with deterministic color |
| StatusColumn | `StatusColumn` | `column; fullWidth?` | `onTaskClick`, `onQuickCreate` | Done | Sortable droppable column and inline create |
| EmptyState | `EmptyState` | `title; subtitle; ctaLabel?` | `onCtaClick` | Done | Used on projects/board/list |
| ConfirmDialog | `ConfirmDialog` | `open; title; message; confirmLabel` | `onConfirm`, `onClose` | Done | Destructive action confirmations |
| PageHeader | `PageHeader` | `title; subtitle?; actions?` | - | Done | Primary page heading and action area |
| FilterBar | `FilterBar` | `columns; users; value` | `onChange` | Done | Column/priority/assignee/search filters |

## Dialogs

| Dialog | Path | Status | Notes |
|---|---|---|---|
| TaskDialog (create/edit) | `features/board/TaskDialog.tsx` | Done | Details, move, delete, subtasks, comments |
| ProjectDialog (create/edit) | `features/projects/ProjectDialog.tsx` | Done | Name + description |
| InviteUserDialog | `features/admin/InviteUserDialog/` | Not built - Phase 7 | Email + role select |

## Core (non-visual)

| Item | Path | Status |
|---|---|---|
| AuthProvider / useAuth | `core/auth/` | Done |
| TokenService | `core/auth/tokenService.ts` | Done |
| RequireAuth / GuestRoute / RequireRole | `core/auth/routes.tsx` | Done |
| API client + typed endpoint helpers | `core/api/` | Done |
| QueryClient setup | `app/queryClient.ts` | Done |
| WebSocketProvider / useBoardSocket | `core/websocket/` | Not built - Phase 6 |
| API models (mirror backend DTOs) | `core/models/` | Done |

Legend: Not built / In progress / Done

## Rules
1. New visual pattern used twice -> extract to shared component and register it.
2. Shared components are presentational by default: props/events only, no API calls.
3. Names and file paths follow `code-standards.md`.
