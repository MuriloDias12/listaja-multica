import { useEffect, useState, type FormEvent } from 'react'
import { loadTasks, saveTasks, type Task } from './tasks'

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
      setError('Digite um título para a tarefa.')
      return
    }
    setTasks((current) => [
      ...current,
      { id: crypto.randomUUID(), title: trimmed, done: false },
    ])
    setTitle('')
    setError('')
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
            <li key={task.id}>
              <span>{task.title}</span>{' '}
              <span className="status">{task.done ? 'Concluída' : 'Pendente'}</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
