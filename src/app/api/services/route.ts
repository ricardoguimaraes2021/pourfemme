import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// GET - Listar todos os serviços
export async function GET() {
  try {
    const services = await prisma.service.findMany({
      include: {
        prices: true,
      },
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(services)
  } catch (error) {
    console.error('Erro ao buscar serviços:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar serviços' },
      { status: 500 }
    )
  }
}

// POST - Criar novo serviço
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, category, femalePrice, malePrice } = body

    const service = await prisma.service.create({
      data: {
        name,
        description,
        category,
        prices: {
          create: [
            { gender: 'female', price: femalePrice || 0 },
            { gender: 'male', price: malePrice || 0 },
          ],
        },
      },
      include: {
        prices: true,
      },
    })

    return NextResponse.json(service, { status: 201 })
  } catch (error) {
    console.error('Erro ao criar serviço:', error)
    return NextResponse.json(
      { error: 'Erro ao criar serviço' },
      { status: 500 }
    )
  }
}
