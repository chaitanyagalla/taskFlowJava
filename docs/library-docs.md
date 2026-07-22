# TaskFlow - Library Docs & Gotchas

> Pinned stack + the gotchas that burn hours. Check here before debugging dependency issues.

## Backend (Gradle)

| Library | Version | Notes |
|---|---|---|
| Spring Boot | 3.5.16 | Spring Boot Gradle plugin manages most versions - do not pin transitive deps manually |
| Java | 21 (Temurin) | Gradle Java toolchain targets Java 21 and can auto-provision it through Foojay |
| Gradle | 8.14.3 wrapper | Spring Boot 3.5 supports Gradle 7.6.4+ or 8.4+ |
| jjwt | 0.13.x | API changed vs old tutorials. Use `Jwts.builder().subject(...).signWith(key)` |
| Lombok | managed | IntelliJ: enable annotation processing |
| MapStruct | 1.6.x | Needs `lombok-mapstruct-binding` in `annotationProcessor` when combined with Lombok |
| Flyway | managed | `flyway-database-postgresql` artifact required for Postgres in Flyway 10+ |
| springdoc-openapi | 2.8.x | Artifact: `springdoc-openapi-starter-webmvc-ui`; UI at `/swagger-ui.html` |
| PostgreSQL driver | managed | Use the Spring Boot managed version |
| spring-boot-starter-data-redis | deferred | Add later for Redis caching/rate limiting after the basic MVP works |

### jjwt 0.12 quick reference
```java
SecretKey key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8)); // secret >= 32 chars
String token = Jwts.builder()
    .subject(String.valueOf(userId))
    .claim("org", orgId).claim("role", role)
    .issuedAt(new Date())
    .expiration(new Date(System.currentTimeMillis() + ttlMs))
    .signWith(key)
    .compact();
Claims claims = Jwts.parser().verifyWith(key).build()
    .parseSignedClaims(token).getPayload();
```

### Spring Security 6 gotchas
- Lambda DSL only: `http.csrf(csrf -> csrf.disable())`. Old `.csrf().disable()` chains are gone.
- `SecurityFilterChain` bean, not `WebSecurityConfigurerAdapter` (removed).
- Stateless: `sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))`.
- `@PreAuthorize` requires `@EnableMethodSecurity` on a config class.
- Role prefix: `hasRole('ADMIN')` matches authority `ROLE_ADMIN`; add the prefix when building authorities.

### JPA/Hibernate gotchas
- Default fetch: `@ManyToOne` EAGER - set `fetch = FetchType.LAZY` explicitly on every association.
- LazyInitializationException = you touched a lazy field outside a transaction. Fetch via `JOIN FETCH` or map inside the service transaction.
- N+1 queries: watch SQL logs (`spring.jpa.show-sql: true` in dev); fix with `@EntityGraph` or fetch joins.
- Never use Lombok `@Data`/`@EqualsAndHashCode` on entities - base equality on `id` only.
- `spring.jpa.hibernate.ddl-auto: validate` (Flyway owns the schema; never `update` beyond first spike).

### WebSocket (Phase 6)
- `spring-boot-starter-websocket`; config: `@EnableWebSocketMessageBroker`, endpoint `/ws`, broker prefix `/topic`, app prefix `/app`.
- JWT at handshake: pass token as query param or STOMP CONNECT header; validate in `ChannelInterceptor`.

## Frontend (npm)

| Library | Version | Notes |
|---|---|---|
| React | 18+ | Functional components, hooks, strict TypeScript |
| Vite | 5+ | React TypeScript template; fast dev server and production build |
| TypeScript | 5+ | Keep `strict: true` |
| React Router | 6+ | Data/router APIs or lazy route objects; protect routes with wrapper components |
| TanStack Query | 5+ | Server-state cache, mutations, invalidation, optimistic updates |
| React Hook Form | 7+ | Form state with minimal re-renders |
| Zod | 3+ | Form schemas and API boundary validation where useful |
| MUI | 7.3.x | App shell, dialogs, form controls, snackbar, theme tokens; pinned for compatible system-prop typings |
| Emotion | 11+ | Required styling engine for MUI (`@emotion/react`, `@emotion/styled`) |
| dnd-kit | 6+ | Accessible drag/drop for kanban columns and cards |
| @stomp/stompjs | 7+ | Phase 6 WebSocket/STOMP client |
| Recharts | 2+ | Phase 7 analytics charts |
| Vitest + React Testing Library | current | Frontend unit/component tests with jsdom |

### React gotchas
- Keep server data out of component state. Prefer TanStack Query cache and invalidation.
- Mutations should invalidate or update the relevant query keys (`['projects']`, `['board', boardId]`, `['tasks', filters]`).
- For auth headers, use one API client helper that reads the current token before each request.
- React Hook Form default values are read once; call `reset(...)` when dialog data changes.
- MUI `TextField` integrates with React Hook Form through `Controller` when the component is controlled.
- dnd-kit requires stable item IDs as strings. Convert numeric backend IDs with `String(id)` at the drag layer.
- Vite local dev proxy: configure `/api` and `/ws` in `vite.config.ts` to point at `http://localhost:8080` (avoids CORS during dev).

## Infra
- Local development uses Neon PostgreSQL for now. Use a JDBC URL with `sslmode=require`.
- Backend Dockerfile is deferred until deployment work.
- Frontend Dockerfile and nginx config are deferred until deployment work.
- EC2: t2.small minimum; build images in CI, not on the box.
