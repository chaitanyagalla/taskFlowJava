# TaskFlow - Build Plan

> Work top-to-bottom and mark completed work in `progress-tracker.md`.
> Ownership: Codex implements the application when requested. The developer reviews interview-critical patterns, supplies local/deployment secrets, makes product decisions, and performs account-bound deployment steps. Learning checkpoints are walkthrough topics, not code-writing blockers.

## Phase 0 - Setup (Day 1)

- [x] 0.1 Create GitHub repo `taskflow`, add `.gitignore` (Java + Node), MIT license, initial README stub
- [x] 0.2 Scaffold backend: Spring Initializr - Gradle, Java 21, Spring Boot 3.x; deps: Web, Data JPA, Security, Validation, PostgreSQL Driver, Lombok, Flyway, springdoc-openapi, WebSocket, Mail, Actuator
- [x] 0.3 Add backend libraries not included by Spring Initializr: jjwt (`jjwt-api`, `jjwt-impl`, `jjwt-jackson`) and MapStruct (`mapstruct`, `mapstruct-processor`, `lombok-mapstruct-binding`)
- [x] 0.4 Scaffold frontend: `npm create vite@latest frontend -- --template react-ts`
- [x] 0.5 Install frontend runtime libraries: React Router, TanStack Query, React Hook Form, Zod, MUI, Emotion, dnd-kit, `@stomp/stompjs`
- [x] 0.6 Install frontend test libraries: Vitest, React Testing Library, `@testing-library/jest-dom`, `@testing-library/user-event`, jsdom
- [x] 0.7 Deferred Docker Compose for now; use Neon PostgreSQL for basic development
- [x] 0.8 Configure `application.yml` (+ `application-dev.yml`) with env-var placeholders; verify app boots and connects to Postgres
- [x] 0.9 Add Flyway migration `V1__init_schema.sql` per architecture.md section 3
- [x] 0.10 Commit: `chore: project scaffold with initial schema`

## Phase 1 - Auth & Tenancy Backbone (Days 2-4)

- [x] 1.1 Entities: `Organization`, `User` (+ `Role` enum) with JPA annotations, Lombok
- [x] 1.2 Repositories: `OrganizationRepository`, `UserRepository` (`findByEmail`)
- [x] 1.3 `SecurityConfig`: stateless session, BCrypt bean, permit `/api/auth/**` + swagger, all else authenticated
- [x] 1.4 `JwtService` (generate/validate/extract claims: sub, org, role) + `JwtAuthFilter` + `TenantContext`
- [x] 1.5 `AuthService`: register (creates org + ADMIN user, single `@Transactional`), login (BCrypt verify)
- [x] 1.6 `AuthController`: `POST /api/auth/register`, `POST /api/auth/login` with `@Valid` DTOs
- [x] 1.7 `GlobalExceptionHandler` + `ApiResponse<T>` envelope + custom exceptions
- [x] 1.8 Tests: `AuthServiceImplTest` - register happy path, duplicate email, bad login
- [x] 1.9 Automated verification completed; Git commit remains a normal developer/agent handoff action

## Phase 2 - Projects & Tasks API (Days 5-7)

- [x] 2.1 Entities: `Project`, `Board`, `BoardColumn`, `Task` (+ `Priority`, default columns on board creation)
- [x] 2.2 Existing Flyway V1 already contains the MVP tables; no schema delta or V2 migration was required
- [x] 2.3 Project CRUD: service (tenant-scoped) + controller + DTOs + MapStruct mappers
- [x] 2.4 Board auto-created with project (columns: To Do / In Progress / Done)
- [x] 2.5 Task CRUD + move endpoint `PATCH /api/tasks/{id}/move {columnId, position}` (transactional reorder logic)
- [x] 2.6 Task filtering: JPA Specifications (column, priority, assignee, dueBefore, search) + pagination `PageResponse<T>`
- [x] 2.7 RBAC: `@PreAuthorize` per MVP matrix; cross-tenant resources return 404
- [x] 2.8 Tests: auth, application context, task move, member ownership, and tenant isolation
- [x] 2.9 Backend implementation complete; commit can be created at the normal handoff point

## Phase 3 - React Foundation (Days 8-11)

- [x] 3.1 Set up MUI theme and CSS tokens per `ui-tokens.md`
- [x] 3.2 Core auth: `AuthProvider`, `TokenService`, API auth middleware, `RequireAuth`, `RequireRole`, `GuestRoute`
- [x] 3.3 Auth pages: login + register (React Hook Form + Zod validation per `ui-rules.md`)
- [x] 3.4 `MainLayout`: app bar + responsive/collapsible drawer + `<Outlet />`; `AuthLayout` for auth pages
- [x] 3.5 Typed API layer + environment config (`VITE_API_URL`)
- [x] 3.6 TanStack Query setup: query client, error handling, optimistic state, auth-aware cache clearing
- [x] 3.7 Dashboard and projects list page (cards, create/edit/delete dialog) + project detail navigation
- [x] 3.8 React foundation implementation complete; commit can be created at the normal handoff point

## Phase 4 - Kanban Board (Days 12-15)

- [x] 4.1 Board page: columns from API, dnd-kit sortable contexts, responsive mobile column tabs, task cards
- [x] 4.2 Drag-drop between columns -> optimistic UI + `PATCH /move` + rollback on error
- [x] 4.3 Task detail dialog: create/edit/delete, keyboard column move, assignee, subtasks, comments
- [x] 4.4 Task list view with debounced filters (column/priority/assignee/search) + paginator
- [x] 4.5 Kanban and task detail implementation complete; commit can be created at the normal handoff point

## Phase 5 - MVP Deploy (Days 16-18) - Resume Ready

- [ ] 5.1 Multi-stage Dockerfiles (backend, frontend+nginx) + prod compose file
- [ ] 5.2 Nginx config: serve SPA, proxy `/api` + `/ws`, gzip, SPA fallback
- [ ] 5.3 EC2: provision, docker install, security groups (80/443/22), deploy, seed demo data
- [ ] 5.4 README: banner screenshot, features, architecture diagram, local setup, live URL, demo credentials
- [ ] 5.5 Record 2-min demo video (Loom) linked in README
- [ ] 5.6 Update resume line if metrics changed; start applying

## Phase 6 - Real-Time + Notifications (Days 19-23)

- [ ] 6.1 WebSocket config + STOMP broker + JWT handshake interceptor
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
