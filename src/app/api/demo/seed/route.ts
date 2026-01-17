import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { subDays, setHours, setMinutes } from 'date-fns'

// POST - Popular base de dados com dados de demonstração
export async function POST() {
  try {
    // 1. Criar utilizador
    const user = await prisma.user.upsert({
      where: { email: 'admin@pourfemme.pt' },
      update: {},
      create: {
        email: 'admin@pourfemme.pt',
        name: 'Sofia Mendes',
        password: 'admin123',
      },
    })

    // 2. Criar categorias de despesas
    const expenseCategories = [
      { name: 'Aluguer do Espaço', description: 'Renda mensal do local', isFixed: true },
      { name: 'Aluguer de Equipamento', description: 'Aluguer da máquina de laser', isFixed: true },
      { name: 'Licenças', description: 'Licenças e autorizações', isFixed: true },
      { name: 'Formações', description: 'Cursos e formações profissionais', isFixed: false },
      { name: 'Material Consumível', description: 'Ceras, vernizes, cremes, etc.', isFixed: false },
      { name: 'Utilidades', description: 'Água, luz, internet', isFixed: true },
      { name: 'Marketing', description: 'Publicidade e redes sociais', isFixed: false },
      { name: 'Manutenção', description: 'Reparações e manutenção do espaço', isFixed: false },
    ]

    const createdCategories: Record<string, string> = {}
    for (const cat of expenseCategories) {
      const category = await prisma.expenseCategory.upsert({
        where: { name: cat.name },
        update: {},
        create: cat,
      })
      createdCategories[cat.name] = category.id
    }

    // 3. Criar serviços com preços
    const services = [
      { name: 'Depilação Cera - Pernas Completas', category: 'Depilação', femalePrice: 25, malePrice: 30 },
      { name: 'Depilação Cera - Meias Pernas', category: 'Depilação', femalePrice: 15, malePrice: 18 },
      { name: 'Depilação Cera - Axilas', category: 'Depilação', femalePrice: 8, malePrice: 10 },
      { name: 'Depilação Cera - Virilha Completa', category: 'Depilação', femalePrice: 15, malePrice: 18 },
      { name: 'Depilação Cera - Buço', category: 'Depilação', femalePrice: 5, malePrice: 6 },
      { name: 'Depilação Cera - Sobrancelhas', category: 'Depilação', femalePrice: 6, malePrice: 7 },
      { name: 'Depilação Laser - Pernas Completas', category: 'Depilação Laser', femalePrice: 120, malePrice: 150 },
      { name: 'Depilação Laser - Axilas', category: 'Depilação Laser', femalePrice: 50, malePrice: 60 },
      { name: 'Depilação Laser - Virilha', category: 'Depilação Laser', femalePrice: 70, malePrice: 85 },
      { name: 'Depilação Laser - Buço', category: 'Depilação Laser', femalePrice: 35, malePrice: 40 },
      { name: 'Manicure Simples', category: 'Unhas', femalePrice: 12, malePrice: 12 },
      { name: 'Manicure com Verniz Gel', category: 'Unhas', femalePrice: 22, malePrice: 22 },
      { name: 'Pedicure Simples', category: 'Unhas', femalePrice: 18, malePrice: 18 },
      { name: 'Pedicure com Verniz Gel', category: 'Unhas', femalePrice: 28, malePrice: 28 },
      { name: 'Extensões de Unhas - Gel', category: 'Unhas', femalePrice: 45, malePrice: 45 },
      { name: 'Design de Sobrancelhas', category: 'Sobrancelhas', femalePrice: 12, malePrice: 15 },
      { name: 'Coloração de Sobrancelhas', category: 'Sobrancelhas', femalePrice: 10, malePrice: 12 },
      { name: 'Laminação de Sobrancelhas', category: 'Sobrancelhas', femalePrice: 40, malePrice: 45 },
      { name: 'Maquilhagem Social', category: 'Maquilhagem', femalePrice: 40, malePrice: 40 },
      { name: 'Maquilhagem Noiva', category: 'Maquilhagem', femalePrice: 90, malePrice: 90 },
      { name: 'Limpeza de Pele Profunda', category: 'Tratamentos Rosto', femalePrice: 55, malePrice: 60 },
      { name: 'Hidratação Facial', category: 'Tratamentos Rosto', femalePrice: 45, malePrice: 50 },
      { name: 'Massagem Relaxante 30min', category: 'Massagens', femalePrice: 35, malePrice: 40 },
      { name: 'Massagem Relaxante 60min', category: 'Massagens', femalePrice: 55, malePrice: 60 },
    ]

    const createdServices: Record<string, { id: string; femalePrice: number; malePrice: number }> = {}
    for (const service of services) {
      const existingService = await prisma.service.findFirst({
        where: { name: service.name },
      })

      if (!existingService) {
        const created = await prisma.service.create({
          data: {
            name: service.name,
            category: service.category,
            prices: {
              create: [
                { gender: 'female', price: service.femalePrice },
                { gender: 'male', price: service.malePrice },
              ],
            },
          },
        })
        createdServices[service.name] = { 
          id: created.id, 
          femalePrice: service.femalePrice, 
          malePrice: service.malePrice 
        }
      } else {
        createdServices[service.name] = { 
          id: existingService.id, 
          femalePrice: service.femalePrice, 
          malePrice: service.malePrice 
        }
      }
    }

    // 4. Criar clientes de demonstração
    const clients = [
      { name: 'Ana Rodrigues', phone: '912345678', email: 'ana.rodrigues@email.com', gender: 'female', notes: 'Cliente frequente, prefere horário da manhã' },
      { name: 'Beatriz Costa', phone: '923456789', email: 'beatriz.costa@email.com', gender: 'female', notes: 'Alérgica a alguns produtos' },
      { name: 'Carla Ferreira', phone: '934567890', email: 'carla.f@email.com', gender: 'female', notes: null },
      { name: 'Diana Santos', phone: '945678901', email: 'diana.santos@email.com', gender: 'female', notes: 'Noiva - casamento em Junho' },
      { name: 'Eva Martins', phone: '956789012', email: 'eva.m@email.com', gender: 'female', notes: 'Pacote mensal de manicure' },
      { name: 'Filipa Oliveira', phone: '967890123', email: 'filipa.o@email.com', gender: 'female', notes: null },
      { name: 'Gabriela Pereira', phone: '978901234', email: 'gabi.pereira@email.com', gender: 'female', notes: 'Tratamento de laser em curso' },
      { name: 'Helena Sousa', phone: '989012345', email: 'helena.s@email.com', gender: 'female', notes: null },
      { name: 'Inês Almeida', phone: '911234567', email: 'ines.almeida@email.com', gender: 'female', notes: 'Pele sensível' },
      { name: 'Joana Silva', phone: '922345678', email: 'joana.silva@email.com', gender: 'female', notes: null },
      { name: 'Miguel Fernandes', phone: '933456789', email: 'miguel.f@email.com', gender: 'male', notes: 'Depilação a laser - costas' },
      { name: 'Nuno Ribeiro', phone: '944567890', email: 'nuno.r@email.com', gender: 'male', notes: null },
      { name: 'Pedro Gomes', phone: '955678901', email: 'pedro.gomes@email.com', gender: 'male', notes: 'Massagem mensal' },
      { name: 'Rita Lopes', phone: '966789012', email: 'rita.lopes@email.com', gender: 'female', notes: 'Extensões de unhas' },
      { name: 'Sara Carvalho', phone: '977890123', email: 'sara.c@email.com', gender: 'female', notes: null },
    ]

    const createdClients: Array<{ id: string; gender: string; name: string }> = []
    for (const client of clients) {
      const created = await prisma.client.upsert({
        where: { id: client.email }, // Usar email como identificador único para upsert
        update: {},
        create: client,
      })
      createdClients.push({ id: created.id, gender: created.gender, name: created.name })
    }

    // 5. Criar despesas dos últimos 30 dias
    const now = new Date()
    const expensesData = [
      // Despesas fixas do mês
      { category: 'Aluguer do Espaço', amount: 450, description: 'Renda Janeiro', daysAgo: 25 },
      { category: 'Aluguer de Equipamento', amount: 150, description: 'Aluguer máquina laser', daysAgo: 25 },
      { category: 'Utilidades', amount: 85, description: 'Electricidade', daysAgo: 20 },
      { category: 'Utilidades', amount: 35, description: 'Água', daysAgo: 20 },
      { category: 'Utilidades', amount: 40, description: 'Internet', daysAgo: 20 },
      // Despesas variáveis
      { category: 'Material Consumível', amount: 120, description: 'Ceras e bandas', daysAgo: 15 },
      { category: 'Material Consumível', amount: 85, description: 'Vernizes gel', daysAgo: 12 },
      { category: 'Material Consumível', amount: 45, description: 'Cremes e óleos', daysAgo: 8 },
      { category: 'Material Consumível', amount: 35, description: 'Algodão e consumíveis', daysAgo: 5 },
      { category: 'Marketing', amount: 50, description: 'Promoção Instagram', daysAgo: 18 },
      { category: 'Formações', amount: 180, description: 'Workshop novas técnicas unhas', daysAgo: 10 },
      { category: 'Manutenção', amount: 65, description: 'Reparação ar condicionado', daysAgo: 7 },
    ]

    for (const expense of expensesData) {
      await prisma.expense.create({
        data: {
          categoryId: createdCategories[expense.category],
          userId: user.id,
          amount: expense.amount,
          description: expense.description,
          date: subDays(now, expense.daysAgo),
        },
      })
    }

    // 6. Criar transações dos últimos 14 dias
    const serviceNames = Object.keys(createdServices)
    const paymentMethods = ['cash', 'mbway']
    
    // Gerar transações realistas para os últimos 14 dias
    for (let daysAgo = 13; daysAgo >= 0; daysAgo--) {
      const dayDate = subDays(now, daysAgo)
      const isWeekend = dayDate.getDay() === 0 || dayDate.getDay() === 6
      
      // Menos clientes ao fim de semana, mais durante a semana
      const numTransactions = isWeekend ? Math.floor(Math.random() * 4) + 2 : Math.floor(Math.random() * 6) + 4
      
      for (let i = 0; i < numTransactions; i++) {
        const client = createdClients[Math.floor(Math.random() * createdClients.length)]
        const serviceName = serviceNames[Math.floor(Math.random() * serviceNames.length)]
        const service = createdServices[serviceName]
        const price = client.gender === 'female' ? service.femalePrice : service.malePrice
        const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)]
        
        // Horário entre 9h e 19h
        const hour = Math.floor(Math.random() * 10) + 9
        const minute = Math.floor(Math.random() * 4) * 15 // 0, 15, 30, 45
        const transactionDate = setMinutes(setHours(dayDate, hour), minute)
        
        await prisma.transaction.create({
          data: {
            clientId: client.id,
            serviceId: service.id,
            userId: user.id,
            amount: price,
            paymentMethod,
            date: transactionDate,
          },
        })
      }
    }

    // 7. Criar alguns registos de caixa fechados (histórico)
    for (let daysAgo = 13; daysAgo >= 1; daysAgo--) {
      const dayDate = subDays(now, daysAgo)
      
      // Buscar transações desse dia
      const startOfDay = setHours(setMinutes(dayDate, 0), 0)
      const endOfDay = setHours(setMinutes(dayDate, 59), 23)
      
      const dayTransactions = await prisma.transaction.findMany({
        where: {
          date: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },
      })

      if (dayTransactions.length > 0) {
        const cashTotal = dayTransactions
          .filter(t => t.paymentMethod === 'cash')
          .reduce((sum, t) => sum + t.amount, 0)
        
        const mbwayTotal = dayTransactions
          .filter(t => t.paymentMethod === 'mbway')
          .reduce((sum, t) => sum + t.amount, 0)

        const initialAmount = 50 // Fundo de caixa fixo
        const expectedAmount = initialAmount + cashTotal

        await prisma.cashRegister.create({
          data: {
            userId: user.id,
            openedAt: setHours(setMinutes(dayDate, 0), 9),
            closedAt: setHours(setMinutes(dayDate, 0), 19),
            initialAmount,
            expectedAmount,
            actualAmount: expectedAmount, // Sem discrepâncias
            cashTotal,
            mbwayTotal,
            discrepancy: 0,
            status: 'closed',
          },
        })
      }
    }

    return NextResponse.json({
      message: 'Dados de demonstração criados com sucesso!',
      summary: {
        clientes: createdClients.length,
        servicos: Object.keys(createdServices).length,
        categoriasDespesas: Object.keys(createdCategories).length,
        despesas: expensesData.length,
      },
    })
  } catch (error) {
    console.error('Erro ao criar dados de demonstração:', error)
    return NextResponse.json(
      { error: 'Erro ao criar dados de demonstração' },
      { status: 500 }
    )
  }
}
