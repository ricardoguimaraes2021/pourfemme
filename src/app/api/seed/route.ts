import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// POST - Seed inicial de dados
export async function POST() {
  try {
    // Criar utilizador padrão
    const user = await prisma.user.upsert({
      where: { email: 'admin@pourfemme.pt' },
      update: {},
      create: {
        email: 'admin@pourfemme.pt',
        name: 'Administrador',
        password: 'admin123',
      },
    })

    // Criar categorias de despesas padrão
    const expenseCategories = [
      { name: 'Aluguer do Espaço', description: 'Renda mensal do local', isFixed: true },
      { name: 'Aluguer de Equipamento', description: 'Aluguer de máquinas (laser, etc.)', isFixed: true },
      { name: 'Licenças', description: 'Licenças e autorizações', isFixed: true },
      { name: 'Formações', description: 'Cursos e formações profissionais', isFixed: false },
      { name: 'Material', description: 'Material consumível', isFixed: false },
      { name: 'Utilidades', description: 'Água, luz, internet', isFixed: true },
      { name: 'Marketing', description: 'Publicidade e promoção', isFixed: false },
      { name: 'Outros', description: 'Despesas diversas', isFixed: false },
    ]

    for (const cat of expenseCategories) {
      await prisma.expenseCategory.upsert({
        where: { name: cat.name },
        update: {},
        create: cat,
      })
    }

    // Criar serviços padrão
    const services = [
      { name: 'Depilação Cera - Pernas Completas', category: 'Depilação', femalePrice: 25, malePrice: 30 },
      { name: 'Depilação Cera - Axilas', category: 'Depilação', femalePrice: 8, malePrice: 10 },
      { name: 'Depilação Cera - Virilha', category: 'Depilação', femalePrice: 12, malePrice: 15 },
      { name: 'Depilação Cera - Buço', category: 'Depilação', femalePrice: 5, malePrice: 6 },
      { name: 'Depilação Laser - Pernas', category: 'Depilação Laser', femalePrice: 80, malePrice: 100 },
      { name: 'Depilação Laser - Axilas', category: 'Depilação Laser', femalePrice: 40, malePrice: 50 },
      { name: 'Depilação Laser - Virilha', category: 'Depilação Laser', femalePrice: 50, malePrice: 60 },
      { name: 'Depilação Laser - Rosto', category: 'Depilação Laser', femalePrice: 35, malePrice: 45 },
      { name: 'Manicure Simples', category: 'Unhas', femalePrice: 12, malePrice: 12 },
      { name: 'Manicure com Verniz Gel', category: 'Unhas', femalePrice: 20, malePrice: 20 },
      { name: 'Pedicure Simples', category: 'Unhas', femalePrice: 15, malePrice: 15 },
      { name: 'Pedicure com Verniz Gel', category: 'Unhas', femalePrice: 25, malePrice: 25 },
      { name: 'Design de Sobrancelhas', category: 'Sobrancelhas', femalePrice: 10, malePrice: 12 },
      { name: 'Coloração de Sobrancelhas', category: 'Sobrancelhas', femalePrice: 8, malePrice: 10 },
      { name: 'Laminação de Sobrancelhas', category: 'Sobrancelhas', femalePrice: 35, malePrice: 40 },
      { name: 'Maquilhagem Social', category: 'Maquilhagem', femalePrice: 35, malePrice: 35 },
      { name: 'Maquilhagem Noiva', category: 'Maquilhagem', femalePrice: 80, malePrice: 80 },
      { name: 'Limpeza de Pele', category: 'Rosto', femalePrice: 45, malePrice: 50 },
      { name: 'Tratamento Anti-Acne', category: 'Rosto', femalePrice: 55, malePrice: 60 },
      { name: 'Massagem Relaxante', category: 'Corpo', femalePrice: 40, malePrice: 45 },
    ]

    for (const service of services) {
      const existingService = await prisma.service.findFirst({
        where: { name: service.name },
      })

      if (!existingService) {
        await prisma.service.create({
          data: {
            name: service.name,
            category: service.category,
            prices: {
              create: [
                { gender: 'female', price: service.femalePrice },
                { gender: 'male', price: service.malePrice },
              ],
            },
          },
        })
      }
    }

    return NextResponse.json({
      message: 'Dados iniciais criados com sucesso!',
      userId: user.id,
    })
  } catch (error) {
    console.error('Erro ao criar seed:', error)
    return NextResponse.json(
      { error: 'Erro ao criar dados iniciais' },
      { status: 500 }
    )
  }
}
