import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FilterBar from './FilterBar'
import { useUiStore } from '../store/useUiStore'

describe('FilterBar', () => {
  beforeEach(() => useUiStore.setState({ query: '', labelFilter: [] }))

  it('updates the search query as you type', async () => {
    const user = userEvent.setup()
    render(<FilterBar />)
    await user.type(screen.getByRole('searchbox', { name: 'Search cards' }), 'nav')
    expect(useUiStore.getState().query).toBe('nav')
  })

  it('toggles a label filter and offers a Clear button', async () => {
    const user = userEvent.setup()
    render(<FilterBar />)

    const bug = screen.getByRole('button', { name: 'Bug' })
    expect(bug).toHaveAttribute('aria-pressed', 'false')
    await user.click(bug)

    expect(bug).toHaveAttribute('aria-pressed', 'true')
    expect(useUiStore.getState().labelFilter).toEqual(['bug'])

    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(useUiStore.getState().labelFilter).toEqual([])
  })

  it('clears the search when Escape is pressed', async () => {
    const user = userEvent.setup()
    render(<FilterBar />)
    const search = screen.getByRole('searchbox', { name: 'Search cards' })
    await user.type(search, 'abc{Escape}')
    expect(useUiStore.getState().query).toBe('')
  })
})
