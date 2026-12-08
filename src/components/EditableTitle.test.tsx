import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EditableTitle from './EditableTitle'

describe('EditableTitle', () => {
  it('saves the new title on Enter', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<EditableTitle value="Old" onSave={onSave} />)

    await user.click(screen.getByRole('button', { name: 'Old' }))
    const input = screen.getByRole('textbox', { name: 'Edit title' })
    await user.clear(input)
    await user.type(input, 'New{Enter}')

    expect(onSave).toHaveBeenCalledWith('New')
  })

  it('does not save when Escape is pressed', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<EditableTitle value="Old" onSave={onSave} />)

    await user.click(screen.getByRole('button', { name: 'Old' }))
    await user.type(screen.getByRole('textbox', { name: 'Edit title' }), 'x{Escape}')

    expect(onSave).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Old' })).toBeInTheDocument()
  })

  it('does not save an empty title', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<EditableTitle value="Old" onSave={onSave} />)

    await user.click(screen.getByRole('button', { name: 'Old' }))
    await user.clear(screen.getByRole('textbox', { name: 'Edit title' }))
    await user.keyboard('{Enter}')

    expect(onSave).not.toHaveBeenCalled()
  })
})
