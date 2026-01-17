import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// GET - Obter detalhes de um caixa específico
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const cashRegister = await prisma.cashRegister.findUnique({
      where: { id },
      include: {
        transactions: {
          include: {
            client: true,
            service: true,
          },
        },
      },
    })

    if (!cashRegister) {
      return NextResponse.json(
        { error: 'Caixa não encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json(cashRegister)
  } catch (error) {
    console.error('Erro ao buscar caixa:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar caixa' },
      { status: 500 }
    )
  }
}

// PUT - Fechar caixa
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { actualAmount, notes } = body

    // Buscar caixa e transações
    const cashRegister = await prisma.cashRegister.findUnique({
      where: { id },
      include: {
        transactions: true,
      },
    })

    if (!cashRegister) {
      return NextResponse.json(
        { error: 'Caixa não encontrado' },
        { status: 404 }
      )
    }

    if (cashRegister.status === 'closed') {
      return NextResponse.json(
        { error: 'Este caixa já está fechado' },
        { status: 400 }
      )
    }

    // Calcular totais
    const cashTotal = cashRegister.transactions
      .filter((t) => t.paymentMethod === 'cash')
      .reduce((sum, t) => sum + t.amount, 0)

    const mbwayTotal = cashRegister.transactions
      .filter((t) => t.paymentMethod === 'mbway')
      .reduce((sum, t) => sum + t.amount, 0)

    const expectedAmount = cashRegister.initialAmount + cashTotal
    const discrepancy = parseFloat(actualAmount || '0') - expectedAmount

    const updatedRegister = await prisma.cashRegister.update({
      where: { id },
      data: {
        status: 'closed',
        closedAt: new Date(),
        actualAmount: parseFloat(actualAmount || '0'),
        expectedAmount,
        cashTotal,
        mbwayTotal,
        discrepancy,
        notes: notes || cashRegister.notes,
      },
      include: {
        transactions: {
          include: {
            client: true,
            service: true,
          },
        },
      },
    })

    return NextResponse.json(updatedRegister)
  } catch (error) {
    console.error('Erro ao fechar caixa:', error)
    return NextResponse.json(
      { error: 'Erro ao fechar caixa' },
      { status: 500 }
    )
  }
}
