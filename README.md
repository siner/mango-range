# Mango — Range component

A custom, reusable `<Range />` component built from scratch (no HTML5 `input[type=range]`),
with two modes: a continuous min–max range and a fixed set of selectable values.

Built with Next.js (App Router) and TypeScript, set up manually without any CLI scaffolding.

## Getting started

```bash
pnpm install
pnpm run dev
```

The app runs on **http://localhost:8080**.

- `/exercise1` — Normal range (continuous, editable labels)
- `/exercise2` — Fixed values range (discrete, read-only labels)

## Scripts

| Script | Description |
| --- | --- |
| `pnpm run dev` | Start the dev server on port 8080 |
| `pnpm run build` | Production build |
| `pnpm run start` | Serve the production build on port 8080 |
| `pnpm run test` | Run the test suite once |
| `pnpm run test:watch` | Run tests in watch mode |
| `pnpm run test:coverage` | Run tests with a coverage report |

## The two modes

**Continuous (`/exercise1`)** — Drag either handle along the track, or click a
label to type an exact value. Values are clamped to the `[min, max]` domain
returned by the mock service and snap to integers.

**Fixed (`/exercise2`)** — Handles snap only to the allowed values
`[1.99, 5.99, 10.99, 30.99, 50.99, 70.99]`. Labels are read-only, as required.

Both modes are the **same `<Range />` component**, driven by a discriminated
union prop (`mode: 'continuous' | 'fixed'`). Each mode only defines how a raw
position is transformed into a value; all interaction logic is shared.

## Interaction

- **Mouse & touch** — Drag handles (Pointer Events with pointer capture).
- **Keyboard** — Focus a handle and use arrow keys to step, `Home`/`End` to jump
  to the extremes. In fixed mode, stepping moves by index to the next allowed value.
- Handles enlarge on hover and focus; the cursor reflects `grab` / `grabbing` state.
- Handles never cross each other and never exceed the domain bounds.

## Architecture

```
app/
  api/exercise1/route.ts    Mock endpoint -> { min, max }
  api/exercise2/route.ts    Mock endpoint -> { rangeValues: [] }
  exercise1/page.tsx        Continuous range page
  exercise2/page.tsx        Fixed values page
components/range/
  range.tsx                 The component (orchestrates state + rendering)
  use-range-drag.ts         Pointer & keyboard interaction hook
  editable-label.tsx        Click-to-edit label (continuous mode)
  utils.ts                  Pure functions (clamp, snap, prevent-cross, etc.)
  types.ts                  Discriminated union props
hooks/
  use-async.ts              Generic data-fetching hook (loading / error / data)
services/
  range-service.ts          Typed HTTP client for the mock endpoints
```

### Key decisions

- **Pure logic isolated in `utils.ts`.** All the delicate math (clamping,
  snapping, preventing handle crossover, position-to-value conversion) lives in
  framework-agnostic functions, tested independently.
- **Pointer Events + pointer capture** instead of global `document` listeners:
  cleaner cleanup and free touch support.
- **Mock HTTP via Next Route Handlers** — self-contained, no external dependency,
  returning the exact shapes from the spec.
- **Accessibility** — handles are `role="slider"` with `aria-valuemin/max/now`,
  fully keyboard-operable.

## Testing

Tests use **Vitest** + **React Testing Library**.

```bash
pnpm run test:coverage
```

Coverage is 100% of lines across source files (branch ~90%). Tests cover the
pure utilities, the typed service (mocked `fetch`), and the component itself:
rendering, dragging, label editing, crossover prevention, and keyboard navigation.

## Tech stack

Next.js (App Router) · React · TypeScript · CSS Modules · Vitest · React Testing Library