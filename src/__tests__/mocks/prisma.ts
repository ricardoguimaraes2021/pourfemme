// Mock do Prisma Client para testes
export const mockPrismaClient = {
  user: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    upsert: jest.fn(),
  },
  client: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  service: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  servicePrice: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    upsert: jest.fn(),
  },
  transaction: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  expense: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    groupBy: jest.fn(),
  },
  expenseCategory: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    upsert: jest.fn(),
  },
  cashRegister: {
    findFirst: jest.fn(),
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
}

// Reset todos os mocks
export function resetPrismaMocks() {
  Object.values(mockPrismaClient).forEach((model) => {
    Object.values(model).forEach((method) => {
      if (typeof method === 'function' && 'mockReset' in method) {
        (method as jest.Mock).mockReset()
      }
    })
  })
}

// Dados de teste
export const mockUser = {
  id: 'user-1',
  email: 'admin@pourfemme.pt',
  name: 'Admin',
  password: 'admin123',
  createdAt: new Date(),
  updatedAt: new Date(),
}

export const mockClient = {
  id: 'client-1',
  name: 'Maria Silva',
  phone: '912345678',
  email: 'maria@email.com',
  gender: 'female',
  notes: null,
  createdAt: new Date(),
  updatedAt: new Date(),
}

export const mockService = {
  id: 'service-1',
  name: 'Depilação Cera - Pernas',
  description: 'Depilação completa',
  category: 'Depilação',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  prices: [
    { id: 'price-1', serviceId: 'service-1', gender: 'female', price: 25 },
    { id: 'price-2', serviceId: 'service-1', gender: 'male', price: 30 },
  ],
}

export const mockExpenseCategory = {
  id: 'category-1',
  name: 'Aluguer',
  description: 'Aluguer mensal',
  isFixed: true,
  createdAt: new Date(),
  updatedAt: new Date(),
}

export const mockExpense = {
  id: 'expense-1',
  categoryId: 'category-1',
  userId: 'user-1',
  amount: 500,
  description: 'Aluguer Janeiro',
  date: new Date(),
  createdAt: new Date(),
  updatedAt: new Date(),
  category: mockExpenseCategory,
}

export const mockTransaction = {
  id: 'transaction-1',
  clientId: 'client-1',
  serviceId: 'service-1',
  userId: 'user-1',
  cashRegisterId: 'register-1',
  amount: 25,
  paymentMethod: 'cash',
  notes: null,
  date: new Date(),
  createdAt: new Date(),
  updatedAt: new Date(),
  client: mockClient,
  service: { id: 'service-1', name: 'Depilação Cera - Pernas' },
}

export const mockCashRegister = {
  id: 'register-1',
  userId: 'user-1',
  openedAt: new Date(),
  closedAt: null,
  initialAmount: 100,
  expectedAmount: null,
  actualAmount: null,
  cashTotal: null,
  mbwayTotal: null,
  discrepancy: null,
  notes: null,
  status: 'open',
  createdAt: new Date(),
  updatedAt: new Date(),
  transactions: [],
}
