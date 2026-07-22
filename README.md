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

The full MVP is implemented: the verified Spring Boot backend is connected to a responsive React frontend with authentication, projects, Kanban drag-and-drop, task list filters, task details, subtasks, and comments. See [docs/backend-api.md](docs/backend-api.md) for the API contract and [docs/progress-tracker.md](docs/progress-tracker.md) for the exact handoff.

## Local Development

Copy `.env.example` to `.env`, fill the blank Neon values locally, then load them into your shell before starting the backend.

```powershell
Get-Content .env | Where-Object { $_ -and -not $_.StartsWith('#') } | ForEach-Object {
  $name, $value = $_ -split '=', 2
  [Environment]::SetEnvironmentVariable($name, $value, 'Process')
}
```

Never commit Neon credentials. Keep them in your local shell, deployment secret store, or an ignored local environment file.

Backend Gradle commands run from the repository root:

```powershell
.\gradlew.bat :backend:compileJava
.\gradlew.bat :backend:test
.\gradlew.bat :backend:bootRun
```

Frontend commands run from `frontend/`:

```powershell
npm run dev
npm test
npm run build
```
