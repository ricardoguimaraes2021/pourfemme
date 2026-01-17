import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// PUT - Atualizar categoria
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, description, isFixed } = body

    const category = await prisma.expenseCategory.update({
      where: { id },
      data: {
        name,
        description,
        isFixed,
      },
    })

    return NextResponse.json(category)
  } catch (error) {
    console.error('Erro ao atualizar categoria:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar categoria' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar categoria
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.expenseCategory.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Categoria eliminada com sucesso' })
  } catch (error) {
    console.error('Erro ao eliminar categoria:', error)
    return NextResponse.json(
      { error: 'Erro ao eliminar categoria' },
      { status: 500 }
    )
  }
}
