import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// GET - Listar transações
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const cashRegisterId = searchParams.get('cashRegisterId')

    const where: Record<string, unknown> = {}

    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }

    if (cashRegisterId) {
      where.cashRegisterId = cashRegisterId
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        client: true,
        service: true,
      },
      orderBy: { date: 'desc' },
    })

    return NextResponse.json(transactions)
  } catch (error) {
    console.error('Erro ao buscar transações:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar transações' },
      { status: 500 }
    )
  }
}

// POST - Criar nova transação
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { clientId, serviceId, amount, paymentMethod, notes, date, cashRegisterId } = body

    // Usar um userId padrão por enquanto (sem autenticação)
    const defaultUserId = await getOrCreateDefaultUser()

    const transaction = await prisma.transaction.create({
      data: {
        clientId,
        serviceId,
        userId: defaultUserId,
        cashRegisterId,
        amount: parseFloat(amount),
        paymentMethod,
        notes,
        date: date ? new Date(date) : new Date(),
      },
      include: {
        client: true,
        service: true,
      },
    })

    return NextResponse.json(transaction, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar transação:', error)
    return NextResponse.json(
      { error: 'Erro ao criar transação' },
      { status: 500 }
    )
  }
}

async function getOrCreateDefaultUser() {
  let user = await prisma.user.findFirst()
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: 'admin@pourfemme.pt',
        name: 'Administrador',
        password: 'admin123', // Em produção, usar hash
      },
    })
  }
  return user.id
}
