import { create } from 'zustand'
import type { LabelId } from '../labels'

// UI-only state. Deliberately NOT persisted: a refresh should not
// reopen a modal or keep an old search active.
interface UiState {
  openCardId: string | null
  query: string
  labelFilter: LabelId[]
  shortcutsOpen: boolean

  openCard: (id: string) => void
  closeCard: () => void
  setQuery: (query: string) => void
  toggleLabel: (id: LabelId) => void
  clearFilters: () => void
  setShortcutsOpen: (open: boolean) => void
}

export const useUiStore = create<UiState>()((set) => ({
  openCardId: null,
  query: '',
  labelFilter: [],
  shortcutsOpen: false,

  openCard: (id) => set({ openCardId: id }),
  closeCard: () => set({ openCardId: null }),
  setQuery: (query) => set({ query }),
  toggleLabel: (id) =>
    set((s) => ({
      labelFilter: s.labelFilter.includes(id)
        ? s.labelFilter.filter((l) => l !== id)
        : [...s.labelFilter, id],
    })),
  clearFilters: () => set({ query: '', labelFilter: [] }),
  setShortcutsOpen: (open) => set({ shortcutsOpen: open }),
}))
