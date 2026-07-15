# TaskFlow - UI Rules

> Interaction and layout rules for every screen. These keep the app feeling coherent even when different agent sessions build different pages.

## Layout

- Max content width: 1440px, centered. Board view is the exception (full-bleed horizontal scroll).
- Drawer: 240px expanded, 64px collapsed (icons only), collapse state persisted in localStorage.
- Page structure: `PageHeader` (title + primary action button top-right) -> content. One primary action per page max.
- Spacing rhythm: multiples of 8px only (see `ui-tokens.md`). Cards use 16px internal padding.
- Responsive breakpoints: mobile <600px, tablet 600-959px, desktop >=960px.
- Mobile: drawer becomes temporary overlay; kanban becomes single-column with column switcher tabs; dialogs go full-screen.

## Forms

- Forms use React Hook Form + Zod. MUI `TextField` uses `variant="outlined"` everywhere.
- Validate on blur; show errors only after touch or submit attempt.
- Error messages: specific and short - "Email is required", "Password must be at least 8 characters". Never "Invalid input".
- Submit button: disabled while pending, shows inline spinner + keeps label ("Creating..."). Never double-submit.
- Server-side field errors from the API envelope map onto the matching form control; global errors go to snackbar.
- Destructive actions (delete project/task) always go through `ConfirmDialog` with the entity name in the message.

## Feedback & States

Every data-driven view must handle all four states:
1. **Loading** - skeletons (not spinners) for lists/boards; spinner acceptable only inside buttons and dialogs.
2. **Empty** - `EmptyState` with a helpful CTA ("Create your first project").
3. **Error** - inline retry affordance, not just a toast.
4. **Data** - the happy path.

- Success feedback: snackbar, 3s, bottom-center ("Task created").
- Error snackbar: 5s with dismiss. Message from API envelope when safe, generic otherwise.
- Optimistic updates for drag-drop: move card immediately; on API failure, snap back + error snackbar.

## Kanban Board Specifics

- Columns: fixed 300px width, horizontal scroll, column header shows name + task count.
- Card drag: 4 degree tilt + elevation while dragging, drop placeholder = dashed outline.
- Use dnd-kit sensors with pointer and keyboard support.
- Card click (not drag) opens `TaskDialog`. Keep drag handles or movement thresholds clear enough to avoid accidental opens.
- Overdue tasks: due date rendered in error color + warning icon.
- New task: "+" button at bottom of each column, inline quick-create (title only) with Enter to save, Esc to cancel; full details via dialog after.

## Navigation & Auth UX

- Unauthenticated hit on guarded route redirects to `/login?returnUrl=...`, then returns after login.
- 401 from API at any time clears token, clears TanStack Query cache, redirects to login with "Session expired" snackbar.
- 403 shows snackbar "You don't have permission for that" and does not redirect.
- Role-hidden UI: elements the role cannot use are hidden, not disabled (MEMBER never sees "Delete project").

## Accessibility (minimum bar)

- All interactive elements keyboard-reachable; visible focus ring kept.
- Icon-only buttons: `aria-label` mandatory.
- Color contrast >= 4.5:1 for text (ui-tokens palette is pre-checked; do not invent colors).
- Dialogs trap focus and restore focus on close via MUI Dialog.
- Drag-drop must have a keyboard alternative: task dialog contains a "Move to column" select.

## Content & Tone

- Sentence case for all labels, buttons, headers ("Create project", not "Create Project").
- Dates: relative when <7 days ("2 days ago", "in 3 days"), else "12 Jul 2026".
- No lorem ipsum anywhere, including seed data - use realistic demo content (it screenshots better for the README).
