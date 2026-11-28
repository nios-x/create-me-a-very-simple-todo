import { useState, useEffect, useRef, type FormEvent, type ChangeEvent } from "react"
import { TaskRow } from "../components/Checklist/TaskRow"
import { UtilityBar } from "../components/Checklist/UtilityBar"

export interface Task {
  id: string
  title: string
  completed: boolean
  priority: "low" | "medium" | "high"
  category: string
  createdAt: string
}

const STORAGE_KEY = "plain_list_tasks_v1"

const DEFAULT_TASKS: Task[] = [
  {
    id: "task-1",
    title: "Draft invoice for client review",
    completed: false,
    priority: "high",
    category: "work",
    createdAt: "2025-05-12T09:15:00.000Z",
  },
  {
    id: "task-2",
    title: "Replace furnace air filter",
    completed: true,
    priority: "medium",
    category: "home",
    createdAt: "2025-05-11T14:40:00.000Z",
  },
  {
    id: "task-3",
    title: "Renew domain registration",
    completed: false,
    priority: "low",
    category: "admin",
    createdAt: "2025-05-10T11:05:00.000Z",
  },
]

export default function Checklist() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) return parsed
      }
    } catch {
      // Local storage disabled or corrupted
    }
    return DEFAULT_TASKS
  })

  const [filter, setFilter] = useState<"all" | "active" | "completed">("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState<string>("")

  // Form states
  const [newTitle, setNewTitle] = useState("")
  const [newPriority, setNewPriority] = useState<"low" | "medium" | "high">("medium")
  const [newCategory, setNewCategory] = useState("general")
  const [validationError, setValidationError] = useState<string | null>(null)
  const [notification, setNotification] = useState<string | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    } catch {
      // Quota exceeded
    }
  }, [tasks])

  const totalCount = tasks.length
  const completedCount = tasks.filter((t) => t.completed).length
  const pendingCount = totalCount - completedCount

  const categories = Array.from(
    new Set(tasks.map((t) => (t.category.trim() ? t.category.trim().toLowerCase() : "general")))
  )

  const handleAddTask = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = newTitle.trim()
    if (!trimmed) {
      setValidationError("Task title cannot be empty.")
      inputRef.current?.focus()
      return
    }

    const newTask: Task = {
      id: "task-" + Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
      title: trimmed,
      completed: false,
      priority: newPriority,
      category: newCategory.trim().toLowerCase() || "general",
      createdAt: new Date().toISOString(),
    }

    setTasks((prev) => [newTask, ...prev])
    setNewTitle("")
    setValidationError(null)
    setNotification(`Added task "${trimmed}"`)
    inputRef.current?.focus()
  }

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }

  const handleEditTitle = (id: string, nextTitle: string) => {
    const trimmed = nextTitle.trim()
    if (!trimmed) return
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title: trimmed } : t))
    )
  }

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
    setNotification("Task removed.")
  }

  const handleSelectAll = (check: boolean) => {
    setTasks((prev) => prev.map((t) => ({ ...t, completed: check })))
    setNotification(check ? "Marked all tasks completed." : "Marked all tasks active.")
  }

  const handlePurgeCompleted = () => {
    const count = tasks.filter((t) => t.completed).length
    if (count === 0) {
      setNotification("No completed tasks to purge.")
      return
    }
    setTasks((prev) => prev.filter((t) => !t.completed))
    setNotification(`Purged ${count} completed task${count === 1 ? "" : "s"}.`)
  }

  const handleResetChecklist = () => {
    if (window.confirm("Reset checklist to default demo items? This cannot be undone.")) {
      setTasks(DEFAULT_TASKS)
      setNotification("Checklist reset to default items.")
    }
  }

  const handleImportJSON = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string)
        if (Array.isArray(parsed)) {
          const validated: Task[] = parsed
            .filter((item) => item && typeof item.title === "string")
            .map((item, index) => ({
              id: item.id || `import-${Date.now()}-${index}`,
              title: String(item.title).slice(0, 300),
              completed: Boolean(item.completed),
              priority: ["low", "medium", "high"].includes(item.priority) ? item.priority : "medium",
              category: typeof item.category === "string" && item.category.trim() ? item.category.trim().toLowerCase() : "general",
              createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
            }))
          setTasks(validated)
          setNotification(`Successfully imported ${validated.length} tasks.`)
        } else {
          setNotification("Import error: File did not contain a valid JSON array.")
        }
      } catch {
        setNotification("Import error: Corrupted JSON file.")
      }
    }
    reader.readAsText(file)
    e.target.value = ""
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === "active" && task.completed) return false
    if (filter === "completed" && !task.completed) return false
    if (categoryFilter !== "all" && task.category !== categoryFilter) return false
    if (searchQuery.trim() && !task.title.toLowerCase().includes(searchQuery.toLowerCase().trim())) {
      return false
    }
    return true
  })

  return (
    <main className="min-h-dvh bg-background text-foreground font-body p-4 sm:p-8 max-w-5xl mx-auto">
      {/* 1. Header with title & counters */}
      <header className="mb-6 border-b border-border pb-4">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight mb-2">
          Plain List
        </h1>
        <p className="text-muted-foreground text-sm mb-3">
          Unstyled, browser-native task management. Stored locally in your browser with zero telemetry.
        </p>

        <section aria-labelledby="status-metrics-heading" className="text-sm">
          <h2 id="status-metrics-heading" className="sr-only">
            Task Metrics
          </h2>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 font-mono text-sm">
            <span>
              <strong>Total:</strong> <span className="tabular-nums">{totalCount}</span>
            </span>
            <span>
              <strong>Pending:</strong> <span className="tabular-nums">{pendingCount}</span>
            </span>
            <span>
              <strong>Completed:</strong> <span className="tabular-nums">{completedCount}</span>
            </span>
          </div>
        </section>

        {notification && (
          <aside
            aria-live="polite"
            className="mt-3 p-2 bg-muted text-foreground text-xs font-mono border border-border flex justify-between items-center"
          >
            <span>[Status] {notification}</span>
            <button
              type="button"
              onClick={() => setNotification(null)}
              className="underline hover:text-primary focus-visible:ring-1 ring-ring px-1"
            >
              dismiss
            </button>
          </aside>
        )}
      </header>

      {/* 2. Input Form */}
      <section aria-labelledby="new-task-heading" className="mb-8">
        <h2 id="new-task-heading" className="font-heading text-base font-semibold mb-2">
          Add New Task
        </h2>

        <form onSubmit={handleAddTask} className="border border-border p-4 bg-card text-card-foreground">
          <fieldset className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <legend className="sr-only">Task Creation Details</legend>

            <div className="sm:col-span-6 flex flex-col">
              <label htmlFor="task-title-input" className="text-xs font-medium mb-1">
                Task Description:
              </label>
              <input
                id="task-title-input"
                ref={inputRef}
                type="text"
                value={newTitle}
                onChange={(e) => {
                  setNewTitle(e.target.value)
                  if (validationError) setValidationError(null)
                }}
                placeholder="e.g. Schedule dentist appointment…"
                autoFocus
                className="h-10 px-2 border border-border bg-background text-foreground text-sm focus-visible:ring-2 focus-visible:ring-ring outline-none"
              />
            </div>

            <div className="sm:col-span-2 flex flex-col">
              <label htmlFor="task-priority-select" className="text-xs font-medium mb-1">
                Priority:
              </label>
              <select
                id="task-priority-select"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as "low" | "medium" | "high")}
                className="h-10 px-2 border border-border bg-background text-foreground text-sm focus-visible:ring-2 focus-visible:ring-ring outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex flex-col">
              <label htmlFor="task-category-input" className="text-xs font-medium mb-1">
                Category:
              </label>
              <input
                id="task-category-input"
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="general"
                className="h-10 px-2 border border-border bg-background text-foreground text-sm focus-visible:ring-2 focus-visible:ring-ring outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full h-10 px-4 bg-primary text-primary-foreground text-sm font-semibold border border-border hover:opacity-90 active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-ring outline-none cursor-pointer"
              >
                + Add Task
              </button>
            </div>
          </fieldset>

          {validationError && (
            <p className="mt-2 text-xs font-medium text-destructive underline" role="alert">
              Error: {validationError}
            </p>
          )}
        </form>
      </section>

      {/* Filter and Search Bar */}
      <section aria-labelledby="filter-heading" className="mb-4">
        <h2 id="filter-heading" className="sr-only">
          Filters and Search
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/30 p-2 border border-border">
          <div className="flex items-center gap-1 text-xs">
            <span className="font-semibold mr-1">View:</span>
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-2 py-1 border ${
                filter === "all"
                  ? "bg-foreground text-background border-foreground font-semibold"
                  : "bg-background text-foreground border-border hover:bg-muted"
              } focus-visible:ring-2 ring-ring`}
            >
              All ({totalCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("active")}
              className={`px-2 py-1 border ${
                filter === "active"
                  ? "bg-foreground text-background border-foreground font-semibold"
                  : "bg-background text-foreground border-border hover:bg-muted"
              } focus-visible:ring-2 ring-ring`}
            >
              Active ({pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter("completed")}
              className={`px-2 py-1 border ${
                filter === "completed"
                  ? "bg-foreground text-background border-foreground font-semibold"
                  : "bg-background text-foreground border-border hover:bg-muted"
              } focus-visible:ring-2 ring-ring`}
            >
              Done ({completedCount})
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {categories.length > 0 && (
              <label className="flex items-center gap-1">
                <span>Tag:</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-7 px-1 text-xs border border-border bg-background"
                >
                  <option value="all">all tags</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="flex items-center gap-1">
              <span className="sr-only">Search checklist</span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter title…"
                className="h-7 px-2 text-xs border border-border bg-background w-32 sm:w-44 focus-visible:ring-1 ring-ring"
              />
            </label>
          </div>
        </div>
      </section>

      {/* 3. Task Checklist Table */}
      <section aria-labelledby="task-list-heading" className="mb-8">
        <h2 id="task-list-heading" className="sr-only">
          Task Checklist
        </h2>

        {filteredTasks.length === 0 ? (
          <div className="border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            <p>No tasks match the selected criteria.</p>
            {(filter !== "all" || categoryFilter !== "all" || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setFilter("all")
                  setCategoryFilter("all")
                  setSearchQuery("")
                }}
                className="mt-2 underline hover:text-foreground text-xs"
              >
                Clear all active filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto border border-border">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-muted text-muted-foreground border-b border-border text-xs">
                  <th scope="col" className="p-2 w-10 text-center">
                    Done
                  </th>
                  <th scope="col" className="p-2">
                    Description
                  </th>
                  <th scope="col" className="p-2 w-20">
                    Priority
                  </th>
                  <th scope="col" className="p-2 w-24">
                    Category
                  </th>
                  <th scope="col" className="p-2 w-32 hidden sm:table-cell">
                    Created
                  </th>
                  <th scope="col" className="p-2 w-16 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onToggle={handleToggleTask}
                    onEdit={handleEditTitle}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 4. Utility Controls */}
      <UtilityBar
        tasks={tasks}
        onSelectAll={handleSelectAll}
        onPurgeCompleted={handlePurgeCompleted}
        onImportJSON={handleImportJSON}
        onReset={handleResetChecklist}
      />
    </main>
  )
}
