# Taskboard

A Trello-style Kanban board with accounts, drag and drop, labels, due dates and search.

![Taskboard screenshot](docs/screenshot.png)

**Live demo:** <!-- paste your Vercel URL here -->
**Demo login:** <!-- optional: demo email / password -->

## Features
- Sign up, log in and log out (Supabase Auth) with protected routes
- Multiple boards, each with lists and cards
- Drag and drop for cards (within and between lists) and for lists, including keyboard support
- Card details: description, labels, due dates (with "due soon" and "overdue" states)
- Search and label filters
- Light, dark and system themes
- Keyboard shortcuts (`/` search, `?` help)
- Data saved per user in Postgres, protected by Row Level Security

## Tech stack
React 18, TypeScript, Vite, React Router, Zustand, dnd-kit, Supabase (Auth + Postgres), Vitest + Testing Library, GitHub Actions, Vercel.

## Architecture decisions
- **Normalized state.** Boards, lists and cards are separate records that reference each other by id. A move edits one or two arrays.
- **Optimistic updates.** The UI changes first and saves in the background. If a save fails, the store reloads from the database and shows a banner.
- **Fractional positions.** An item's order is a number. Moving an item between two others gives it the midpoint, so a move updates one row.
- **Debounced card edits.** Typing in a description sends one request after a short pause, not one per keystroke.
- **Row Level Security.** The database enforces that users only read and write their own rows, even for direct API calls.
- **Two stores.** `useBoardStore` mirrors server data; `useUiStore` holds throwaway UI state (open modal, filters) and is not persisted.
- **Accessible by default.** Native `<dialog>` for modals, real buttons for drag handles, keyboard dragging, visible focus, reduced-motion support.

## Getting started
1. Create a free project at [supabase.com](https://supabase.com).
2. In the SQL editor, run `supabase/schema.sql`.
3. Copy `.env.example` to `.env` and add your project URL and **public** anon key.
4. Install and run:
   ```bash
   npm install
   npm run dev
   ```

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the tests once |
| `npm run test:watch` | Run tests on every change |
| `npm run build` | Type-check and build for production |

## Project structure
```
src/
  auth/         AuthContext, ProtectedRoute
  components/   ListColumn, CardItem, CardModal, FilterBar, Shortcuts, ThemeSelect, ...
  pages/        BoardsPage, BoardPage, AuthPage
  store/        useBoardStore (data), useUiStore (UI state)
  utils/        dates, filter, position (+ tests)
  lib/          Supabase client
supabase/       schema.sql (tables, indexes, RLS policies)
```

## Deployment
Deployed on Vercel. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables. `vercel.json` rewrites all routes to `index.html` so deep links like `/boards/:id` work after a refresh.

## What I would add next
- Realtime sync between tabs and devices (Supabase Realtime)
- Editable labels per board and card comments
- Load one board at a time instead of everything
- End-to-end tests with Playwright
