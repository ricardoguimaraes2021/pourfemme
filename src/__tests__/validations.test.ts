import {
  validateClient,
  validateService,
  validateTransaction,
  validateExpenseCategory,
  validateExpense,
  validateOpenCashRegister,
  validateCloseCashRegister,
} from '@/lib/validations'

describe('Validação de Cliente', () => {
  it('deve aceitar dados válidos de cliente', () => {
    const validClient = {
      name: 'Maria Silva',
      phone: '912345678',
      email: 'maria@email.com',
      gender: 'female',
      notes: 'Cliente VIP',
    }

    const result = validateClient(validClient)
    expect(result.success).toBe(true)
  })

  it('deve aceitar cliente sem campos opcionais', () => {
    const minimalClient = {
      name: 'João',
      gender: 'male',
    }

    const result = validateClient(minimalClient)
    expect(result.success).toBe(true)
  })

  it('deve rejeitar nome muito curto', () => {
    const invalidClient = {
      name: 'A',
      gender: 'female',
    }

    const result = validateClient(invalidClient)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('pelo menos 2 caracteres')
    }
  })

  it('deve rejeitar género inválido', () => {
    const invalidClient = {
      name: 'Maria',
      gender: 'outro',
    }

    const result = validateClient(invalidClient)
    expect(result.success).toBe(false)
  })

  it('deve rejeitar email inválido', () => {
    const invalidClient = {
      name: 'Maria',
      gender: 'female',
      email: 'email-invalido',
    }

    const result = validateClient(invalidClient)
    expect(result.success).toBe(false)
  })

  it('deve aceitar email vazio', () => {
    const clientEmptyEmail = {
      name: 'Maria',
      gender: 'female',
      email: '',
    }

    const result = validateClient(clientEmptyEmail)
    expect(result.success).toBe(true)
  })
})

describe('Validação de Serviço', () => {
  it('deve aceitar dados válidos de serviço', () => {
    const validService = {
      name: 'Depilação Cera - Pernas',
      description: 'Depilação completa das pernas',
      category: 'Depilação',
      femalePrice: 25,
      malePrice: 30,
    }

    const result = validateService(validService)
    expect(result.success).toBe(true)
  })

  it('deve aceitar serviço sem descrição e categoria', () => {
    const minimalService = {
      name: 'Manicure',
      femalePrice: 15,
      malePrice: 15,
    }

    const result = validateService(minimalService)
    expect(result.success).toBe(true)
  })

  it('deve rejeitar preço negativo feminino', () => {
    const invalidService = {
      name: 'Serviço',
      femalePrice: -10,
      malePrice: 20,
    }

    const result = validateService(invalidService)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('negativo')
    }
  })

  it('deve rejeitar preço negativo masculino', () => {
    const invalidService = {
      name: 'Serviço',
      femalePrice: 20,
      malePrice: -5,
    }

    const result = validateService(invalidService)
    expect(result.success).toBe(false)
  })

  it('deve aceitar preço zero', () => {
    const freeService = {
      name: 'Serviço Grátis',
      femalePrice: 0,
      malePrice: 0,
    }

    const result = validateService(freeService)
    expect(result.success).toBe(true)
  })
})

describe('Validação de Transação', () => {
  it('deve aceitar dados válidos de transação', () => {
    const validTransaction = {
      clientId: 'client-123',
      serviceId: 'service-456',
      amount: 50,
      paymentMethod: 'cash',
      notes: 'Atendimento normal',
    }

    const result = validateTransaction(validTransaction)
    expect(result.success).toBe(true)
  })

  it('deve aceitar pagamento MBWay', () => {
    const mbwayTransaction = {
      clientId: 'client-123',
      serviceId: 'service-456',
      amount: 30,
      paymentMethod: 'mbway',
    }

    const result = validateTransaction(mbwayTransaction)
    expect(result.success).toBe(true)
  })

  it('deve rejeitar clientId vazio', () => {
    const invalidTransaction = {
      clientId: '',
      serviceId: 'service-456',
      amount: 50,
      paymentMethod: 'cash',
    }

    const result = validateTransaction(invalidTransaction)
    expect(result.success).toBe(false)
  })

  it('deve rejeitar serviceId vazio', () => {
    const invalidTransaction = {
      clientId: 'client-123',
      serviceId: '',
      amount: 50,
      paymentMethod: 'cash',
    }

    const result = validateTransaction(invalidTransaction)
    expect(result.success).toBe(false)
  })

  it('deve rejeitar método de pagamento inválido', () => {
    const invalidTransaction = {
      clientId: 'client-123',
      serviceId: 'service-456',
      amount: 50,
      paymentMethod: 'cartao',
    }

    const result = validateTransaction(invalidTransaction)
    expect(result.success).toBe(false)
  })

  it('deve rejeitar valor negativo', () => {
    const invalidTransaction = {
      clientId: 'client-123',
      serviceId: 'service-456',
      amount: -10,
      paymentMethod: 'cash',
    }

    const result = validateTransaction(invalidTransaction)
    expect(result.success).toBe(false)
  })
})

describe('Validação de Categoria de Despesa', () => {
  it('deve aceitar categoria válida', () => {
    const validCategory = {
      name: 'Aluguer',
      description: 'Aluguer mensal do espaço',
      isFixed: true,
    }

    const result = validateExpenseCategory(validCategory)
    expect(result.success).toBe(true)
  })

  it('deve aceitar categoria sem descrição', () => {
    const minimalCategory = {
      name: 'Material',
    }

    const result = validateExpenseCategory(minimalCategory)
    expect(result.success).toBe(true)
  })

  it('deve usar isFixed=false por defeito', () => {
    const categoryWithoutFixed = {
      name: 'Outros',
    }

    const result = validateExpenseCategory(categoryWithoutFixed)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.isFixed).toBe(false)
    }
  })

  it('deve rejeitar nome muito curto', () => {
    const invalidCategory = {
      name: 'A',
    }

    const result = validateExpenseCategory(invalidCategory)
    expect(result.success).toBe(false)
  })
})

describe('Validação de Despesa', () => {
  it('deve aceitar despesa válida', () => {
    const validExpense = {
      categoryId: 'category-123',
      amount: 500,
      description: 'Aluguer de Janeiro',
      date: '2026-01-15',
    }

    const result = validateExpense(validExpense)
    expect(result.success).toBe(true)
  })

  it('deve aceitar despesa sem descrição', () => {
    const minimalExpense = {
      categoryId: 'category-123',
      amount: 100,
    }

    const result = validateExpense(minimalExpense)
    expect(result.success).toBe(true)
  })

  it('deve rejeitar valor zero', () => {
    const zeroExpense = {
      categoryId: 'category-123',
      amount: 0,
    }

    const result = validateExpense(zeroExpense)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('maior que zero')
    }
  })

  it('deve rejeitar valor negativo', () => {
    const negativeExpense = {
      categoryId: 'category-123',
      amount: -50,
    }

    const result = validateExpense(negativeExpense)
    expect(result.success).toBe(false)
  })

  it('deve rejeitar categoryId vazio', () => {
    const invalidExpense = {
      categoryId: '',
      amount: 100,
    }

    const result = validateExpense(invalidExpense)
    expect(result.success).toBe(false)
  })
})

describe('Validação de Abertura de Caixa', () => {
  it('deve aceitar abertura válida', () => {
    const validOpen = {
      initialAmount: 100,
      notes: 'Início do dia',
    }

    const result = validateOpenCashRegister(validOpen)
    expect(result.success).toBe(true)
  })

  it('deve aceitar abertura sem valor inicial', () => {
    const noInitialAmount = {
      notes: 'Sem fundo',
    }

    const result = validateOpenCashRegister(noInitialAmount)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.initialAmount).toBe(0)
    }
  })

  it('deve aceitar abertura vazia', () => {
    const emptyOpen = {}

    const result = validateOpenCashRegister(emptyOpen)
    expect(result.success).toBe(true)
  })

  it('deve rejeitar valor inicial negativo', () => {
    const negativeOpen = {
      initialAmount: -50,
    }

    const result = validateOpenCashRegister(negativeOpen)
    expect(result.success).toBe(false)
  })
})

describe('Validação de Fecho de Caixa', () => {
  it('deve aceitar fecho válido', () => {
    const validClose = {
      actualAmount: 500,
      notes: 'Tudo conferido',
    }

    const result = validateCloseCashRegister(validClose)
    expect(result.success).toBe(true)
  })

  it('deve aceitar fecho sem notas', () => {
    const closeWithoutNotes = {
      actualAmount: 300,
    }

    const result = validateCloseCashRegister(closeWithoutNotes)
    expect(result.success).toBe(true)
  })

  it('deve aceitar valor zero', () => {
    const zeroClose = {
      actualAmount: 0,
    }

    const result = validateCloseCashRegister(zeroClose)
    expect(result.success).toBe(true)
  })

  it('deve rejeitar valor negativo', () => {
    const negativeClose = {
      actualAmount: -100,
    }

    const result = validateCloseCashRegister(negativeClose)
    expect(result.success).toBe(false)
  })

  it('deve rejeitar sem valor', () => {
    const noAmount = {
      notes: 'Notas apenas',
    }

    const result = validateCloseCashRegister(noAmount)
    expect(result.success).toBe(false)
  })
})
