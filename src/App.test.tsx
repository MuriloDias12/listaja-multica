import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { loadTasks, saveTasks } from './tasks'

describe('Criar e listar tarefas', () => {
  it('adicionar tarefa válida: mostra "Estudar Multica" como pendente', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.queryByRole('list', { name: 'Tarefas' })).not.toBeInTheDocument()

    await user.type(screen.getByLabelText('Nova tarefa'), 'Estudar Multica{Enter}')

    const items = within(screen.getByRole('list', { name: 'Tarefas' })).getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Estudar Multica')
    expect(items[0]).toHaveTextContent('Pendente')
    expect(screen.getByLabelText('Nova tarefa')).toHaveValue('')
  })

  it('recusar título vazio: nenhuma tarefa é criada e aparece erro', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Adicionar' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Digite um título para a tarefa.')

    await user.type(screen.getByLabelText('Nova tarefa'), '   {Enter}')
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Tarefas' })).not.toBeInTheDocument()
  })

  it('manter as tarefas ao recarregar', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)
    await user.type(screen.getByLabelText('Nova tarefa'), 'Estudar Multica{Enter}')
    unmount()

    render(<App />)

    const items = within(screen.getByRole('list', { name: 'Tarefas' })).getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Estudar Multica')
    expect(items[0]).toHaveTextContent('Pendente')
  })
})

describe('Dados no localStorage ao abrir', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('abrir com dado corrompido: lista vazia e erro registrado no console', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    localStorage.setItem('listaja:tasks', '{not json')

    render(<App />)

    expect(screen.getByText('Nenhuma tarefa ainda.')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Tarefas' })).not.toBeInTheDocument()
    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining('listaja:tasks'),
      expect.any(SyntaxError),
    )
  })

  it('dado válido continua funcionando: mostra "Estudar Multica"', () => {
    const consoleError = vi.spyOn(console, 'error')
    localStorage.setItem(
      'listaja:tasks',
      JSON.stringify([{ id: 't1', title: 'Estudar Multica', done: false }]),
    )

    render(<App />)

    const items = within(screen.getByRole('list', { name: 'Tarefas' })).getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('Estudar Multica')
    expect(consoleError).not.toHaveBeenCalled()
  })
})

describe('Concluir, editar e remover tarefas', () => {
  function seed(...titles: string[]) {
    saveTasks(titles.map((title, i) => ({ id: `t${i}`, title, done: false })))
  }

  function items() {
    return within(screen.getByRole('list', { name: 'Tarefas' })).getAllByRole('listitem')
  }

  it('concluir tarefa: mostra "Estudar Multica" como concluída', async () => {
    const user = userEvent.setup()
    seed('Estudar Multica')
    render(<App />)
    expect(items()[0]).toHaveTextContent('Pendente')

    await user.click(screen.getByRole('checkbox', { name: 'Estudar Multica' }))

    expect(screen.getByRole('checkbox', { name: 'Estudar Multica' })).toBeChecked()
    expect(items()[0]).toHaveTextContent('Concluída')
    expect(loadTasks()[0].done).toBe(true)
  })

  it('editar tarefa: altera o título e confirma', async () => {
    const user = userEvent.setup()
    seed('Estudar Multica')
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Editar "Estudar Multica"' }))
    const input = screen.getByLabelText('Editar tarefa')
    expect(input).toHaveValue('Estudar Multica')
    await user.clear(input)
    await user.type(input, 'Estudar Multica e Caveman{Enter}')

    expect(screen.queryByLabelText('Editar tarefa')).not.toBeInTheDocument()
    expect(items()).toHaveLength(1)
    expect(items()[0]).toHaveTextContent('Estudar Multica e Caveman')
    expect(loadTasks()[0].title).toBe('Estudar Multica e Caveman')
  })

  it('editar tarefa: título vazio é recusado com mensagem de erro', async () => {
    const user = userEvent.setup()
    seed('Estudar Multica')
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Editar "Estudar Multica"' }))
    const input = screen.getByLabelText('Editar tarefa')
    await user.clear(input)
    await user.type(input, '   ')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Digite um título para a tarefa.')
    expect(screen.getByLabelText('Editar tarefa')).toBeInTheDocument()
    expect(loadTasks()[0].title).toBe('Estudar Multica')

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(items()[0]).toHaveTextContent('Estudar Multica')
  })

  it('remover tarefa: some da lista e não volta ao recarregar', async () => {
    const user = userEvent.setup()
    seed('Estudar Multica', 'Outra tarefa')
    const { unmount } = render(<App />)

    await user.click(screen.getByRole('button', { name: 'Remover "Estudar Multica"' }))

    expect(items()).toHaveLength(1)
    expect(screen.queryByText('Estudar Multica')).not.toBeInTheDocument()
    unmount()

    render(<App />)
    expect(items()).toHaveLength(1)
    expect(items()[0]).toHaveTextContent('Outra tarefa')
    expect(screen.queryByText('Estudar Multica')).not.toBeInTheDocument()
  })
})
