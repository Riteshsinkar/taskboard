# Taskboard (Phase 1)

A Trello-style project board. Phase 1 covers boards, lists and cards with
local persistence (no backend).

## Setup
1. Create a free Supabase project and run `supabase/schema.sql` in its SQL editor.
2. Copy `.env.example` to `.env` and fill in your project URL and public (anon) key.
3. Run:
```bash
npm install
npm run dev
```

## Structure
```
src/
  types.ts                 data model (normalized)
  store/useBoardStore.ts   Zustand store + localStorage persist
  pages/                   BoardsPage, BoardPage (routes)
  components/              ListColumn, CardItem, AddForm, EditableTitle
```

## Roadmap
- [x] Phase 1: foundation, routing, state, CRUD UI
- [x] Phase 2: drag and drop (dnd-kit)
- [x] Phase 3: card details modal, labels, due dates, search/filter
- [x] Phase 4: auth and backend (Supabase)
- [ ] Phase 5: polish, tests, deploy
