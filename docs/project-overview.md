# TaskFlow - Project Overview

> Context file for AI coding agents (Claude Code / Codex). Read this first in every session.

## What Is TaskFlow

TaskFlow is a **multi-tenant project management platform** (Jira/Trello-style) built as a portfolio project to demonstrate production-grade **Java Spring Boot + React** skills. The developer (Chaitanya) is an experienced MERN/Next.js developer learning the Java stack, so explain non-obvious Java/Spring concepts briefly in code review comments when patterns differ significantly from Node.js equivalents.

## Goals (in priority order)

1. **Learning vehicle**: Every feature must use idiomatic Spring Boot and React patterns a Java/full-stack shop would recognize.
2. **Resume artifact**: Live deployment + polished GitHub repo. Code quality > feature count.
3. **Interview defense**: The developer must be able to explain every architectural decision. Prefer explicit, readable code over clever abstractions.

## Tech Stack (Fixed)

| Layer | Technology |
|---|---|
| Language | Java 21 (LTS), TypeScript |
| Backend | Spring Boot 3.x, Spring Web, Spring Data JPA, Spring Security, Spring WebSocket (STOMP), Spring Mail |
| Database | Neon PostgreSQL, Flyway migrations |
| Cache | Deferred until advanced phase |
| Auth | JWT (jjwt library), stateless, RBAC |
| Frontend | React + Vite, React Router, TanStack Query, React Hook Form, Zod, MUI, dnd-kit |
| Build | Gradle (backend), Vite (frontend) |
| Testing | JUnit 5, Mockito, Spring Boot Test, Vitest, React Testing Library |
| DevOps | GitHub Actions CI/CD, AWS EC2, Nginx; Docker deferred until deployment |
| Docs | Swagger / springdoc-openapi |

## Core Domain Model

```text
Organization (tenant)
|-- User (belongs to one org; role: ADMIN | MANAGER | MEMBER)
`-- Project
    `-- Board (Kanban)
        `-- Column (TODO / IN_PROGRESS / DONE + custom)
            `-- Task (title, desc, priority, due date, assignee, attachments)
                `-- Subtask, Comment, ActivityLog
```

## Feature Scope

### MVP Scope (build first, deploy before advanced work)
- User registration + login (JWT)
- Organization creation on signup (single-org-per-user for MVP)
- Project CRUD
- Task CRUD with status, priority, due date, assignee
- Kanban board with drag-and-drop (dnd-kit)
- Task list view with search / filter / pagination
- Role-based access: ADMIN, MANAGER, MEMBER
- Deployed on AWS EC2 with Nginx; Docker can be added during deployment polish

### Advanced Scope (only after MVP is deployed)
- Real-time board updates via WebSocket (STOMP)
- Multi-tenancy hardening (tenant isolation via org_id discriminator on every query)
- File attachments (S3 or local volume)
- Email notifications (Spring Mail) on task assignment
- Activity feed + audit logging (JPA Auditing)
- Analytics dashboard (tasks per user, status distribution, burndown)
- Redis caching / rate limiting after the basic MVP works
- Swagger/OpenAPI docs
- 80%+ service-layer test coverage
- CI/CD pipeline (GitHub Actions -> EC2)

### Explicitly Out of Scope
- Payments/billing, mobile app, SSO/OAuth social login, Kubernetes, microservices (this is a modular monolith - say so in README), GraphQL.

## Non-Negotiable Constraints

- **Modular monolith**, layered architecture: `controller -> service -> repository`. No business logic in controllers.
- All API responses use a consistent envelope (see `code-standards.md`).
- Every entity change goes through a Flyway migration - never edit old migrations.
- All secrets via environment variables. Never commit `.env` or credentials.
- Tenant isolation: every repository query for tenant-scoped entities must filter by `organizationId`.
- Frontend server state belongs in TanStack Query, not ad hoc duplicated component state.

## Repo Layout

```text
taskflow/
|-- backend/          # Spring Boot (Gradle)
|-- frontend/         # React + Vite
|-- docs/             # these .md files
`-- README.md
```

## Related Docs
- `architecture.md` - layers, auth flow, multi-tenancy, WebSocket design
- `build-plan.md` - phased task list; work top-to-bottom
- `code-standards.md` - naming, patterns, error handling, git conventions
- `library-docs.md` - pinned versions + gotchas
- `progress-tracker.md` - update after every completed task
- `ui-registry.md`, `ui-rules.md`, `ui-tokens.md` - frontend source of truth
