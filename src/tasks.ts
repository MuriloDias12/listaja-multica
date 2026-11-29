export type Task = {
  id: string
  title: string
  done: boolean
}

const STORAGE_KEY = 'listaja:tasks'

function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'string' &&
    typeof v.title === 'string' &&
    typeof v.done === 'boolean'
  )
}

export function loadTasks(): Task[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isTask) : []
  } catch (error) {
    console.error(`ListaJá: dados inválidos em "${STORAGE_KEY}" no localStorage; abrindo com a lista vazia.`, error)
    return []
  }
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}
