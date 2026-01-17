import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// GET - Obter caixa atual ou lista de caixas
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const current = searchParams.get('current')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    // Retornar caixa aberta atual
    if (current === 'true') {
      const openRegister = await prisma.cashRegister.findFirst({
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
      return NextResponse.json(openRegister)
    }

    // Listar histórico de caixas
    const where: Record<string, unknown> = {}
    if (startDate && endDate) {
      where.openedAt = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }

    const registers = await prisma.cashRegister.findMany({
      where,
      orderBy: { openedAt: 'desc' },
    })

    return NextResponse.json(registers)
  } catch (error) {
    console.error('Erro ao buscar caixa:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar caixa' },
      { status: 500 }
    )
  }
}

// POST - Abrir novo caixa
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { initialAmount, notes } = body

    // Verificar se já existe caixa aberta
    const existingOpen = await prisma.cashRegister.findFirst({
      where: { status: 'open' },
    })

    if (existingOpen) {
      return NextResponse.json(
        { error: 'Já existe um caixa aberto. Feche-o antes de abrir um novo.' },
        { status: 400 }
      )
    }

    // Obter utilizador padrão
    const user = await prisma.user.findFirst()
    if (!user) {
      return NextResponse.json(
        { error: 'Utilizador não encontrado' },
        { status: 400 }
      )
    }

    const cashRegister = await prisma.cashRegister.create({
      data: {
        userId: user.id,
        initialAmount: parseFloat(initialAmount || '0'),
        notes,
        status: 'open',
      },
    })

    return NextResponse.json(cashRegister, { status: 201 })
  } catch (error) {
    console.error('Erro ao abrir caixa:', error)
    return NextResponse.json(
      { error: 'Erro ao abrir caixa' },
      { status: 500 }
    )
  }
}
