/**
 * Testes para página de Caixa
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import CaixaPage from '@/app/caixa/page'

const mockOpenRegister = {
  id: 'register-1',
  userId: 'user-1',
  openedAt: '2026-01-17T09:00:00Z',
  closedAt: null,
  initialAmount: 100,
  expectedAmount: null,
  actualAmount: null,
  cashTotal: null,
  mbwayTotal: null,
  discrepancy: null,
  status: 'open',
  transactions: [
    {
      id: 'trans-1',
      amount: 50,
      paymentMethod: 'cash',
      date: '2026-01-17T10:00:00Z',
      client: { name: 'Maria' },
      service: { name: 'Manicure' },
    },
    {
      id: 'trans-2',
      amount: 30,
      paymentMethod: 'mbway',
      date: '2026-01-17T11:00:00Z',
      client: { name: 'Ana' },
      service: { name: 'Pedicure' },
    },
  ],
}

const mockClosedRegisters = [
  {
    id: 'register-old',
    openedAt: '2026-01-16T09:00:00Z',
    closedAt: '2026-01-16T18:00:00Z',
    status: 'closed',
    cashTotal: 200,
    mbwayTotal: 150,
    discrepancy: 0,
  },
]

describe('Caixa Page - Caixa Fechado', () => {
  beforeEach(() => {
    ;(global.fetch as jest.Mock).mockReset()
    ;(global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('current=true')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(null),
        })
      }
      if (url.includes('/api/cash-register')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockClosedRegisters),
        })
      }
      return Promise.reject(new Error('Unknown URL'))
    })
  })

  it('deve mostrar título da página', async () => {
    render(<CaixaPage />)

    await waitFor(() => {
      expect(screen.getByText('Caixa')).toBeInTheDocument()
    })
  })

  it('deve mostrar badge Caixa Fechado', async () => {
    render(<CaixaPage />)

    await waitFor(() => {
      // O badge pode estar no header ou no card
      const closedBadges = screen.getAllByText(/Caixa Fechado/i)
      expect(closedBadges.length).toBeGreaterThan(0)
    })
  })

  it('deve mostrar botão para abrir caixa', async () => {
    render(<CaixaPage />)

    await waitFor(() => {
      expect(screen.getByText('Abrir Caixa')).toBeInTheDocument()
    })
  })

  it('deve abrir diálogo ao clicar em Abrir Caixa', async () => {
    render(<CaixaPage />)

    await waitFor(() => {
      expect(screen.getByText('Abrir Caixa')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText('Abrir Caixa'))

    await waitFor(() => {
      expect(screen.getByLabelText(/fundo de caixa/i)).toBeInTheDocument()
    })
  })
})

describe('Caixa Page - Caixa Aberto', () => {
  beforeEach(() => {
    ;(global.fetch as jest.Mock).mockReset()
    ;(global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('current=true')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockOpenRegister),
        })
      }
      if (url.includes('/api/cash-register')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([]),
        })
      }
      return Promise.reject(new Error('Unknown URL'))
    })
  })

  it('deve mostrar badge Caixa Aberto', async () => {
    render(<CaixaPage />)

    await waitFor(() => {
      const openBadges = screen.getAllByText(/Caixa Aberto/i)
      expect(openBadges.length).toBeGreaterThan(0)
    })
  })

  it('deve mostrar informação do caixa em funcionamento', async () => {
    render(<CaixaPage />)

    await waitFor(() => {
      expect(screen.getByText('Caixa em Funcionamento')).toBeInTheDocument()
    })
  })

  it('deve mostrar botão de fechar caixa', async () => {
    render(<CaixaPage />)

    await waitFor(() => {
      expect(screen.getByText('Fechar Caixa')).toBeInTheDocument()
    })
  })

  it('deve mostrar resumo de vendas', async () => {
    render(<CaixaPage />)

    await waitFor(() => {
      expect(screen.getByText('Fundo de Caixa')).toBeInTheDocument()
      expect(screen.getByText('Vendas Dinheiro')).toBeInTheDocument()
      expect(screen.getByText('Vendas MBWay')).toBeInTheDocument()
    })
  })

  it('deve mostrar transações do dia', async () => {
    render(<CaixaPage />)

    await waitFor(() => {
      expect(screen.getByText('Transações de Hoje')).toBeInTheDocument()
      expect(screen.getByText('Maria')).toBeInTheDocument()
      expect(screen.getByText('Manicure')).toBeInTheDocument()
    })
  })

  it('deve abrir diálogo de fecho ao clicar em Fechar Caixa', async () => {
    render(<CaixaPage />)

    await waitFor(() => {
      expect(screen.getByText('Fechar Caixa')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText('Fechar Caixa'))

    await waitFor(() => {
      expect(screen.getByLabelText(/dinheiro contado/i)).toBeInTheDocument()
    })
  })
})

describe('Caixa Page - Histórico', () => {
  beforeEach(() => {
    ;(global.fetch as jest.Mock).mockReset()
    ;(global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('current=true')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(null),
        })
      }
      if (url.includes('/api/cash-register')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockClosedRegisters),
        })
      }
      return Promise.reject(new Error('Unknown URL'))
    })
  })

  it('deve mostrar histórico de caixas fechados', async () => {
    render(<CaixaPage />)

    await waitFor(() => {
      expect(screen.getByText('Histórico de Caixas')).toBeInTheDocument()
    })
  })
})
