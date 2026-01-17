import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// DELETE - Eliminar transação
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.transaction.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Transação eliminada com sucesso' })
  } catch (error) {
    console.error('Erro ao eliminar transação:', error)
    return NextResponse.json(
      { error: 'Erro ao eliminar transação' },
      { status: 500 }
    )
  }
}

// PUT - Atualizar transação
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { clientId, serviceId, amount, paymentMethod, notes, date } = body

    const transaction = await prisma.transaction.update({
      where: { id },
      data: {
        clientId,
        serviceId,
        amount: parseFloat(amount),
        paymentMethod,
        notes,
        date: date ? new Date(date) : undefined,
      },
      include: {
        client: true,
        service: true,
      },
    })

    return NextResponse.json(transaction)
  } catch (error) {
    console.error('Erro ao atualizar transação:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar transação' },
      { status: 500 }
    )
  }
}
