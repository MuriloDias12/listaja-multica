import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'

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

  it('ignora dados corrompidos no armazenamento', () => {
    localStorage.setItem('listaja:tasks', '{not json')
    render(<App />)
    expect(screen.getByText('Nenhuma tarefa ainda.')).toBeInTheDocument()
  })
})
