/**
 * Testes para página Dashboard
 */

import { render, screen, waitFor } from '@testing-library/react'
import DashboardPage from '@/app/page'

// Mock do fetch
const mockStats = {
  totalRevenue: 1500,
  totalExpenses: 500,
  netProfit: 1000,
  clientsServed: 25,
  cashTotal: 900,
  mbwayTotal: 600,
  transactionCount: 30,
  revenueByDay: [
    { date: '2026-01-15', amount: 200 },
    { date: '2026-01-16', amount: 350 },
  ],
  popularServices: [
    { name: 'Depilação Cera', count: 15 },
    { name: 'Manicure', count: 10 },
  ],
  expensesByCategory: [
    { category: 'Aluguer', amount: 300 },
    { category: 'Material', amount: 200 },
  ],
}

describe('Dashboard Page', () => {
  beforeEach(() => {
    // Reset fetch mock
    ;(global.fetch as jest.Mock).mockReset()
  })

  it('deve mostrar loading inicialmente', () => {
    ;(global.fetch as jest.Mock).mockImplementation(() => 
      new Promise(() => {}) // Never resolves
    )

    render(<DashboardPage />)
    
    // Deve mostrar spinner de loading
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
  })

  it('deve renderizar estatísticas após carregar dados', async () => {
    ;(global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('/api/stats')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockStats),
        })
      }
      if (url.includes('/api/cash-register')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(null),
        })
      }
      return Promise.reject(new Error('Unknown URL'))
    })

    render(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument()
    })

    // Verificar se os cards de estatísticas são renderizados
    await waitFor(() => {
      expect(screen.getByText('Receita Total')).toBeInTheDocument()
      expect(screen.getByText('Despesas')).toBeInTheDocument()
      expect(screen.getByText('Lucro Líquido')).toBeInTheDocument()
      expect(screen.getByText('Clientes Atendidos')).toBeInTheDocument()
    })
  })

  it('deve mostrar ações rápidas', async () => {
    ;(global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('/api/stats')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockStats),
        })
      }
      if (url.includes('/api/cash-register')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(null),
        })
      }
      return Promise.reject(new Error('Unknown URL'))
    })

    render(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText('Ações Rápidas')).toBeInTheDocument()
    })

    // Verificar botões de ações rápidas
    expect(screen.getByText('Novo Atendimento')).toBeInTheDocument()
    expect(screen.getByText('Novo Cliente')).toBeInTheDocument()
    expect(screen.getByText('Nova Despesa')).toBeInTheDocument()
    expect(screen.getByText('Gerir Caixa')).toBeInTheDocument()
  })

  it('deve mostrar badge de caixa fechado quando não há caixa aberto', async () => {
    ;(global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('/api/stats')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockStats),
        })
      }
      if (url.includes('/api/cash-register')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(null),
        })
      }
      return Promise.reject(new Error('Unknown URL'))
    })

    render(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText('Caixa Fechado')).toBeInTheDocument()
    })
  })

  it('deve mostrar badge de caixa aberto quando há caixa aberto', async () => {
    ;(global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('/api/stats')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockStats),
        })
      }
      if (url.includes('/api/cash-register')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ id: 'register-1', status: 'open' }),
        })
      }
      return Promise.reject(new Error('Unknown URL'))
    })

    render(<DashboardPage />)

    await waitFor(() => {
      expect(screen.getByText('Caixa Aberto')).toBeInTheDocument()
    })
  })
})
