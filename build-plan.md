# TaskFlow - Build Plan

> Work top-to-bottom. Do not skip ahead. Mark items complete in `progress-tracker.md` after each task.
> LEARNING CHECKPOINT = the developer writes this code by hand; the agent may review, not write. These are interview-critical.

## Phase 0 - Setup (Day 1)

- [ ] 0.1 Create GitHub repo `taskflow`, add `.gitignore` (Java + Node), MIT license, initial README stub
- [ ] 0.2 Scaffold backend: Spring Initializr - Maven, Java 21, Spring Boot 3.x; deps: Web, Data JPA, Security, Validation, PostgreSQL Driver, Redis, Lombok, Flyway, springdoc-openapi, WebSocket, Mail, Actuator
- [ ] 0.3 Add backend libraries not included by Spring Initializr: jjwt (`jjwt-api`, `jjwt-impl`, `jjwt-jackson`) and MapStruct (`mapstruct`, `mapstruct-processor`, `lombok-mapstruct-binding`)
- [ ] 0.4 Scaffold frontend: `npm create vite@latest frontend -- --template react-ts`
- [ ] 0.5 Install frontend runtime libraries: React Router, TanStack Query, React Hook Form, Zod, MUI, Emotion, dnd-kit, `@stomp/stompjs`
- [ ] 0.6 Install frontend test libraries: Vitest, React Testing Library, `@testing-library/jest-dom`, `@testing-library/user-event`, jsdom
- [ ] 0.7 `docker-compose.yml` with postgres:16 + redis:7 for local dev
- [ ] 0.8 Configure `application.yml` (+ `application-dev.yml`) with env-var placeholders; verify app boots and connects to Postgres
- [ ] 0.9 Add Flyway migration `V1__init_schema.sql` per architecture.md section 3
- [ ] 0.10 Commit: `chore: project scaffold with docker-compose and initial schema`

## Phase 1 - Auth & Tenancy Backbone (Days 2-4)

- [ ] 1.1 LEARNING CHECKPOINT: Entities: `Organization`, `User` (+ `Role` enum) with JPA annotations, Lombok
- [ ] 1.2 Repositories: `OrganizationRepository`, `UserRepository` (`findByEmail`)
- [ ] 1.3 LEARNING CHECKPOINT: `SecurityConfig`: stateless session, BCrypt bean, permit `/api/auth/**` + swagger, all else authenticated
- [ ] 1.4 LEARNING CHECKPOINT: `JwtService` (generate/validate/extract claims: sub, org, role) + `JwtAuthFilter` + `TenantContext`
- [ ] 1.5 LEARNING CHECKPOINT: `AuthService`: register (creates org + ADMIN user, single @Transactional), login (BCrypt verify)
- [ ] 1.6 `AuthController`: `POST /api/auth/register`, `POST /api/auth/login` with `@Valid` DTOs
- [ ] 1.7 `GlobalExceptionHandler` + `ApiResponse<T>` envelope + custom exceptions
- [ ] 1.8 Tests: `AuthServiceTest` (Mockito) - register happy path, duplicate email, bad login
- [ ] 1.9 Verify in Postman; commit `feat: jwt auth with org-per-user registration`

## Phase 2 - Projects & Tasks API (Days 5-7)

- [ ] 2.1 LEARNING CHECKPOINT: Entities: `Project`, `Board`, `BoardColumn`, `Task` (+ `Priority`, default columns on board creation)
- [ ] 2.2 Flyway `V2__projects_boards_tasks.sql` if schema deltas needed
- [ ] 2.3 Project CRUD: service (tenant-scoped) + controller + DTOs + MapStruct mappers
- [ ] 2.4 Board auto-created with project (columns: To Do / In Progress / Done)
- [ ] 2.5 LEARNING CHECKPOINT: Task CRUD + move endpoint `PATCH /api/tasks/{id}/move {columnId, position}` (reorder logic)
- [ ] 2.6 LEARNING CHECKPOINT: Task filtering: JPA Specifications (status, priority, assignee, dueBefore, search) + pagination `PageResponse<T>`
- [ ] 2.7 RBAC: `@PreAuthorize` per matrix in architecture.md section 4; cross-tenant returns 404
- [ ] 2.8 Tests: `TaskServiceTest` incl. tenant-isolation test (org A cannot read org B task)
- [ ] 2.9 Commit `feat: projects, boards, tasks with tenant-scoped RBAC`

## Phase 3 - React Foundation (Days 8-11)

- [ ] 3.1 Set up MUI theme and CSS tokens per `ui-tokens.md`
- [ ] 3.2 LEARNING CHECKPOINT: Core auth: `AuthProvider`, `TokenService`, API auth middleware, `RequireAuth`, `RequireRole`, `GuestRoute`
- [ ] 3.3 Auth pages: login + register (React Hook Form + Zod validation per `ui-rules.md`)
- [ ] 3.4 `MainLayout`: app bar + drawer + `<Outlet />`; `AuthLayout` for auth pages
- [ ] 3.5 Typed API layer + environment config (`VITE_API_URL`)
- [ ] 3.6 TanStack Query setup: query client, default error handling, auth-aware cache clearing
- [ ] 3.7 Projects list page (cards, create dialog) + project detail shell
- [ ] 3.8 Commit `feat(web): auth flow, layout, projects list`

## Phase 4 - Kanban Board (Days 12-15)

- [ ] 4.1 LEARNING CHECKPOINT: Board page: columns from API, dnd-kit sortable contexts per column, task cards
- [ ] 4.2 Drag-drop between columns -> optimistic UI + `PATCH /move` + rollback on error
- [ ] 4.3 Task detail dialog: edit fields, assignee dropdown (org users), subtasks, comments
- [ ] 4.4 Task list view with filter bar (status/priority/assignee/search) + paginator
- [ ] 4.5 Commit `feat(web): kanban board with drag-drop and task dialog`

## Phase 5 - MVP Deploy (Days 16-18) - Resume Ready

- [ ] 5.1 Multi-stage Dockerfiles (backend, frontend+nginx) + prod compose file
- [ ] 5.2 Nginx config: serve SPA, proxy `/api` + `/ws`, gzip, SPA fallback
- [ ] 5.3 EC2: provision, docker install, security groups (80/443/22), deploy, seed demo data
- [ ] 5.4 README: banner screenshot, features, architecture diagram, local setup, live URL, demo credentials
- [ ] 5.5 Record 2-min demo video (Loom) linked in README
- [ ] 5.6 Update resume line if metrics changed; start applying

## Phase 6 - Real-Time + Notifications (Days 19-23)

- [ ] 6.1 LEARNING CHECKPOINT: WebSocket config + STOMP broker + JWT handshake interceptor
- [ ] 6.2 Publish board events on task create/update/move; frontend `WebSocketProvider` subscribes per board
- [ ] 6.3 Spring Mail: async email on task assignment (`@Async` + thread pool config)
- [ ] 6.4 Redis caching on board tasks + `@CacheEvict` on writes; login rate limiting
- [ ] 6.5 Commit `feat: real-time board sync, email notifications, redis caching`

## Phase 7 - Audit, Analytics, Hardening (Days 24-28)

- [ ] 7.1 JPA Auditing (createdAt/updatedAt/createdBy) + `ActivityLog` on task mutations
- [ ] 7.2 Activity feed API + sidebar panel in board view
- [ ] 7.3 Analytics: `/api/analytics/project/{id}` (status counts, per-assignee, overdue) + dashboard charts (Recharts)
- [ ] 7.4 Admin page: invite user (email + role), change roles, deactivate
- [ ] 7.5 Hibernate `@Filter` tenant defense-in-depth
- [ ] 7.6 Test coverage push: service layer >=80%; add controller slice tests (`@WebMvcTest`)

## Phase 8 - CI/CD & Polish (Days 29-31)

- [ ] 8.1 GitHub Actions: test -> build -> push image -> SSH deploy on main
- [ ] 8.2 Swagger polish: descriptions, examples, auth button (`bearerAuth`)
- [ ] 8.3 Lighthouse pass on frontend (route splitting, bundle budget)
- [ ] 8.4 Final README + architecture diagram + FAQ ("Why modular monolith?", "Why TanStack Query?", "Why no Redux?")
- [ ] 8.5 Tag `v1.0.0` release

## Definition of Done (every task)
1. Code follows `code-standards.md`
2. Tenant isolation verified for any data-access change
3. Error cases handled via exception contract
4. `progress-tracker.md` updated
5. Conventional commit message
