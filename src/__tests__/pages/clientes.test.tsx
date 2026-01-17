/**
 * Testes para página de Clientes
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import ClientesPage from '@/app/clientes/page'

const mockClients = [
  {
    id: 'client-1',
    name: 'Maria Silva',
    phone: '912345678',
    email: 'maria@email.com',
    gender: 'female',
    notes: null,
    createdAt: '2026-01-15T10:00:00Z',
  },
  {
    id: 'client-2',
    name: 'João Costa',
    phone: '923456789',
    email: 'joao@email.com',
    gender: 'male',
    notes: 'Cliente frequente',
    createdAt: '2026-01-14T09:00:00Z',
  },
]

describe('Clientes Page', () => {
  beforeEach(() => {
    ;(global.fetch as jest.Mock).mockReset()
    ;(global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('/api/clients')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockClients),
        })
      }
      return Promise.reject(new Error('Unknown URL'))
    })
  })

  it('deve mostrar título da página', async () => {
    render(<ClientesPage />)

    await waitFor(() => {
      expect(screen.getByText('Clientes')).toBeInTheDocument()
    })
  })

  it('deve mostrar campo de pesquisa', async () => {
    render(<ClientesPage />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/pesquisar/i)).toBeInTheDocument()
    })
  })

  it('deve mostrar botão de novo cliente', async () => {
    render(<ClientesPage />)

    await waitFor(() => {
      expect(screen.getByText('Novo Cliente')).toBeInTheDocument()
    })
  })

  it('deve renderizar lista de clientes', async () => {
    render(<ClientesPage />)

    await waitFor(() => {
      expect(screen.getByText('Maria Silva')).toBeInTheDocument()
      expect(screen.getByText('João Costa')).toBeInTheDocument()
    })
  })

  it('deve mostrar badge de género', async () => {
    render(<ClientesPage />)

    await waitFor(() => {
      // Procurar badges F e M
      const badges = screen.getAllByText(/^[FM]$/)
      expect(badges.length).toBeGreaterThan(0)
    })
  })

  it('deve ter botão de Novo Cliente clicável', async () => {
    render(<ClientesPage />)

    await waitFor(() => {
      expect(screen.getByText('Novo Cliente')).toBeInTheDocument()
    })

    const button = screen.getByText('Novo Cliente')
    expect(button).not.toBeDisabled()
  })

  it('deve mostrar mensagem quando não há clientes', async () => {
    ;(global.fetch as jest.Mock).mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      })
    )

    render(<ClientesPage />)

    await waitFor(() => {
      expect(screen.getByText(/nenhum cliente/i)).toBeInTheDocument()
    })
  })
})

describe('Clientes Page - Pesquisa', () => {
  beforeEach(() => {
    ;(global.fetch as jest.Mock).mockReset()
  })

  it('deve pesquisar clientes ao submeter formulário', async () => {
    ;(global.fetch as jest.Mock).mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockClients),
      })
    )

    render(<ClientesPage />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText(/pesquisar/i)).toBeInTheDocument()
    })

    const searchInput = screen.getByPlaceholderText(/pesquisar/i)
    fireEvent.change(searchInput, { target: { value: 'Maria' } })
    fireEvent.click(screen.getByText('Pesquisar'))

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('search=Maria')
      )
    })
  })
})
