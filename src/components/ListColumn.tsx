import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useBoardStore } from '../store/useBoardStore'
import AddForm from './AddForm'
import CardItem from './CardItem'
import EditableTitle from './EditableTitle'

export default function ListColumn({ boardId, listId }: { boardId: string; listId: string }) {
  const list = useBoardStore((s) => s.lists[listId])
  const renameList = useBoardStore((s) => s.renameList)
  const deleteList = useBoardStore((s) => s.deleteList)
  const addCard = useBoardStore((s) => s.addCard)

  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id: listId, data: { type: 'list' } })

  if (!list) return null

  const handleDelete = () => {
    const n = list.cardIds.length
    if (n === 0 || window.confirm(`Delete "${list.title}" and its ${n} card${n === 1 ? '' : 's'}?`)) {
      deleteList(boardId, listId)
    }
  }

  return (
    <section
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`list ${isDragging ? 'is-dragging' : ''}`}
      aria-label={list.title}
    >
      <header className="list-head">
        <button
          type="button"
          ref={setActivatorNodeRef}
          className="handle"
          aria-label={`Move list ${list.title}`}
          {...attributes}
          {...listeners}
        >
          ⋮⋮
        </button>
        <EditableTitle className="list-title" value={list.title} onSave={(t) => renameList(listId, t)} />
        <span className="count">{list.cardIds.length}</span>
        <button type="button" className="icon-btn" aria-label={`Delete list ${list.title}`} onClick={handleDelete}>
          ×
        </button>
      </header>

      <SortableContext items={list.cardIds} strategy={verticalListSortingStrategy}>
        <ul className="cards">
          {list.cardIds.map((id) => (
            <CardItem key={id} listId={listId} cardId={id} />
          ))}
        </ul>
      </SortableContext>

      <AddForm
        triggerLabel="Add card"
        placeholder="What needs doing?"
        submitLabel="Add card"
        onAdd={(t) => addCard(listId, t)}
      />
    </section>
  )
}
