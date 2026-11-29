import { useEffect, useState, type FormEvent } from 'react'
import { loadTasks, saveTasks, type Task } from './tasks'

const EMPTY_TITLE_ERROR = 'Digite um título para a tarefa.'

type TaskItemProps = {
  task: Task
  onToggle: () => void
  onRename: (title: string) => void
  onRemove: () => void
}

function TaskItem({ task, onToggle, onRename, onRemove }: TaskItemProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(task.title)
  const [error, setError] = useState('')
  const inputId = `edit-${task.id}`
  const errorId = `${inputId}-error`

  function startEditing() {
    setDraft(task.title)
    setError('')
    setEditing(true)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) {
      setError(EMPTY_TITLE_ERROR)
      return
    }
    onRename(trimmed)
    setEditing(false)
  }

  if (editing) {
    return (
      <li>
        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor={inputId}>Editar tarefa</label>
          <input
            id={inputId}
            value={draft}
            autoFocus
            onChange={(event) => setDraft(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
          />
          <button type="submit">Salvar</button>
          <button type="button" onClick={() => setEditing(false)}>
            Cancelar
          </button>
          {error && (
            <p id={errorId} role="alert">
              {error}
            </p>
          )}
        </form>
      </li>
    )
  }

  return (
    <li>
      <label>
        <input type="checkbox" checked={task.done} onChange={onToggle} />{' '}
        <span className={task.done ? 'title done' : 'title'}>{task.title}</span>
      </label>{' '}
      <span className="status">{task.done ? 'Concluída' : 'Pendente'}</span>{' '}
      <button type="button" onClick={startEditing} aria-label={`Editar "${task.title}"`}>
        Editar
      </button>{' '}
      <button type="button" onClick={onRemove} aria-label={`Remover "${task.title}"`}>
        Remover
      </button>
    </li>
  )
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks)
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError(EMPTY_TITLE_ERROR)
      return
    }
    setTasks((current) => [
      ...current,
      { id: crypto.randomUUID(), title: trimmed, done: false },
    ])
    setTitle('')
    setError('')
  }

  function updateTask(id: string, changes: Partial<Omit<Task, 'id'>>) {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, ...changes } : task)),
    )
  }

  function removeTask(id: string) {
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  return (
    <main>
      <h1>ListaJá</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="new-task">Nova tarefa</label>
        <input
          id="new-task"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'new-task-error' : undefined}
        />
        <button type="submit">Adicionar</button>
        {error && (
          <p id="new-task-error" role="alert">
            {error}
          </p>
        )}
      </form>
      {tasks.length === 0 ? (
        <p>Nenhuma tarefa ainda.</p>
      ) : (
        <ul aria-label="Tarefas">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={() => updateTask(task.id, { done: !task.done })}
              onRename={(newTitle) => updateTask(task.id, { title: newTitle })}
              onRemove={() => removeTask(task.id)}
            />
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
