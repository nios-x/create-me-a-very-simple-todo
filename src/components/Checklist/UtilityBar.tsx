import { useRef, type ChangeEvent } from "react"
import type { Task } from "../../pages/Checklist"

interface UtilityBarProps {
  tasks: Task[]
  onSelectAll: (check: boolean) => void
  onPurgeCompleted: () => void
  onImportJSON: (e: ChangeEvent<HTMLInputElement>) => void
  onReset: () => void
}

export function UtilityBar({
  tasks,
  onSelectAll,
  onPurgeCompleted,
  onImportJSON,
  onReset,
}: UtilityBarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tasks, null, 2))
    const downloadAnchor = document.createElement("a")
    downloadAnchor.setAttribute("href", dataStr)
    downloadAnchor.setAttribute("download", `checklist-backup-${new Date().toISOString().slice(0, 10)}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  const hasCompleted = tasks.some((t) => t.completed)
  const allCompleted = tasks.length > 0 && tasks.every((t) => t.completed)

  return (
    <footer className="border-t border-border pt-4 mt-8">
      <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        Utility Operations
      </h2>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        {/* Toggle all */}
        <button
          type="button"
          onClick={() => onSelectAll(!allCompleted)}
          className="h-8 px-3 border border-border bg-background hover:bg-muted text-foreground cursor-pointer focus-visible:ring-1 ring-ring"
        >
          {allCompleted ? "Uncheck all" : "Check all"}
        </button>

        {/* Purge completed */}
        <button
          type="button"
          onClick={onPurgeCompleted}
          disabled={!hasCompleted}
          className="h-8 px-3 border border-border bg-background hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed text-foreground cursor-pointer focus-visible:ring-1 ring-ring"
        >
          Purge completed
        </button>

        {/* Export JSON */}
        <button
          type="button"
          onClick={handleExportJSON}
          disabled={tasks.length === 0}
          className="h-8 px-3 border border-border bg-background hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed text-foreground cursor-pointer focus-visible:ring-1 ring-ring"
        >
          Export JSON
        </button>

        {/* Import JSON */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={onImportJSON}
          className="hidden"
          aria-label="Upload checklist JSON file"
        />
        <button
          type="button"
          onClick={triggerFileInput}
          className="h-8 px-3 border border-border bg-background hover:bg-muted text-foreground cursor-pointer focus-visible:ring-1 ring-ring"
        >
          Import JSON
        </button>

        {/* Reset checklist */}
        <button
          type="button"
          onClick={onReset}
          className="h-8 px-3 border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer ml-auto focus-visible:ring-1 ring-ring"
        >
          Reset checklist
        </button>
      </div>

      <p className="mt-4 text-[11px] font-mono text-muted-foreground">
        Note: Double click any task description to edit inline. All changes auto-persist to browser localStorage.
      </p>
    </footer>
  )
}
