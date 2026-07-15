# TaskFlow - Architecture

> Source of truth for system design. If code conflicts with this doc, update code or propose a doc change explicitly.

## 1. High-Level Diagram

```text
[React SPA] --HTTPS--> [Nginx] --> [Spring Boot API :8080]
                                      |--> PostgreSQL :5432
                                      |--> Redis :6379
[React SPA] <--WebSocket (STOMP)--> [Spring Boot]
```

Single deployable backend (modular monolith). Nginx serves the built React bundle and reverse-proxies `/api` and `/ws` to Spring Boot.

## 2. Backend Layered Architecture

```text
com.taskflow
|-- config/          # SecurityConfig, WebSocketConfig, RedisConfig, OpenApiConfig, CorsConfig
|-- common/
|   |-- exception/   # GlobalExceptionHandler (@RestControllerAdvice), custom exceptions
|   |-- dto/         # ApiResponse<T> envelope, PageResponse<T>
|   `-- audit/       # JPA auditing (createdAt/updatedAt/createdBy)
|-- auth/            # AuthController, AuthService, JwtService, JwtAuthFilter, dtos/
|-- organization/    # entity, repository, service, controller
|-- user/            # entity, repository, service, controller
|-- project/         # entity, repository, service, controller, dtos/
|-- board/           # Board + Column entities, service, controller
|-- task/            # Task, Subtask, Comment entities, service, controller, specs/
|-- notification/    # WebSocket publisher, Spring Mail sender
`-- activity/        # ActivityLog entity + service (Phase 2)
```

**Rules per layer:**
- **Controller**: HTTP concerns only - validation trigger (`@Valid`), auth principal extraction, delegation. Max about 15 lines per method.
- **Service**: All business logic. Interface + `Impl` class. `@Transactional` on write methods.
- **Repository**: Spring Data JPA interfaces. Complex queries via JPA Specifications (task filtering) or `@Query`.
- **Entities never leave the service layer.** Controllers accept/return DTOs only. Mapping via MapStruct.

## 3. Database Schema (PostgreSQL)

```sql
organizations (id BIGSERIAL PK, name, slug UNIQUE, created_at)
users         (id PK, organization_id FK, email UNIQUE, password_hash, full_name,
               role VARCHAR CHECK (role IN ('ADMIN','MANAGER','MEMBER')), created_at)
projects      (id PK, organization_id FK, name, description, created_by FK->users, created_at, updated_at)
boards        (id PK, project_id FK, name)
board_columns (id PK, board_id FK, name, position INT)
tasks         (id PK, board_column_id FK, project_id FK, organization_id FK,
               title, description TEXT, priority VARCHAR, due_date DATE,
               assignee_id FK->users NULL, position INT, created_by, created_at, updated_at)
subtasks      (id PK, task_id FK, title, done BOOLEAN)
comments      (id PK, task_id FK, author_id FK, body TEXT, created_at)
activity_logs (id PK, organization_id, actor_id, entity_type, entity_id, action, detail JSONB, created_at)
```

Indexes: `tasks(organization_id, project_id)`, `tasks(assignee_id)`, `tasks(board_column_id, position)`, `users(email)`, `activity_logs(organization_id, created_at DESC)`.

Migrations: Flyway, `backend/src/main/resources/db/migration/V{n}__{description}.sql`.

## 4. Authentication & Authorization

**Flow (stateless JWT):**
1. `POST /api/auth/register` creates Organization + first User (role ADMIN) in one transaction and returns access token.
2. `POST /api/auth/login` validates credentials (BCrypt) and returns `{ accessToken, user }`. Access token TTL: 24h (MVP). Refresh tokens: Phase 2 if time allows.
3. JWT claims: `sub` (userId), `org` (organizationId), `role`, `exp`.
4. `JwtAuthFilter` (extends `OncePerRequestFilter`) validates token, loads `UserPrincipal` into `SecurityContext`.
5. Method security: `@PreAuthorize("hasRole('ADMIN')")` on admin endpoints; service-level ownership checks for object access.

**RBAC matrix:**

| Action | ADMIN | MANAGER | MEMBER |
|---|---|---|---|
| Manage org users / roles | yes | no | no |
| Create/delete projects | yes | yes | no |
| Create/edit tasks | yes | yes | yes |
| Delete tasks | yes | yes | own only |
| Move tasks on board | yes | yes | yes |

Password hashing: `BCryptPasswordEncoder` strength 10. CORS: allow only the frontend origin, configured via env var.

## 5. Multi-Tenancy Strategy

**Shared database, shared schema, tenant discriminator column** (`organization_id`).

- Tenant ID comes only from the JWT, never from request body/params.
- A `TenantContext` (ThreadLocal) is populated by `JwtAuthFilter` and cleared in a `finally` block.
- Every service method fetching tenant-scoped data passes `organizationId` explicitly to the repository.
- Cross-tenant access attempts return 404, not 403, to avoid resource enumeration.
- Phase 2 hardening: Hibernate `@Filter` for automatic tenant filtering as defense-in-depth.

## 6. Real-Time (Phase 2)

- Spring WebSocket with STOMP. Endpoint: `/ws`.
- Topic convention: `/topic/board/{boardId}` - task moved/created/updated events.
- JWT validated during WebSocket handshake via interceptor.
- Payloads are small event DTOs `{type, taskId, fromColumn, toColumn, position, actorName}`; client refetches details if needed.
- Frontend: `@stomp/stompjs` client wrapped in `WebSocketProvider`/`useBoardSocket`; use optimistic UI update on drag, then reconcile from server events.

## 7. Caching (Redis)

- Cache: task list per board (`board:{id}:tasks`), user profile (`user:{id}`). TTL 10 min.
- Invalidate on write (`@CacheEvict`) - keep it simple, no pub/sub cache sync in MVP.
- Redis also used for login rate limiting (Phase 2): key `login:attempts:{email}`, max 5 per 15 min.

## 8. Error Handling Contract

All errors flow through `GlobalExceptionHandler` and return:

```json
{ "success": false, "message": "Task not found", "errorCode": "TASK_NOT_FOUND", "timestamp": "..." }
```

Success envelope:

```json
{ "success": true, "data": { ... }, "message": null }
```

Custom exceptions: `ResourceNotFoundException` (404), `AccessDeniedException` (403 or 404 for cross-tenant), `BadRequestException` (400), `DuplicateResourceException` (409). Validation errors (400) return field-level map.

## 9. Frontend Architecture (React + TypeScript)

```text
frontend/src/
|-- app/             # App providers, router, query client, theme setup
|-- core/
|   |-- api/         # apiClient.ts, typed endpoint helpers, error normalization
|   |-- auth/        # AuthProvider, token storage, route guards
|   |-- hooks/       # shared hooks used across features
|   `-- models/      # API DTO interfaces shared by features
|-- components/      # shared presentational components
|-- features/
|   |-- auth/        # login, register pages
|   |-- dashboard/
|   |-- projects/    # list, detail
|   |-- board/       # kanban board, column, task-card, task-dialog
|   `-- admin/       # user management (ADMIN only)
|-- layouts/         # MainLayout, AuthLayout
|-- styles/          # tokens, theme, global styles
`-- main.tsx
```

- Build with Vite, React, TypeScript, and strict compiler settings.
- Routing: React Router with route-level code splitting via `lazy` and `Suspense`.
- Server state: TanStack Query for fetching, caching, mutations, invalidation, optimistic updates.
- Local UI state: component state first; use React Context only for truly cross-cutting state such as auth/session UI.
- Forms: React Hook Form + Zod schemas. Keep form DTOs aligned with backend DTOs.
- HTTP: all requests go through typed endpoint helpers in `core/api`; components never call `fetch`/`axios` directly.
- Guards: `RequireAuth`, `GuestRoute`, and `RequireRole` wrappers around route elements.

## 10. Deployment

- `docker-compose.yml`: services `postgres`, `redis`, `backend`, `frontend` (nginx serving React build + reverse proxy).
- Multi-stage Dockerfiles (Maven build to JRE-slim runtime; Node build to nginx:alpine).
- GitHub Actions: on push to `main`, run tests, build images, SSH deploy to EC2, run `docker compose up -d`.
- Env vars: `DB_URL, DB_USER, DB_PASS, REDIS_HOST, JWT_SECRET, MAIL_*, FRONTEND_ORIGIN`.
