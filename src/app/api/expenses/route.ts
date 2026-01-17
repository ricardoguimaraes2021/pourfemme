import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// GET - Listar despesas
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const categoryId = searchParams.get('categoryId')

    const where: Record<string, unknown> = {}

    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      }
    }

    if (categoryId) {
      where.categoryId = categoryId
    }

    const expenses = await prisma.expense.findMany({
      where,
      include: {
        category: true,
      },
      orderBy: { date: 'desc' },
    })

    return NextResponse.json(expenses)
  } catch (error) {
    console.error('Erro ao buscar despesas:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar despesas' },
      { status: 500 }
    )
  }
}

// POST - Criar nova despesa
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { categoryId, amount, description, date } = body

    // Usar um userId padrão por enquanto
    const user = await prisma.user.findFirst()
    if (!user) {
      return NextResponse.json(
        { error: 'Utilizador não encontrado' },
        { status: 400 }
      )
    }

    const expense = await prisma.expense.create({
      data: {
        categoryId,
        userId: user.id,
        amount: parseFloat(amount),
        description,
        date: date ? new Date(date) : new Date(),
      },
      include: {
        category: true,
      },
    })

    return NextResponse.json(expense, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar despesa:', error)
    return NextResponse.json(
      { error: 'Erro ao criar despesa' },
      { status: 500 }
    )
  }
}
