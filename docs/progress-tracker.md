# TaskFlow - Progress Tracker

> Update this file at the end of every working session. The agent reads this at session start to know exactly where we are. Keep "Current Focus" accurate - it is the single most important line in this file.

## Status Summary

**Current Phase:** 1 - Auth & Tenancy Backbone
**Current Focus:** 1.1 learning checkpoint - developer implements Organization, User, and Role using JPA/Lombok
**Live URL:** not deployed yet
**Blockers:** None. Task 1.1 is intentionally developer-written; the agent may review it but must not generate it.
**Completed Setup:** Phase 0 complete; Neon connection and Flyway V1 migration verified. Redis and Docker Compose remain intentionally deferred.

## Phase Checklist

| Phase | Status | Completed On |
|---|---|---|
| 0 - Setup | Done | 2026-07-15 |
| 1 - Auth & Tenancy | In progress | - |
| 2 - Projects & Tasks API | Not started | - |
| 3 - React Foundation | Not started | - |
| 4 - Kanban Board | Not started | - |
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
- Done: 0.8 verified backend startup and PostgreSQL connectivity against the configured Neon database.
- Done: 0.9 added `V1__init_schema.sql`; Flyway successfully applied version 1 to Neon with all documented tables, constraints, relationships, and indexes.
- Done: 0.10 prepared the Phase 0 conventional commit `chore: project scaffold with initial schema`.
- Verified: Backend `mvnw.cmd test` passes (1 test), frontend `npm run build` passes, and frontend `npm test` exits successfully with no test files yet.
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
- Verified: `backend` compiles after jjwt and MapStruct additions with `./mvnw.cmd -DskipTests compile`.
- Done: 0.2 Spring Boot backend scaffolded under `backend/` with Maven wrapper, Java 21 source level, Spring Boot 3.5.16, Web, Data JPA, Security, Validation, PostgreSQL, Flyway, OpenAPI, WebSocket, Mail, and Actuator.
- Verified: `backend` compiles with `./mvnw.cmd -DskipTests compile` using JDK 25 as the local runtime and Maven compiler `release 21`.
- Decision: Spring Initializr currently generated Boot 4.x, so backend was pinned manually to Spring Boot 3.x to match the fixed project stack.
- Done: 0.1 repo baseline completed - GitHub remote already existed; added Java/Node `.gitignore`, MIT license, and initial README stub.
- Done: Moved planning and reference markdown files into `docs/` so agent instructions match repo paths.
- Done: Converted planning docs to React + TypeScript frontend guidance.
- Decision: React frontend stack is Vite, React Router, TanStack Query, React Hook Form, Zod, MUI, dnd-kit, and `@stomp/stompjs`.

## Learning Checkpoints Completed

<!-- Track which learning checkpoint tasks from build-plan.md the developer wrote personally.
     These are the interview-defense items. Example:
- [x] 1.1 Entities - understood JPA annotations, LAZY fetch, why no @Data on entities
-->

- [ ] 1.1 Entities (Organization, User, Role)
- [ ] 1.3 SecurityConfig
- [ ] 1.4 JwtService + JwtAuthFilter + TenantContext
- [ ] 1.5 AuthService (register/login)
- [ ] 2.1 Domain entities (Project/Board/Column/Task)
- [ ] 2.5 Task move/reorder logic
- [ ] 2.6 JPA Specifications filtering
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
