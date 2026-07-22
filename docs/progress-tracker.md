# TaskFlow - Progress Tracker

> Update this file at the end of every working session. The agent reads this at session start to know exactly where we are. Keep "Current Focus" accurate - it is the single most important line in this file.

## Status Summary

**Current Phase:** 5 - MVP Deploy (waiting for user request)
**Current Focus:** Full backend and frontend MVP implementation is complete; next handoff is local integration smoke testing or deployment
**Live URL:** not deployed yet
**Blockers:** None. The developer only needs to provide valid environment secrets/database access when running against Neon.
**Completed MVP:** Backend auth/tenancy/projects/boards/tasks/subtasks/comments and responsive frontend auth/dashboard/projects/Kanban/task-list/task-detail flows, with automated tests on both sides.

## Phase Checklist

| Phase | Status | Completed On |
|---|---|---|
| 0 - Setup | Done | 2026-07-15 |
| 1 - Auth & Tenancy | Done | 2026-07-15 |
| 2 - Projects & Tasks API | Done | 2026-07-15 |
| 3 - React Foundation | Done | 2026-07-15 |
| 4 - Kanban Board | Done | 2026-07-15 |
| 5 - MVP Deploy | Not started | - |
| 6 - Real-Time + Notifications | Not started | - |
| 7 - Audit, Analytics, Hardening | Not started | - |
| 8 - CI/CD & Polish | Not started | - |

Legend: Not started / In progress / Done

## Task Log

<!-- Append entries newest-first. Format:
### YYYY-MM-DD
- Done: 1.4 JwtService + JwtAuthFilter implemented and tested manually in Postman
- In progress: 1.5 AuthService register works; login BCrypt check failing - investigating
- Decision: chose 24h access token, no refresh token in MVP (documented in architecture.md section 4)
-->

### 2026-07-15
- Done: Completed the React MVP frontend with route-level lazy loading, token/session handling, guarded routes, auth layouts, dashboard, and responsive navigation.
- Done: Added project create/edit/delete flows, Kanban quick-create and optimistic drag/drop with rollback, mobile column tabs, task create/edit/delete, keyboard column movement, subtasks, and comments.
- Done: Added the paginated task list with debounced search and column, priority, and assignee filters.
- Done: Implemented UI tokens, MUI theme, loading skeletons, empty/error states, confirmations, role-hidden actions, accessible labels, and global feedback.
- Verified: Frontend strict TypeScript production build passes and Vitest passes 5 tests across API normalization, date presentation, and optimistic Kanban movement.
- Decision: Pinned MUI to the compatible 7.x line because the scaffolded 9.x typings removed the system styling props used by the documented UI patterns.
- Next: Run both applications together for a Neon-backed browser smoke test or begin Phase 5 deployment when requested.
- Done: Completed the MVP backend through Phase 2: JWT/BCrypt auth, organization-per-registration tenancy, current-user and organization-user reads, project CRUD, automatic Kanban boards, task CRUD, filtering/pagination, transactional moves, subtasks, comments, and RBAC.
- Done: Added consistent API success/error envelopes, validation errors, JSON 401/403 handlers, configurable CORS, and bearer-token Swagger configuration.
- Verified: `:backend:compileJava` passes and `:backend:test` passes using the Java 21 project toolchain (Gradle launched with the compatible installed JDK 17 because the machine default is JDK 25).
- Tested: Spring application/JPA context, registration, duplicate email, bad login, tenant-isolated lookup, member task-delete ownership, and cross-column resequencing.
- Decision: Removed developer-written code gates. Codex owns implementation when requested; the developer owns secrets, review/understanding, product decisions, and account-bound deployment actions.
- Next: Build the React MVP frontend against `docs/backend-api.md` when requested.
- Done: Moved Gradle settings and wrapper to the repository root and included `backend` as a subproject so editors opened at repo root can resolve Spring dependencies.
- Done: Removed the temporary generated backend `src/test` folder; testing will be added later after feature work.
- Verified: Backend `.\gradlew.bat :backend:compileJava` succeeds, confirming Spring Boot imports resolve through Gradle.
- Done: Converted backend build from Maven to Gradle while preserving Spring Boot 3.5.16, Java 21, jjwt, MapStruct, Lombok annotation processing, Flyway, PostgreSQL, OpenAPI, WebSocket, Mail, Actuator, and test dependencies.
- Verified: Backend `.\gradlew.bat :backend:compileJava` passes with the Gradle wrapper and Java 21 toolchain provisioning.
- Decision: Use Gradle for the backend build going forward.
- Done: 0.8 verified backend startup and PostgreSQL connectivity against the configured Neon database.
- Done: 0.9 added `V1__init_schema.sql`; Flyway successfully applied version 1 to Neon with all documented tables, constraints, relationships, and indexes.
- Done: 0.10 prepared the Phase 0 conventional commit `chore: project scaffold with initial schema`.
- Verified: Backend `.\gradlew.bat :backend:compileJava` passes, frontend `npm run build` passes, and frontend `npm test` exits successfully with no test files yet.
- Done: Phase 0 setup is complete. Current handoff is task 1.1, a developer-written learning checkpoint.
- Done: Added `.env.example` with blank Neon/Spring environment keys and a local ignored `.env` with the same blank keys; no credentials committed.
- Decision: Use Neon PostgreSQL instead of local PostgreSQL for setup and task 0.8 verification.
- Done: Deferred Docker Compose from the initial setup; local development will use Neon PostgreSQL for now.
- Done: Deferred Redis from the initial setup to keep the basic application path focused on Postgres-backed auth, projects, and tasks.
- Verified: Active runtime setup has no Redis dependency, Redis env vars, Redis Compose service, or Docker Compose file.
- In progress: 0.8 Added `application.yml`, `application-dev.yml`, and `application-neon.yml`; Neon boot verification is pending until connection env vars are provided.
- Decision: Skipped task 0.7 Docker Compose setup for now to reduce local setup friction while building basic functionality.
- Done: 0.6 Installed frontend test libraries: Vitest, React Testing Library, `@testing-library/jest-dom`, `@testing-library/user-event`, and jsdom.
- Verified: `frontend` passes `npm run build` and `npm test` with the fresh scaffold.
- Done: 0.5 Installed frontend runtime libraries: React Router, TanStack Query, React Hook Form, Zod, MUI, Emotion, dnd-kit, and `@stomp/stompjs`.
- Done: 0.4 React frontend scaffolded under `frontend/` with Vite and corrected to a React TypeScript app after the generator produced vanilla TypeScript files.
- Done: 0.3 Added jjwt (`jjwt-api`, `jjwt-impl`, `jjwt-jackson`) and MapStruct (`mapstruct`, `mapstruct-processor`, `lombok-mapstruct-binding`) to the backend build.
- Verified: `backend` compiled after jjwt and MapStruct additions before Gradle conversion.
- Done: 0.2 Spring Boot backend scaffolded under `backend/`, now maintained with Gradle, Java 21 source level, Spring Boot 3.5.16, Web, Data JPA, Security, Validation, PostgreSQL, Flyway, OpenAPI, WebSocket, Mail, and Actuator.
- Verified: `backend` compiled before Gradle conversion using JDK 25 as the local runtime and Java `release 21`.
- Decision: Spring Initializr currently generated Boot 4.x, so backend was pinned manually to Spring Boot 3.x to match the fixed project stack.
- Done: 0.1 repo baseline completed - GitHub remote already existed; added Java/Node `.gitignore`, MIT license, and initial README stub.
- Done: Moved planning and reference markdown files into `docs/` so agent instructions match repo paths.
- Done: Converted planning docs to React + TypeScript frontend guidance.
- Decision: React frontend stack is Vite, React Router, TanStack Query, React Hook Form, Zod, MUI, dnd-kit, and `@stomp/stompjs`.

## Developer Review Checklist

<!-- Implementation is complete. These unchecked items are optional walkthrough topics for interview preparation, not blockers. -->

- [ ] Review entities and lazy JPA relationships
- [ ] Review stateless Spring Security and method RBAC
- [ ] Review JWT claims, filter lifecycle, and `TenantContext` cleanup
- [ ] Review transactional registration and BCrypt login
- [ ] Review project/board aggregate creation
- [ ] Review task move/resequence transaction
- [ ] Review tenant-scoped JPA Specifications
- [ ] 3.2 React auth core (provider, token service, API auth middleware, route guards)
- [ ] 4.1 Kanban drag-drop
- [ ] 6.1 WebSocket config + JWT handshake

## Decisions Log

<!-- Record architectural decisions + why, newest first. Interviewers love these. -->

- 2026-07: React frontend stack selected - Vite keeps setup lightweight, TanStack Query handles server state cleanly, MUI speeds up accessible UI, dnd-kit handles kanban drag/drop.
- 2026-07: Modular monolith over microservices - single dev, faster iteration, honest scope for portfolio; layered per-feature packages keep future extraction possible.
- 2026-07: TanStack Query over Redux for server state - app complexity is mostly API/cache coordination, not global client state.
- 2026-07: Shared-schema multi-tenancy with org_id discriminator - simplest credible tenant model; JWT-derived tenant only.

## Metrics To Verify Before Resume Submission

These numbers are on the resume and must be true before applying:

- [ ] 40+ REST endpoints (count via Swagger)
- [ ] Redis performance metric deferred until caching is reintroduced after the basic MVP
- [ ] 80%+ service-layer test coverage (JaCoCo report)
- [ ] 100+ concurrent users supported (k6 or JMeter smoke test against EC2, document results)
- [ ] Real-time latency under 100ms perceived (WebSocket event round-trip measurement)
