/**
 * Testes para API de Serviços
 */

import { mockPrismaClient, mockService, resetPrismaMocks } from '../mocks/prisma'

// Mock do módulo prisma
jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: mockPrismaClient,
  prisma: mockPrismaClient,
}))

import { GET, POST } from '@/app/api/services/route'
import { NextRequest } from 'next/server'

describe('API /api/services', () => {
  beforeEach(() => {
    resetPrismaMocks()
  })

  describe('GET /api/services', () => {
    it('deve retornar lista de serviços com preços', async () => {
      const services = [mockService]
      mockPrismaClient.service.findMany.mockResolvedValue(services)

      const response = await GET()
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toHaveLength(1)
      expect(data[0].prices).toBeDefined()
      expect(mockPrismaClient.service.findMany).toHaveBeenCalledWith({
        include: { prices: true },
        orderBy: { name: 'asc' },
      })
    })

    it('deve retornar lista vazia se não houver serviços', async () => {
      mockPrismaClient.service.findMany.mockResolvedValue([])

      const response = await GET()
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toHaveLength(0)
    })
  })

  describe('POST /api/services', () => {
    it('deve criar um novo serviço com preços', async () => {
      const newService = {
        name: 'Manicure Gel',
        description: 'Manicure com verniz gel',
        category: 'Unhas',
        femalePrice: 20,
        malePrice: 20,
      }

      mockPrismaClient.service.create.mockResolvedValue({
        id: 'service-new',
        name: newService.name,
        description: newService.description,
        category: newService.category,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        prices: [
          { id: 'price-1', serviceId: 'service-new', gender: 'female', price: 20 },
          { id: 'price-2', serviceId: 'service-new', gender: 'male', price: 20 },
        ],
      })

      const request = new NextRequest('http://localhost:3000/api/services', {
        method: 'POST',
        body: JSON.stringify(newService),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(201)
      expect(data.name).toBe('Manicure Gel')
      expect(data.prices).toHaveLength(2)
      expect(mockPrismaClient.service.create).toHaveBeenCalledWith({
        data: {
          name: newService.name,
          description: newService.description,
          category: newService.category,
          prices: {
            create: [
              { gender: 'female', price: 20 },
              { gender: 'male', price: 20 },
            ],
          },
        },
        include: { prices: true },
      })
    })

    it('deve criar serviço com preços zero se não especificados', async () => {
      const serviceWithoutPrices = {
        name: 'Serviço Teste',
      }

      mockPrismaClient.service.create.mockResolvedValue({
        id: 'service-new',
        name: serviceWithoutPrices.name,
        description: null,
        category: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        prices: [
          { id: 'price-1', serviceId: 'service-new', gender: 'female', price: 0 },
          { id: 'price-2', serviceId: 'service-new', gender: 'male', price: 0 },
        ],
      })

      const request = new NextRequest('http://localhost:3000/api/services', {
        method: 'POST',
        body: JSON.stringify(serviceWithoutPrices),
      })

      const response = await POST(request)

      expect(response.status).toBe(201)
      expect(mockPrismaClient.service.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          prices: {
            create: [
              { gender: 'female', price: 0 },
              { gender: 'male', price: 0 },
            ],
          },
        }),
        include: { prices: true },
      })
    })
  })
})
