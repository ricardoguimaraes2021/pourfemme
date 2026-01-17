/**
 * Testes para API de Clientes
 */

import { mockPrismaClient, mockClient, resetPrismaMocks } from '../mocks/prisma'

// Mock do módulo prisma
jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: mockPrismaClient,
  prisma: mockPrismaClient,
}))

// Importar após o mock
import { GET, POST } from '@/app/api/clients/route'
import { NextRequest } from 'next/server'

describe('API /api/clients', () => {
  beforeEach(() => {
    resetPrismaMocks()
  })

  describe('GET /api/clients', () => {
    it('deve retornar lista de clientes', async () => {
      const clients = [mockClient, { ...mockClient, id: 'client-2', name: 'João' }]
      mockPrismaClient.client.findMany.mockResolvedValue(clients)

      const request = new NextRequest('http://localhost:3000/api/clients')
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toHaveLength(2)
      expect(mockPrismaClient.client.findMany).toHaveBeenCalledWith({
        where: undefined,
        orderBy: { name: 'asc' },
      })
    })

    it('deve filtrar clientes por pesquisa', async () => {
      mockPrismaClient.client.findMany.mockResolvedValue([mockClient])

      const request = new NextRequest('http://localhost:3000/api/clients?search=Maria')
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(mockPrismaClient.client.findMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { name: { contains: 'Maria' } },
            { phone: { contains: 'Maria' } },
            { email: { contains: 'Maria' } },
          ],
        },
        orderBy: { name: 'asc' },
      })
    })

    it('deve retornar lista vazia se não houver clientes', async () => {
      mockPrismaClient.client.findMany.mockResolvedValue([])

      const request = new NextRequest('http://localhost:3000/api/clients')
      const response = await GET(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toHaveLength(0)
    })
  })

  describe('POST /api/clients', () => {
    it('deve criar um novo cliente', async () => {
      const newClient = {
        name: 'Ana Costa',
        phone: '923456789',
        email: 'ana@email.com',
        gender: 'female',
        notes: 'Nova cliente',
      }

      mockPrismaClient.client.create.mockResolvedValue({
        id: 'client-new',
        ...newClient,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      const request = new NextRequest('http://localhost:3000/api/clients', {
        method: 'POST',
        body: JSON.stringify(newClient),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.name).toBe('Ana Costa')
      expect(mockPrismaClient.client.create).toHaveBeenCalledWith({
        data: {
          name: newClient.name,
          phone: newClient.phone,
          email: newClient.email,
          gender: newClient.gender,
          notes: newClient.notes,
        },
      })
    })

    it('deve criar cliente com género padrão feminino', async () => {
      const minimalClient = {
        name: 'Sofia',
      }

      mockPrismaClient.client.create.mockResolvedValue({
        id: 'client-new',
        ...minimalClient,
        gender: 'female',
        phone: null,
        email: null,
        notes: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      })

      const request = new NextRequest('http://localhost:3000/api/clients', {
        method: 'POST',
        body: JSON.stringify(minimalClient),
      })

      const response = await POST(request)

      expect(response.status).toBe(201)
      expect(mockPrismaClient.client.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          gender: 'female',
        }),
      })
    })
  })
})

describe('API /api/clients/[id]', () => {
  beforeEach(() => {
    resetPrismaMocks()
  })

  // Nota: Para testar rotas dinâmicas, precisamos de importar e testar separadamente
  // devido à forma como Next.js estrutura as rotas
})
