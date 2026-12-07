# Taskboard (Phase 1)

A Trello-style project board. Phase 1 covers boards, lists and cards with
local persistence (no backend).

## Run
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
- [ ] Phase 4: auth and backend
- [ ] Phase 5: polish, tests, deploy
