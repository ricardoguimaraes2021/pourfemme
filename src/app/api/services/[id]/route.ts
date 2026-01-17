import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// GET - Buscar serviço por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const service = await prisma.service.findUnique({
      where: { id },
      include: { prices: true },
    })

    if (!service) {
      return NextResponse.json(
        { error: 'Serviço não encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json(service)
  } catch (error) {
    console.error('Erro ao buscar serviço:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar serviço' },
      { status: 500 }
    )
  }
}

// PUT - Atualizar serviço
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, description, category, isActive, femalePrice, malePrice } = body

    await prisma.service.update({
      where: { id },
      data: {
        name,
        description,
        category,
        isActive,
      },
    })

    // Atualizar preços
    if (femalePrice !== undefined) {
      await prisma.servicePrice.upsert({
        where: { serviceId_gender: { serviceId: id, gender: 'female' } },
        update: { price: femalePrice },
        create: { serviceId: id, gender: 'female', price: femalePrice },
      })
    }

    if (malePrice !== undefined) {
      await prisma.servicePrice.upsert({
        where: { serviceId_gender: { serviceId: id, gender: 'male' } },
        update: { price: malePrice },
        create: { serviceId: id, gender: 'male', price: malePrice },
      })
    }

    const updatedService = await prisma.service.findUnique({
      where: { id },
      include: { prices: true },
    })

    return NextResponse.json(updatedService)
  } catch (error) {
    console.error('Erro ao atualizar serviço:', error)
    return NextResponse.json(
      { error: 'Erro ao atualizar serviço' },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar serviço
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.service.delete({
      where: { id },
    })

    return NextResponse.json({ message: 'Serviço eliminado com sucesso' })
  } catch (error) {
    console.error('Erro ao eliminar serviço:', error)
    return NextResponse.json(
      { error: 'Erro ao eliminar serviço' },
      { status: 500 }
    )
  }
}
