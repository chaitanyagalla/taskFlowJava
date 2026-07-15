# TaskFlow

TaskFlow is a multi-tenant project management platform built as a production-style Java Spring Boot and React portfolio project.

## Planned Stack

- Backend: Java 21, Spring Boot 3, Spring Web, Spring Data JPA, Spring Security, Flyway, Neon PostgreSQL
- Frontend: React, Vite, TypeScript, React Router, TanStack Query, MUI, React Hook Form, Zod, dnd-kit
- DevOps: GitHub Actions, AWS EC2, Nginx, Docker later for deployment

## MVP Scope

- JWT authentication with organization creation on signup
- Project and task CRUD
- Kanban board with drag-and-drop
- Task list search, filters, and pagination
- Role-based access for admins, managers, and members

## Project Status

Development is starting with the setup phase. See [docs/progress-tracker.md](docs/progress-tracker.md) for current progress and [docs/build-plan.md](docs/build-plan.md) for the phased implementation plan.

## Local Development

Set Neon PostgreSQL connection values in your shell, then start the backend and frontend directly.

```powershell
$env:SPRING_PROFILES_ACTIVE='neon'
$env:TASKFLOW_DATASOURCE_URL='jdbc:postgresql://YOUR_NEON_HOST/YOUR_DATABASE?sslmode=require'
$env:TASKFLOW_DATASOURCE_USERNAME='YOUR_NEON_USER'
$env:TASKFLOW_DATASOURCE_PASSWORD='YOUR_NEON_PASSWORD'
```

Never commit Neon credentials. Keep them in your local shell, deployment secret store, or an ignored local environment file.
