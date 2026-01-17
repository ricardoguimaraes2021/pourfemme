import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// GET - Obter estatísticas do dashboard
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const dateFilter = startDate && endDate
      ? {
          date: {
            gte: new Date(startDate),
            lte: new Date(endDate),
          },
        }
      : {}

    // Totais de transações
    const transactions = await prisma.transaction.findMany({
      where: dateFilter,
    })

    const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0)
    const cashTotal = transactions
      .filter((t) => t.paymentMethod === 'cash')
      .reduce((sum, t) => sum + t.amount, 0)
    const mbwayTotal = transactions
      .filter((t) => t.paymentMethod === 'mbway')
      .reduce((sum, t) => sum + t.amount, 0)

    // Total de despesas
    const expenses = await prisma.expense.findMany({
      where: dateFilter,
    })
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0)

    // Clientes únicos atendidos
    const uniqueClients = new Set(transactions.map((t) => t.clientId))
    const clientsServed = uniqueClients.size

    // Lucro líquido
    const netProfit = totalRevenue - totalExpenses

    // Dados para gráficos - Receita por dia
    const revenueByDay = transactions.reduce((acc, t) => {
      const day = t.date.toISOString().split('T')[0]
      acc[day] = (acc[day] || 0) + t.amount
      return acc
    }, {} as Record<string, number>)

    // Serviços mais populares
    const serviceCount = transactions.reduce((acc, t) => {
      acc[t.serviceId] = (acc[t.serviceId] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const topServiceIds = Object.entries(serviceCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([id]) => id)

    const topServices = await prisma.service.findMany({
      where: { id: { in: topServiceIds } },
    })

    const popularServices = topServices.map((s) => ({
      name: s.name,
      count: serviceCount[s.id],
    }))

    // Despesas por categoria
    const expensesByCategory = await prisma.expense.groupBy({
      by: ['categoryId'],
      where: dateFilter,
      _sum: { amount: true },
    })

    const categories = await prisma.expenseCategory.findMany()
    const expensesByCategoryFormatted = expensesByCategory.map((e) => ({
      category: categories.find((c) => c.id === e.categoryId)?.name || 'Desconhecido',
      amount: e._sum.amount || 0,
    }))

    return NextResponse.json({
      totalRevenue,
      totalExpenses,
      netProfit,
      clientsServed,
      cashTotal,
      mbwayTotal,
      transactionCount: transactions.length,
      revenueByDay: Object.entries(revenueByDay).map(([date, amount]) => ({
        date,
        amount,
      })),
      popularServices,
      expensesByCategory: expensesByCategoryFormatted,
    })
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error)
    return NextResponse.json(
      { error: 'Erro ao buscar estatísticas' },
      { status: 500 }
    )
  }
}
