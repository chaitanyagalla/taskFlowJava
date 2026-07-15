# TaskFlow - UI Tokens

> Design tokens: the only colors, fonts, sizes, and shadows allowed. Implement as CSS variables plus an MUI theme in `frontend/src/styles/`. If a needed token is missing, add it here first, then use it.

## Brand

- Product name: **TaskFlow** - wordmark: "Task" regular + "Flow" bold, primary color.
- Logo mark: rounded square with kanban-columns glyph (3 vertical bars, middle taller). Simple SVG, no external asset dependencies.

## Color Palette

### Core
| Token | Hex | Usage |
|---|---|---|
| `--primary-500` | `#4F46E5` | Primary actions, active nav, links (indigo) |
| `--primary-600` | `#4338CA` | Primary hover |
| `--primary-100` | `#E0E7FF` | Selected/active backgrounds |
| `--accent-500` | `#06B6D4` | Secondary highlights, charts (cyan) |
| `--warn-500` | `#DC2626` | Errors, destructive, overdue |

### Neutrals (slate)
| Token | Hex | Usage |
|---|---|---|
| `--surface` | `#FFFFFF` | Cards, dialogs, app bar |
| `--background` | `#F1F5F9` | App/page background |
| `--border` | `#E2E8F0` | Dividers, card borders, input outlines |
| `--text-primary` | `#0F172A` | Headings, body |
| `--text-secondary` | `#64748B` | Captions, meta, placeholders |
| `--text-disabled` | `#94A3B8` | Disabled |

### Semantic
| Token | Hex | Usage |
|---|---|---|
| `--success` | `#16A34A` | Done states, success snackbar |
| `--warning` | `#D97706` | Due-soon, warnings |
| `--info` | `#0284C7` | Info banners |

### Priority colors (chips + card left-border)
| Priority | Token | Hex |
|---|---|---|
| CRITICAL | `--priority-critical` | `#DC2626` |
| HIGH | `--priority-high` | `#EA580C` |
| MEDIUM | `--priority-medium` | `#D97706` |
| LOW | `--priority-low` | `#64748B` |

Chip style: 12% opacity background of its color, full-opacity text, 12px font, 4px radius.

### Status column accents (4px top border on column)
TODO `#94A3B8` / IN_PROGRESS `#4F46E5` / DONE `#16A34A` / custom columns `--accent-500`.

## Typography

Font: **Inter** (Google Fonts), fallback `system-ui, sans-serif`. Load weights 400/500/600/700 only.

| Token | Size/Line | Weight | Usage |
|---|---|---|---|
| `--type-h1-size` | 28px/36px | 700 | Page titles |
| `--type-h2-size` | 22px/30px | 600 | Section titles, dialog titles |
| `--type-h3-size` | 18px/26px | 600 | Card group headers, column headers |
| `--type-body-size` | 14px/22px | 400 | Default body |
| `--type-caption-size` | 12px/18px | 400 | Meta, timestamps, helper text |
| `--type-button-size` | 14px/20px | 500 | Buttons (sentence case, no uppercase transform) |

## Spacing (8px scale)

`--space-1: 4px` / `--space-2: 8px` / `--space-3: 12px` / `--space-4: 16px` / `--space-6: 24px` / `--space-8: 32px` / `--space-12: 48px`

- Card padding: `--space-4`. Page gutter: `--space-6` desktop / `--space-4` mobile. Gap between kanban cards: `--space-2`. Between columns: `--space-4`.

## Radius & Elevation

| Token | Value | Usage |
|---|---|---|
| `--radius-sm` | 6px | Chips, inputs |
| `--radius-md` | 10px | Cards, buttons |
| `--radius-lg` | 16px | Dialogs, auth card |
| `--shadow-card` | `0 1px 3px rgba(15,23,42,.08)` | Resting cards |
| `--shadow-raised` | `0 4px 12px rgba(15,23,42,.15)` | Hover, dragged card |
| `--shadow-dialog` | `0 12px 32px rgba(15,23,42,.22)` | Dialogs, menus |

Cards: `--surface` bg + 1px `--border` + `--shadow-card`. Hover on interactive cards -> `--shadow-raised`, 120ms ease-out.

## Motion

- Standard transition: 120ms ease-out (hover), 200ms cubic-bezier(.2,0,0,1) (layout/drawer).
- Drag preview: 4 degree rotation, `--shadow-raised`, 0.95 opacity.
- Respect `prefers-reduced-motion`: disable non-essential transitions.

## MUI Theme Mapping

```ts
// styles/theme.ts
// palette.primary.main = var token value #4F46E5
// palette.secondary.main = #06B6D4
// palette.error.main = #DC2626
// typography.fontFamily = Inter, system-ui, sans-serif
// components.MuiButton.styleOverrides.root.textTransform = 'none'
```

Dark mode: out of scope for v1.0 (note in README as roadmap item; do not half-implement it).
