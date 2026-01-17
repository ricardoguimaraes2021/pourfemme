import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// PUT - Atualizar despesa
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { categoryId, amount, description, date } = body

    const expense = await prisma.expense.update({
      where: { id },
      data: {
        categoryId,
        amount: parseFloat(amount),
        description,
        date: date ? new Date(date) : undefined,
      },
      include: {
        category: true,
      },
    })

    return NextResponse.json(expense)
  } catch (error) {
    console.error('Erro ao atualizar despesa:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar despesa' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar despesa
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.expense.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Despesa eliminada com sucesso' })
  } catch (error) {
    console.error('Erro ao eliminar despesa:', error)
    return NextResponse.json(
      { error: 'Erro ao eliminar despesa' },
      { status: 500 }
    )
  }
}
