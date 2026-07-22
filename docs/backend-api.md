# TaskFlow MVP Backend API

> Frontend handoff contract. All non-delete responses use `ApiResponse<T>`: `{ "success": true, "data": ... , "timestamp": "..." }`. Errors use `{ "success": false, "message": "...", "errorCode": "...", "timestamp": "..." }` and validation errors also include `errors`.

## Authentication

- `POST /api/auth/register` - body `{ organizationName, fullName, email, password }`; creates an organization and its first `ADMIN`, then returns `{ accessToken, tokenType, expiresIn, user }`.
- `POST /api/auth/login` - body `{ email, password }`; returns the same auth payload.
- Send protected requests with `Authorization: Bearer <accessToken>`.
- `GET /api/users/me` - current user.
- `GET /api/users` - users in the current organization for assignee controls.

## Projects and boards

- `GET /api/projects` - tenant's projects.
- `POST /api/projects` - `ADMIN`/`MANAGER`; body `{ name, description }`. Automatically creates `To Do`, `In Progress`, and `Done` columns.
- `GET /api/projects/{projectId}` - one project.
- `PUT /api/projects/{projectId}` - `ADMIN`/`MANAGER`; body `{ name, description }`.
- `DELETE /api/projects/{projectId}` - `ADMIN`/`MANAGER`; returns 204.
- `GET /api/projects/{projectId}/board` - board, ordered columns, and ordered tasks for Kanban rendering.

## Tasks

- `POST /api/projects/{projectId}/tasks` - body `{ title, description?, priority?, dueDate?, assigneeId?, columnId? }`. Priority defaults to `MEDIUM`; column defaults to `To Do`.
- `GET /api/projects/{projectId}/tasks` - paginated task list.
- Filters: `columnId`, `priority`, `assigneeId`, `dueBefore` (`YYYY-MM-DD`), `search`.
- Pagination: `page` (default 0), `size` (default 20, max 100), `sort` (default `updatedAt,desc`).
- Sort fields: `title`, `priority`, `dueDate`, `position`, `createdAt`, `updatedAt`.
- `GET /api/tasks/{taskId}` - task detail.
- `PUT /api/tasks/{taskId}` - body `{ title, description?, priority?, dueDate?, assigneeId? }`; null assignee clears assignment.
- `PATCH /api/tasks/{taskId}/move` - body `{ columnId, position }`; transactionally reorders source and target columns.
- `DELETE /api/tasks/{taskId}` - returns 204. Members can only delete tasks they created.

## Task details

- `GET /api/tasks/{taskId}/subtasks`, `POST /api/tasks/{taskId}/subtasks` - list/create subtasks.
- `PUT /api/subtasks/{subtaskId}` - body `{ title, done }`.
- `DELETE /api/subtasks/{subtaskId}` - returns 204.
- `GET /api/tasks/{taskId}/comments`, `POST /api/tasks/{taskId}/comments` - list/create comments; create body is `{ body }`.
- `DELETE /api/comments/{commentId}` - returns 204; members can only delete their own comments.

`priority` values are `CRITICAL`, `HIGH`, `MEDIUM`, and `LOW`. Tenant identity is always taken from the JWT. A resource belonging to another tenant returns 404.

## Local contract tools

- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`
- Health: `http://localhost:8080/actuator/health`

Required production-style environment values are documented in `.env.example`. Use a random JWT secret of at least 32 characters.
