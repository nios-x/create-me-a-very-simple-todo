import { useState, type KeyboardEvent } from "react"
import type { Task } from "../../pages/Checklist"

interface TaskRowProps {
  task: Task
  onToggle: (id: string) => void
  onEdit: (id: string, newTitle: string) => void
  onDelete: (id: string) => void
}

export function TaskRow({ task, onToggle, onEdit, onDelete }: TaskRowProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draftTitle, setDraftTitle] = useState(task.title)

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      commitEdit()
    } else if (e.key === "Escape") {
      setDraftTitle(task.title)
      setIsEditing(false)
    }
  }

  const commitEdit = () => {
    if (draftTitle.trim() && draftTitle.trim() !== task.title) {
      onEdit(task.id, draftTitle)
    } else {
      setDraftTitle(task.title)
    }
    setIsEditing(false)
  }

  const formatShortDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr)
      return d.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    } catch {
      return "—"
    }
  }

  const priorityLabel = {
    high: "[HIGH]",
    medium: "[MED]",
    low: "[LOW]",
  }[task.priority]

  return (
    <tr
      className={`hover:bg-muted/40 transition-colors ${
        task.completed ? "bg-muted/20 text-muted-foreground" : "bg-card"
      }`}
    >
      {/* 1. Checkbox */}
      <td className="p-2 text-center align-middle">
        <label className="flex items-center justify-center cursor-pointer">
          <span className="sr-only">Mark "{task.title}" as completed</span>
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => onToggle(task.id)}
            className="w-4 h-4 cursor-pointer accent-primary focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
      </td>

      {/* 2. Editable Title */}
      <td className="p-2 align-middle font-body">
        {isEditing ? (
          <div className="flex items-center gap-1">
            <label htmlFor={`edit-task-${task.id}`} className="sr-only">
              Edit task description
            </label>
            <input
              id={`edit-task-${task.id}`}
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={commitEdit}
              autoFocus
              className="w-full px-2 py-0.5 border border-border bg-background text-foreground text-sm font-body focus-visible:ring-1 focus-visible:ring-ring outline-none"
            />
            <button
              type="button"
              onClick={commitEdit}
              className="text-xs px-2 py-0.5 border border-border bg-muted hover:bg-background"
            >
              save
            </button>
          </div>
        ) : (
          <span
            onDoubleClick={() => setIsEditing(true)}
            title="Double-click to edit description"
            className={`cursor-text break-words select-text ${
              task.completed ? "line-through opacity-75" : ""
            }`}
          >
            {task.title}
          </span>
        )}
      </td>

      {/* 3. Priority */}
      <td className="p-2 align-middle font-mono text-xs">
        <span
          className={
            task.priority === "high"
              ? "font-bold text-foreground underline decoration-1"
              : "text-muted-foreground"
          }
        >
          {priorityLabel}
        </span>
      </td>

      {/* 4. Category Tag */}
      <td className="p-2 align-middle text-xs">
        <span className="inline-block px-1.5 py-0.5 border border-border bg-muted/50 font-mono text-[11px]">
          #{task.category}
        </span>
      </td>

      {/* 5. Date */}
      <td className="p-2 align-middle font-mono text-xs text-muted-foreground hidden sm:table-cell tabular-nums">
        {formatShortDate(task.createdAt)}
      </td>

      {/* 6. Delete action */}
      <td className="p-2 align-middle text-right">
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete task: ${task.title}`}
          className="text-xs px-2 py-1 text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent hover:border-border font-mono cursor-pointer"
        >
          [del]
        </button>
      </td>
    </tr>
  )
}
