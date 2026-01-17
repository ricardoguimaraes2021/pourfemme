'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { Bar, BarChart, XAxis, YAxis, Line, LineChart, Pie, PieChart, Cell } from 'recharts'
import { toast } from 'sonner'
import {
  RefreshCw,
  Download,
  FileSpreadsheet,
  TrendingUp,
  Users
} from 'lucide-react'
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns'
import * as XLSX from 'xlsx'

interface Stats {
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

interface Transaction {
  id: string
  amount: number
  paymentMethod: string
  date: string
  client: { name: string; gender: string }
  service: { name: string }
}

interface Expense {
  id: string
  amount: number
  description: string | null
  date: string
  category: { name: string }
}

const COLORS = ['hsl(350, 80%, 60%)', 'hsl(180, 60%, 50%)', 'hsl(280, 60%, 55%)', 'hsl(80, 60%, 50%)', 'hsl(30, 80%, 55%)']

export default function RelatoriosPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState({
    startDate: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    endDate: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const { startDate, endDate } = dateRange
      
      const [statsRes, transactionsRes, expensesRes] = await Promise.all([
        fetch(`/api/stats?startDate=${startDate}&endDate=${endDate}`),
        fetch(`/api/transactions?startDate=${startDate}&endDate=${endDate}`),
        fetch(`/api/expenses?startDate=${startDate}&endDate=${endDate}`),
      ])
      
      const [statsData, transactionsData, expensesData] = await Promise.all([
        statsRes.json(),
        transactionsRes.json(),
        expensesRes.json(),
      ])
      
      setStats(statsData)
      setTransactions(transactionsData)
      setExpenses(expensesData)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
      toast.error('Erro ao carregar dados')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-PT', {
      style: 'currency',
      currency: 'EUR',
    }).format(value)
  }

  const setQuickRange = (months: number) => {
    const end = new Date()
    const start = subMonths(startOfMonth(end), months - 1)
    setDateRange({
      startDate: format(start, 'yyyy-MM-dd'),
      endDate: format(endOfMonth(end), 'yyyy-MM-dd'),
    })
  }

  const exportTransactionsCSV = () => {
    if (transactions.length === 0) {
      toast.error('Não há dados para exportar')
      return
    }

    const data = transactions.map(t => ({
      Data: format(new Date(t.date), 'dd/MM/yyyy HH:mm'),
      Cliente: t.client.name,
      Género: t.client.gender === 'female' ? 'Feminino' : 'Masculino',
      Serviço: t.service.name,
      Pagamento: t.paymentMethod === 'cash' ? 'Dinheiro' : 'MBWay',
      Valor: t.amount,
    }))

    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Atendimentos')
    XLSX.writeFile(wb, `atendimentos_${dateRange.startDate}_${dateRange.endDate}.xlsx`)
    toast.success('Ficheiro exportado!')
  }

  const exportExpensesCSV = () => {
    if (expenses.length === 0) {
      toast.error('Não há dados para exportar')
      return
    }

    const data = expenses.map(e => ({
      Data: format(new Date(e.date), 'dd/MM/yyyy'),
      Categoria: e.category.name,
      Descrição: e.description || '',
      Valor: e.amount,
    }))

    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Despesas')
    XLSX.writeFile(wb, `despesas_${dateRange.startDate}_${dateRange.endDate}.xlsx`)
    toast.success('Ficheiro exportado!')
  }

  const exportFullReport = () => {
    if (!stats) {
      toast.error('Não há dados para exportar')
      return
    }

    const wb = XLSX.utils.book_new()

    // Resumo
    const summaryData = [
      { Métrica: 'Receita Total', Valor: stats.totalRevenue },
      { Métrica: 'Despesas Total', Valor: stats.totalExpenses },
      { Métrica: 'Lucro Líquido', Valor: stats.netProfit },
      { Métrica: 'Clientes Atendidos', Valor: stats.clientsServed },
      { Métrica: 'Pagamentos Dinheiro', Valor: stats.cashTotal },
      { Métrica: 'Pagamentos MBWay', Valor: stats.mbwayTotal },
      { Métrica: 'Total Atendimentos', Valor: stats.transactionCount },
    ]
    const summaryWs = XLSX.utils.json_to_sheet(summaryData)
    XLSX.utils.book_append_sheet(wb, summaryWs, 'Resumo')

    // Atendimentos
    if (transactions.length > 0) {
      const transData = transactions.map(t => ({
        Data: format(new Date(t.date), 'dd/MM/yyyy HH:mm'),
        Cliente: t.client.name,
        Serviço: t.service.name,
        Pagamento: t.paymentMethod === 'cash' ? 'Dinheiro' : 'MBWay',
        Valor: t.amount,
      }))
      const transWs = XLSX.utils.json_to_sheet(transData)
      XLSX.utils.book_append_sheet(wb, transWs, 'Atendimentos')
    }

    // Despesas
    if (expenses.length > 0) {
      const expData = expenses.map(e => ({
        Data: format(new Date(e.date), 'dd/MM/yyyy'),
        Categoria: e.category.name,
        Descrição: e.description || '',
        Valor: e.amount,
      }))
      const expWs = XLSX.utils.json_to_sheet(expData)
      XLSX.utils.book_append_sheet(wb, expWs, 'Despesas')
    }

    // Serviços populares
    if (stats.popularServices.length > 0) {
      const servWs = XLSX.utils.json_to_sheet(stats.popularServices.map(s => ({
        Serviço: s.name,
        Quantidade: s.count,
      })))
      XLSX.utils.book_append_sheet(wb, servWs, 'Serviços Populares')
    }

    XLSX.writeFile(wb, `relatorio_completo_${dateRange.startDate}_${dateRange.endDate}.xlsx`)
    toast.success('Relatório completo exportado!')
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
          <h1 className="text-2xl font-bold text-foreground">Relatórios</h1>
          <p className="text-muted-foreground">
            Análise e exportação de dados
          </p>
        </div>
        <Button onClick={exportFullReport}>
          <FileSpreadsheet className="h-4 w-4 mr-2" />
          Exportar Relatório Completo
        </Button>
      </div>

      {/* Date Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Período de Análise</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="grid gap-2">
              <Label htmlFor="startDate">Data Início</Label>
              <Input
                id="startDate"
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="endDate">Data Fim</Label>
              <Input
                id="endDate"
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setQuickRange(1)}>
                Este Mês
              </Button>
              <Button variant="outline" size="sm" onClick={() => setQuickRange(3)}>
                3 Meses
              </Button>
              <Button variant="outline" size="sm" onClick={() => setQuickRange(6)}>
                6 Meses
              </Button>
              <Button variant="outline" size="sm" onClick={() => setQuickRange(12)}>
                1 Ano
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <TrendingUp className="h-4 w-4" />
              <span className="text-xs">Receita Total</span>
            </div>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(stats?.totalRevenue || 0)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <span className="text-xs">Despesas Total</span>
            </div>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(stats?.totalExpenses || 0)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <span className="text-xs">Lucro Líquido</span>
            </div>
            <p className={`text-2xl font-bold ${(stats?.netProfit || 0) >= 0 ? 'text-green-600' : 'text-destructive'}`}>
              {formatCurrency(stats?.netProfit || 0)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Users className="h-4 w-4" />
              <span className="text-xs">Clientes Atendidos</span>
            </div>
            <p className="text-2xl font-bold">{stats?.clientsServed || 0}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="services">Serviços</TabsTrigger>
          <TabsTrigger value="expenses">Despesas</TabsTrigger>
          <TabsTrigger value="export">Exportar</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-4">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Evolução da Receita</CardTitle>
              <CardDescription>Receita diária no período selecionado</CardDescription>
            </CardHeader>
            <CardContent>
              {stats?.revenueByDay && stats.revenueByDay.length > 0 ? (
                <ChartContainer
                  config={{
                    amount: { label: 'Receita', color: 'hsl(350, 80%, 60%)' },
                  }}
                  className="h-[300px]"
                >
                  <LineChart data={stats.revenueByDay}>
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) => format(new Date(value), 'dd/MM')}
                      fontSize={12}
                    />
                    <YAxis fontSize={12} tickFormatter={(value) => `€${value}`} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="amount"
                      stroke="hsl(350, 80%, 60%)"
                      strokeWidth={2}
                      dot={{ fill: 'hsl(350, 80%, 60%)' }}
                    />
                  </LineChart>
                </ChartContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Sem dados para o período selecionado
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment Methods */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Pagamentos em Dinheiro</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-green-600">{formatCurrency(stats?.cashTotal || 0)}</p>
                <p className="text-sm text-muted-foreground">
                  {stats?.transactionCount ? 
                    `${Math.round((stats.cashTotal / stats.totalRevenue) * 100)}% do total` 
                    : '0%'}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Pagamentos MBWay</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-blue-600">{formatCurrency(stats?.mbwayTotal || 0)}</p>
                <p className="text-sm text-muted-foreground">
                  {stats?.transactionCount ? 
                    `${Math.round((stats.mbwayTotal / stats.totalRevenue) * 100)}% do total` 
                    : '0%'}
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="services" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Serviços Mais Realizados</CardTitle>
              <CardDescription>Top serviços no período selecionado</CardDescription>
            </CardHeader>
            <CardContent>
              {stats?.popularServices && stats.popularServices.length > 0 ? (
                <ChartContainer
                  config={{
                    count: { label: 'Quantidade', color: 'hsl(350, 80%, 60%)' },
                  }}
                  className="h-[400px]"
                >
                  <BarChart data={stats.popularServices} layout="vertical">
                    <XAxis type="number" fontSize={12} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      width={150}
                      fontSize={11}
                      tickFormatter={(value) => value.length > 20 ? `${value.slice(0, 20)}...` : value}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="hsl(350, 80%, 60%)" radius={4} />
                  </BarChart>
                </ChartContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Sem dados para o período selecionado
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Despesas por Categoria</CardTitle>
              <CardDescription>Distribuição das despesas no período</CardDescription>
            </CardHeader>
            <CardContent>
              {stats?.expensesByCategory && stats.expensesByCategory.length > 0 ? (
                <div className="flex flex-col lg:flex-row items-center gap-8">
                  <ChartContainer
                    config={{
                      amount: { label: 'Valor', color: 'hsl(350, 80%, 60%)' },
                    }}
                    className="h-[300px] w-[300px]"
                  >
                    <PieChart>
                      <Pie
                        data={stats.expensesByCategory}
                        dataKey="amount"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        outerRadius={120}
                        label={(entry) => entry.category}
                      >
                        {stats.expensesByCategory.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ChartContainer>
                  <div className="flex flex-col gap-3">
                    {stats.expensesByCategory.map((item, index) => (
                      <div key={item.category} className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="text-sm flex-1">{item.category}</span>
                        <span className="font-medium">{formatCurrency(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  Sem despesas no período selecionado
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="export" className="mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Atendimentos</CardTitle>
                <CardDescription>
                  {transactions.length} registos no período
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={exportTransactionsCSV} className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar Excel
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Despesas</CardTitle>
                <CardDescription>
                  {expenses.length} registos no período
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={exportExpensesCSV} className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar Excel
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Relatório Completo</CardTitle>
                <CardDescription>
                  Todos os dados em um ficheiro
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={exportFullReport} className="w-full">
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Exportar Tudo
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
