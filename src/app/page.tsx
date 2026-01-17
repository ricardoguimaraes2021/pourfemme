'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { Bar, BarChart, XAxis, YAxis, Line, LineChart, Pie, PieChart, Cell } from 'recharts'
import {
  TrendingUp,
  TrendingDown,
  Users,
  Wallet,
  Receipt,
  Scissors,
  RefreshCw
} from 'lucide-react'
import Link from 'next/link'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import { pt } from 'date-fns/locale'

interface DashboardStats {
  totalRevenue: number
  totalExpenses: number
  netProfit: number
  clientsServed: number
  cashTotal: number
  mbwayTotal: number
  transactionCount: number
  revenueByDay: { date: string; amount: number }[]
  popularServices: { name: string; count: number }[]
  expensesByCategory: { category: string; amount: number }[]
}

const COLORS = ['hsl(350, 80%, 60%)', 'hsl(180, 60%, 50%)', 'hsl(280, 60%, 55%)', 'hsl(80, 60%, 50%)', 'hsl(30, 80%, 55%)']

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentRegister, setCurrentRegister] = useState<{ id: string; status: string } | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const startDate = format(startOfMonth(new Date()), 'yyyy-MM-dd')
      const endDate = format(endOfMonth(new Date()), 'yyyy-MM-dd')
      
      const [statsRes, registerRes] = await Promise.all([
        fetch(`/api/stats?startDate=${startDate}&endDate=${endDate}`),
        fetch('/api/cash-register?current=true'),
      ])
      
      const statsData = await statsRes.json()
      const registerData = await registerRes.json()
      
      setStats(statsData)
      setCurrentRegister(registerData)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-PT', {
      style: 'currency',
      currency: 'EUR',
    }).format(value)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Visão geral do mês de {format(new Date(), 'MMMM yyyy', { locale: pt })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {currentRegister ? (
            <Badge variant="default" className="bg-green-500/10 text-green-600 border-green-500/20">
              Caixa Aberto
            </Badge>
          ) : (
            <Badge variant="secondary">Caixa Fechado</Badge>
          )}
          <Button onClick={fetchData} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Receita Total
            </CardTitle>
            <Wallet className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats?.totalRevenue || 0)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats?.transactionCount || 0} atendimentos
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Despesas
            </CardTitle>
            <Receipt className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats?.totalExpenses || 0)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Este mês
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Lucro Líquido
            </CardTitle>
            {(stats?.netProfit || 0) >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-destructive" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${(stats?.netProfit || 0) >= 0 ? 'text-green-600' : 'text-destructive'}`}>
              {formatCurrency(stats?.netProfit || 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Receita - Despesas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Clientes Atendidos
            </CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.clientsServed || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Clientes únicos
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Payment Methods */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pagamentos em Dinheiro</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-green-600">{formatCurrency(stats?.cashTotal || 0)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pagamentos MBWay</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-blue-600">{formatCurrency(stats?.mbwayTotal || 0)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue by Day */}
        <Card>
          <CardHeader>
            <CardTitle>Receita Diária</CardTitle>
            <CardDescription>Evolução da receita ao longo do mês</CardDescription>
          </CardHeader>
          <CardContent className="pl-0 pr-2">
            {stats?.revenueByDay && stats.revenueByDay.length > 0 ? (
              <ChartContainer
                config={{
                  amount: { label: 'Receita', color: 'hsl(350, 80%, 60%)' },
                }}
                className="h-[250px] w-full"
              >
                <LineChart data={stats.revenueByDay} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <XAxis
                    dataKey="date"
                    tickFormatter={(value) => format(new Date(value), 'dd/MM')}
                    fontSize={10}
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    fontSize={10} 
                    tickFormatter={(value) => `€${value}`}
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    width={45}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="hsl(350, 80%, 60%)"
                    strokeWidth={2}
                    dot={{ fill: 'hsl(350, 80%, 60%)', r: 3 }}
                  />
                </LineChart>
              </ChartContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                Sem dados para exibir
              </div>
            )}
          </CardContent>
        </Card>

        {/* Popular Services */}
        <Card>
          <CardHeader>
            <CardTitle>Serviços Populares</CardTitle>
            <CardDescription>Os 5 serviços mais realizados</CardDescription>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            {stats?.popularServices && stats.popularServices.length > 0 ? (
              <ChartContainer
                config={{
                  count: { label: 'Quantidade', color: 'hsl(350, 80%, 60%)' },
                }}
                className="h-[250px] w-full"
              >
                <BarChart 
                  data={stats.popularServices} 
                  layout="vertical"
                  margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                >
                  <XAxis 
                    type="number" 
                    fontSize={10}
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={80}
                    fontSize={9}
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(value) => value.length > 12 ? `${value.slice(0, 12)}...` : value}
                  />
                  <ChartTooltip 
                    content={<ChartTooltipContent />}
                    formatter={(value, name, props) => [value, props.payload.name]}
                  />
                  <Bar dataKey="count" fill="hsl(350, 80%, 60%)" radius={4} />
                </BarChart>
              </ChartContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                Sem dados para exibir
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expenses by Category */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Despesas por Categoria</CardTitle>
            <CardDescription>Distribuição das despesas do mês</CardDescription>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            {stats?.expensesByCategory && stats.expensesByCategory.length > 0 ? (
              <div className="flex flex-col items-center gap-6">
                <ChartContainer
                  config={{
                    amount: { label: 'Valor', color: 'hsl(350, 80%, 60%)' },
                  }}
                  className="h-[200px] w-full max-w-[250px]"
                >
                  <PieChart>
                    <Pie
                      data={stats.expensesByCategory}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                    >
                      {stats.expensesByCategory.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ChartContainer>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 w-full">
                  {stats.expensesByCategory.map((item, index) => (
                    <div key={item.category} className="flex items-center gap-2 text-xs sm:text-sm">
                      <div
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="truncate">
                        {item.category}: {formatCurrency(item.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                Sem despesas registadas este mês
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Link href="/atendimentos">
              <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                <Scissors className="h-5 w-5" />
                <span className="text-xs">Novo Atendimento</span>
              </Button>
            </Link>
            <Link href="/clientes">
              <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                <Users className="h-5 w-5" />
                <span className="text-xs">Novo Cliente</span>
              </Button>
            </Link>
            <Link href="/despesas">
              <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                <Receipt className="h-5 w-5" />
                <span className="text-xs">Nova Despesa</span>
              </Button>
            </Link>
            <Link href="/caixa">
              <Button variant="outline" className="w-full h-auto py-4 flex flex-col gap-2">
                <Wallet className="h-5 w-5" />
                <span className="text-xs">Gerir Caixa</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
