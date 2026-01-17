/**
 * Testes para API de Caixa
 */

import { mockPrismaClient, mockCashRegister, mockUser, resetPrismaMocks } from '../mocks/prisma'

// Mock do módulo prisma
jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: mockPrismaClient,
  prisma: mockPrismaClient,
}))

import { GET, POST } from '@/app/api/cash-register/route'
import { NextRequest } from 'next/server'

describe('API /api/cash-register', () => {
  beforeEach(() => {
    resetPrismaMocks()
  })

  describe('GET /api/cash-register', () => {
    it('deve retornar caixa aberto atual', async () => {
      mockPrismaClient.cashRegister.findFirst.mockResolvedValue(mockCashRegister)

      const request = new NextRequest('http://localhost:3000/api/cash-register?current=true')
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.status).toBe('open')
      expect(mockPrismaClient.cashRegister.findFirst).toHaveBeenCalledWith({
        where: { status: 'open' },
        include: {
          transactions: {
            include: {
              client: true,
              service: true,
            },
          },
        },
      })
    })

    it('deve retornar null se não houver caixa aberto', async () => {
      mockPrismaClient.cashRegister.findFirst.mockResolvedValue(null)

      const request = new NextRequest('http://localhost:3000/api/cash-register?current=true')
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toBeNull()
    })

    it('deve retornar histórico de caixas', async () => {
      const registers = [
        mockCashRegister,
        { ...mockCashRegister, id: 'register-2', status: 'closed' },
      ]
      mockPrismaClient.cashRegister.findMany.mockResolvedValue(registers)

      const request = new NextRequest('http://localhost:3000/api/cash-register')
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toHaveLength(2)
    })
  })

  describe('POST /api/cash-register', () => {
    it('deve abrir novo caixa', async () => {
      mockPrismaClient.cashRegister.findFirst.mockResolvedValue(null) // Sem caixa aberto
      mockPrismaClient.user.findFirst.mockResolvedValue(mockUser)
      mockPrismaClient.cashRegister.create.mockResolvedValue({
        ...mockCashRegister,
        initialAmount: 50,
      })

      const request = new NextRequest('http://localhost:3000/api/cash-register', {
        method: 'POST',
        body: JSON.stringify({
          initialAmount: 50,
          notes: 'Início do turno',
        }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.initialAmount).toBe(50)
    })

    it('deve rejeitar se já existir caixa aberto', async () => {
      mockPrismaClient.cashRegister.findFirst.mockResolvedValue(mockCashRegister)

      const request = new NextRequest('http://localhost:3000/api/cash-register', {
        method: 'POST',
        body: JSON.stringify({
          initialAmount: 100,
        }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toContain('já existe')
    })

    it('deve rejeitar se não existir utilizador', async () => {
      mockPrismaClient.cashRegister.findFirst.mockResolvedValue(null)
      mockPrismaClient.user.findFirst.mockResolvedValue(null)

      const request = new NextRequest('http://localhost:3000/api/cash-register', {
        method: 'POST',
        body: JSON.stringify({
          initialAmount: 100,
        }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toContain('Utilizador')
    })
  })
})
