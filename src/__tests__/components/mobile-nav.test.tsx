/**
 * Testes para componente MobileNav
 */

import { render, screen, fireEvent } from '@testing-library/react'
import { MobileNav } from '@/components/mobile-nav'

describe('MobileNav', () => {
  it('deve renderizar o logo no header', () => {
    render(<MobileNav />)
    
    expect(screen.getByText('PourFemme')).toBeInTheDocument()
  })

  it('deve renderizar o botão de menu', () => {
    render(<MobileNav />)
    
    expect(screen.getByRole('button', { name: /abrir menu/i })).toBeInTheDocument()
  })

  it('deve abrir o menu quando o botão é clicado', async () => {
    render(<MobileNav />)
    
    const menuButton = screen.getByRole('button', { name: /abrir menu/i })
    fireEvent.click(menuButton)
    
    // Após abrir, os links de navegação devem estar visíveis
    // O Sheet do shadcn usa portal, então precisamos verificar se o conteúdo foi renderizado
    expect(await screen.findByText('Dashboard')).toBeInTheDocument()
  })

  it('deve ter classe lg:hidden para esconder em desktop', () => {
    render(<MobileNav />)
    
    const container = screen.getByText('PourFemme').closest('div.lg\\:hidden')
    expect(container).toBeInTheDocument()
  })
})
