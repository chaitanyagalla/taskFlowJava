# TaskFlow - Code Standards

> Apply to all generated and hand-written code. When in doubt, prefer boring, explicit, idiomatic code.

## Java / Spring Boot

### Naming
- Packages: feature-based (`com.taskflow.task`), not layer-based at top level.
- Classes: `TaskService` (interface) / `TaskServiceImpl`, `TaskController`, `TaskRepository`, `TaskMapper`.
- DTOs: `CreateTaskRequest`, `UpdateTaskRequest`, `TaskResponse`, `MoveTaskRequest` - suffix by direction, never expose entities.
- Methods: verbs - `createTask`, `findByProject`, `assignTask`. Booleans: `isOverdue`, `hasAccess`.
- Constants: `UPPER_SNAKE_CASE`. No magic numbers/strings - extract to constants or config.

### Patterns (required)
- Constructor injection only (`@RequiredArgsConstructor` + `private final` fields). Never `@Autowired` on fields.
- Controllers: thin. Extract principal -> call service -> wrap in `ApiResponse`. No business logic, no repository access.
- `@Transactional` on service write methods; `@Transactional(readOnly = true)` on read methods of the same service.
- Every tenant-scoped query takes `organizationId` from `TenantContext`/principal - never from client input.
- Validation on DTOs with `jakarta.validation` (`@NotBlank`, `@Email`, `@Size`); controllers use `@Valid`.
- MapStruct for entity-to-DTO mapping. No manual mapping in services unless trivial.
- Lombok allowed: `@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor @RequiredArgsConstructor`. Avoid `@Data` on JPA entities (equals/hashCode pitfalls) - use `@Getter @Setter` and explicit `equals/hashCode` on `id` only.
- Exceptions: throw domain exceptions (`ResourceNotFoundException`), never return null. Use `Optional` at repository boundaries.
- Logging: SLF4J via Lombok `@Slf4j`. Never log passwords, tokens, or full JWTs. Use placeholders: `log.info("Task {} moved to column {}", taskId, columnId)`.

### Forbidden
- Field injection, `System.out.println`, returning entities from controllers, catching bare `Exception` in business code, `SELECT *` native queries, editing applied Flyway migrations, hardcoded secrets.

## React / TypeScript

### Naming & Structure
- Components: PascalCase files and exports (`TaskCard.tsx`, `AuthLayout.tsx`).
- Hooks: `use` prefix (`useAuth`, `useBoardTasks`, `useDebouncedValue`).
- API helpers: verb + resource (`getProjects`, `createTask`, `moveTask`).
- Feature folders per `architecture.md` section 9. Shared components are presentational by default.
- Interfaces/types for API models live in `core/models/` and mirror backend DTOs exactly (`TaskResponse`, `CreateTaskRequest`).
- Component props use explicit `type` aliases, usually named `TaskCardProps`.

### Patterns (required)
- Functional components only. No class components.
- Strict TypeScript stays on. Avoid `any`; use `unknown` at external boundaries and narrow it.
- All HTTP goes through typed endpoint helpers in `core/api`; React components never call `fetch`/`axios` directly.
- Server state uses TanStack Query (`useQuery`, `useMutation`, query invalidation, optimistic updates).
- Local UI state stays local unless multiple distant components need it. Use React Context for cross-cutting auth/session UI state that is not server state.
- Forms use React Hook Form + Zod. Validation messages follow `ui-rules.md`.
- Route-level code splitting uses React Router `lazy` and `Suspense`.
- Side effects stay in hooks. `useEffect` must declare full dependencies and must not be used for derived state that can be computed during render.
- Error handling: API layer normalizes envelope errors; global mutation/query errors route to snackbar/toast; components handle field-level errors.
- Accessibility: icon-only buttons require `aria-label`; modals/dialogs must trap focus via MUI Dialog.

### Forbidden
- Redux for MVP, class components, untyped API responses, business logic in JSX, direct DOM manipulation, nested mutation callbacks when a custom hook would make intent clearer, `setTimeout` for state sync.

## API Conventions
- Base path `/api`. Plural nouns: `/api/projects/{id}/tasks`. Actions as sub-resources: `PATCH /api/tasks/{id}/move`.
- Status codes: 200 read/update, 201 create, 204 delete, 400 validation, 401 unauthenticated, 403 forbidden (same-tenant, insufficient role), 404 not found OR cross-tenant, 409 duplicate.
- Pagination params: `page` (0-based), `size` (default 20, max 100), `sort` (`field,asc`).

## Git
- Conventional commits: `feat:`, `fix:`, `chore:`, `test:`, `docs:`, `refactor:`. Scope optional: `feat(board): ...`
- Branch per phase: `phase-1-auth`, merged to `main` via PR (even solo - practice the workflow).
- Never commit: `.env`, `target/`, `node_modules/`, IDE folders.

## Testing
- Backend service tests: Mockito, given/when/then structure, test method names like `createTask_withValidInput_returnsTaskResponse`.
- Backend controller slice tests with `@WebMvcTest` for auth rules (Phase 7).
- Frontend tests: Vitest + React Testing Library for user-visible behavior. Prefer role/text queries over implementation details.
- Every service: happy path + at least one failure path + tenant isolation where applicable.
