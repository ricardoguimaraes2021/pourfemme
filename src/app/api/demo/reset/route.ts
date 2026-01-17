import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// POST - Limpar toda a base de dados (reset para estado inicial)
export async function POST() {
  try {
    // Ordem importante devido às foreign keys
    // 1. Eliminar transações primeiro
    await prisma.transaction.deleteMany({})
    
    // 2. Eliminar registos de caixa
    await prisma.cashRegister.deleteMany({})
    
    // 3. Eliminar despesas
    await prisma.expense.deleteMany({})
    
    // 4. Eliminar categorias de despesas
    await prisma.expenseCategory.deleteMany({})
    
    // 5. Eliminar preços de serviços
    await prisma.servicePrice.deleteMany({})
    
    // 6. Eliminar serviços
    await prisma.service.deleteMany({})
    
    // 7. Eliminar clientes
    await prisma.client.deleteMany({})
    
    // 8. Eliminar utilizadores
    await prisma.user.deleteMany({})

    return NextResponse.json({
      message: 'Base de dados limpa com sucesso!',
      status: 'clean',
    })
  } catch (error) {
    console.error('Erro ao limpar base de dados:', error)
    return NextResponse.json(
      { error: 'Erro ao limpar base de dados' },
      { status: 500 }
    )
  }
}

// GET - Obter estatísticas da base de dados atual
export async function GET() {
  try {
    const [
      userCount,
      clientCount,
      serviceCount,
      transactionCount,
      expenseCount,
      categoryCount,
      cashRegisterCount,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.client.count(),
      prisma.service.count(),
      prisma.transaction.count(),
      prisma.expense.count(),
      prisma.expenseCategory.count(),
      prisma.cashRegister.count(),
    ])

    const isEmpty = 
      userCount === 0 &&
      clientCount === 0 &&
      serviceCount === 0 &&
      transactionCount === 0

    return NextResponse.json({
      isEmpty,
      stats: {
        utilizadores: userCount,
        clientes: clientCount,
        servicos: serviceCount,
        transacoes: transactionCount,
        despesas: expenseCount,
        categorias: categoryCount,
        registosCaixa: cashRegisterCount,
      },
    })
  } catch (error) {
    console.error('Erro ao obter estatísticas:', error)
    return NextResponse.json(
      { error: 'Erro ao obter estatísticas' },
      { status: 500 }
    )
  }
}
