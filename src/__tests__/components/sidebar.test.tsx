/**
 * Testes para componente Sidebar
 */

import { render, screen } from '@testing-library/react'
import { Sidebar } from '@/components/sidebar'

// Mock do usePathname
jest.mock('next/navigation', () => ({
  usePathname: () => '/',
}))

describe('Sidebar', () => {
  it('deve renderizar o logo', () => {
    render(<Sidebar />)
    
    expect(screen.getByText('PourFemme')).toBeInTheDocument()
    expect(screen.getByText('PF')).toBeInTheDocument()
  })

  it('deve renderizar todos os links de navegação', () => {
    render(<Sidebar />)
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
    expect(screen.getByText('Caixa')).toBeInTheDocument()
    expect(screen.getByText('Atendimentos')).toBeInTheDocument()
    expect(screen.getByText('Clientes')).toBeInTheDocument()
    expect(screen.getByText('Despesas')).toBeInTheDocument()
    expect(screen.getByText('Serviços')).toBeInTheDocument()
    expect(screen.getByText('Relatórios')).toBeInTheDocument()
    expect(screen.getByText('Configurações')).toBeInTheDocument()
  })

  it('deve ter o Dashboard como link ativo quando na página inicial', () => {
    render(<Sidebar />)
    
    const dashboardLink = screen.getByText('Dashboard').closest('a')
    expect(dashboardLink).toHaveAttribute('href', '/')
  })

  it('deve renderizar informação do utilizador no footer', () => {
    render(<Sidebar />)
    
    expect(screen.getByText('Utilizador')).toBeInTheDocument()
    expect(screen.getByText('Admin')).toBeInTheDocument()
  })

  it('deve ter links corretos para cada página', () => {
    render(<Sidebar />)
    
    expect(screen.getByText('Caixa').closest('a')).toHaveAttribute('href', '/caixa')
    expect(screen.getByText('Atendimentos').closest('a')).toHaveAttribute('href', '/atendimentos')
    expect(screen.getByText('Clientes').closest('a')).toHaveAttribute('href', '/clientes')
    expect(screen.getByText('Despesas').closest('a')).toHaveAttribute('href', '/despesas')
    expect(screen.getByText('Serviços').closest('a')).toHaveAttribute('href', '/servicos')
    expect(screen.getByText('Relatórios').closest('a')).toHaveAttribute('href', '/relatorios')
    expect(screen.getByText('Configurações').closest('a')).toHaveAttribute('href', '/configuracoes')
  })
})

describe('Sidebar - Estados de Navegação', () => {
  it('deve ter links para todas as páginas', () => {
    render(<Sidebar />)
    
    // Verificar que todos os links existem
    const links = ['/', '/caixa', '/atendimentos', '/clientes', '/despesas', '/servicos', '/relatorios', '/configuracoes']
    links.forEach(href => {
      const link = document.querySelector(`a[href="${href}"]`)
      expect(link).toBeInTheDocument()
    })
  })
})
