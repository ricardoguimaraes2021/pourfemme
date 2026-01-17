'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, RefreshCw, Receipt, Tag } from 'lucide-react'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import { pt } from 'date-fns/locale'

interface ExpenseCategory {
  id: string
  name: string
  description: string | null
  isFixed: boolean
}

interface Expense {
  id: string
  amount: number
  description: string | null
  date: string
  category: ExpenseCategory
}

export default function DespesasPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [categories, setCategories] = useState<ExpenseCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false)
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<ExpenseCategory | null>(null)
  
  const [expenseForm, setExpenseForm] = useState({
    categoryId: '',
    amount: '',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd'),
  })

  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: '',
    isFixed: false,
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const startDate = startOfMonth(new Date()).toISOString()
      const endDate = endOfMonth(new Date()).toISOString()
      
      const [expensesRes, categoriesRes] = await Promise.all([
        fetch(`/api/expenses?startDate=${startDate}&endDate=${endDate}`),
        fetch('/api/expense-categories'),
      ])
      
      const [expensesData, categoriesData] = await Promise.all([
        expensesRes.json(),
        categoriesRes.json(),
      ])
      
      setExpenses(expensesData)
      setCategories(categoriesData)
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
      toast.error('Erro ao carregar dados')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expenseForm),
      })

      if (!res.ok) throw new Error('Erro ao registar despesa')

      toast.success('Despesa registada!')
      setExpenseDialogOpen(false)
      setExpenseForm({
        categoryId: '',
        amount: '',
        description: '',
        date: format(new Date(), 'yyyy-MM-dd'),
      })
      fetchData()
    } catch (error) {
      console.error('Erro:', error)
      toast.error('Erro ao registar despesa')
    }
  }

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const url = editingCategory 
        ? `/api/expense-categories/${editingCategory.id}` 
        : '/api/expense-categories'
      
      const res = await fetch(url, {
        method: editingCategory ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(categoryForm),
      })

      if (!res.ok) throw new Error('Erro ao guardar categoria')

      toast.success(editingCategory ? 'Categoria atualizada!' : 'Categoria criada!')
      setCategoryDialogOpen(false)
      setEditingCategory(null)
      setCategoryForm({ name: '', description: '', isFixed: false })
      fetchData()
    } catch (error) {
      console.error('Erro:', error)
      toast.error('Erro ao guardar categoria')
    }
  }

  const handleDeleteExpense = async (id: string) => {
    if (!confirm('Tem certeza que deseja eliminar esta despesa?')) return

    try {
      const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Erro ao eliminar')
      
      toast.success('Despesa eliminada!')
      fetchData()
    } catch (error) {
      console.error('Erro:', error)
      toast.error('Erro ao eliminar despesa')
    }
  }

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Tem certeza que deseja eliminar esta categoria?')) return

    try {
      const res = await fetch(`/api/expense-categories/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Erro ao eliminar')
      
      toast.success('Categoria eliminada!')
      fetchData()
    } catch (error) {
      console.error('Erro:', error)
      toast.error('Erro ao eliminar categoria. Verifique se não há despesas associadas.')
    }
  }

  const openEditCategory = (category: ExpenseCategory) => {
    setEditingCategory(category)
    setCategoryForm({
      name: category.name,
      description: category.description || '',
      isFixed: category.isFixed,
    })
    setCategoryDialogOpen(true)
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-PT', {
      style: 'currency',
      currency: 'EUR',
    }).format(value)
  }

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0)
  const fixedExpenses = expenses.filter(e => e.category.isFixed).reduce((sum, e) => sum + e.amount, 0)
  const variableExpenses = expenses.filter(e => !e.category.isFixed).reduce((sum, e) => sum + e.amount, 0)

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
          <h1 className="text-2xl font-bold text-foreground">Despesas</h1>
          <p className="text-muted-foreground">
            Gerir gastos e categorias - {format(new Date(), 'MMMM yyyy', { locale: pt })}
          </p>
        </div>
        <Dialog open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nova Despesa
            </Button>
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleExpenseSubmit}>
              <DialogHeader>
                <DialogTitle>Nova Despesa</DialogTitle>
                <DialogDescription>
                  Registe uma nova despesa
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="category">Categoria</Label>
                  <Select
                    value={expenseForm.categoryId}
                    onValueChange={(value) => setExpenseForm({ ...expenseForm, categoryId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name} {cat.isFixed && '(Fixo)'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="amount">Valor (€)</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    placeholder="0.00"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="date">Data</Label>
                  <Input
                    id="date"
                    type="date"
                    value={expenseForm.date}
                    onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Descrição</Label>
                  <Input
                    id="description"
                    value={expenseForm.description}
                    onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                    placeholder="Descrição da despesa"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setExpenseDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit">Registar</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">Total do Mês</p>
            <p className="text-2xl font-bold text-destructive">{formatCurrency(totalExpenses)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">Gastos Fixos</p>
            <p className="text-xl font-bold">{formatCurrency(fixedExpenses)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">Gastos Variáveis</p>
            <p className="text-xl font-bold">{formatCurrency(variableExpenses)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="expenses">
        <TabsList>
          <TabsTrigger value="expenses">Despesas</TabsTrigger>
          <TabsTrigger value="categories">Categorias</TabsTrigger>
        </TabsList>

        <TabsContent value="expenses" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Lista de Despesas</CardTitle>
              <CardDescription>{expenses.length} despesa(s) este mês</CardDescription>
            </CardHeader>
            <CardContent>
              {expenses.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead className="text-center">Tipo</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenses.map((expense) => (
                      <TableRow key={expense.id}>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(expense.date), 'dd/MM/yyyy')}
                        </TableCell>
                        <TableCell className="font-medium">{expense.category.name}</TableCell>
                        <TableCell>{expense.description || '-'}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant={expense.category.isFixed ? 'default' : 'secondary'}>
                            {expense.category.isFixed ? 'Fixo' : 'Variável'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium text-destructive">
                          {formatCurrency(expense.amount)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteExpense(expense.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <Receipt className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">Nenhuma despesa registada este mês</p>
                  <Button onClick={() => setExpenseDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Registar Despesa
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="mt-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Categorias de Despesas</CardTitle>
                <CardDescription>Gerir categorias de gastos</CardDescription>
              </div>
              <Dialog open={categoryDialogOpen} onOpenChange={(open) => {
                setCategoryDialogOpen(open)
                if (!open) {
                  setEditingCategory(null)
                  setCategoryForm({ name: '', description: '', isFixed: false })
                }
              }}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Nova Categoria
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <form onSubmit={handleCategorySubmit}>
                    <DialogHeader>
                      <DialogTitle>
                        {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="catName">Nome</Label>
                        <Input
                          id="catName"
                          value={categoryForm.name}
                          onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                          placeholder="Nome da categoria"
                          required
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="catDesc">Descrição</Label>
                        <Input
                          id="catDesc"
                          value={categoryForm.description}
                          onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                          placeholder="Descrição opcional"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="isFixed"
                          checked={categoryForm.isFixed}
                          onChange={(e) => setCategoryForm({ ...categoryForm, isFixed: e.target.checked })}
                          className="h-4 w-4"
                        />
                        <Label htmlFor="isFixed">Gasto Fixo (mensal)</Label>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setCategoryDialogOpen(false)}>
                        Cancelar
                      </Button>
                      <Button type="submit">
                        {editingCategory ? 'Guardar' : 'Criar'}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {categories.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead className="text-center">Tipo</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell className="font-medium">{category.name}</TableCell>
                        <TableCell>{category.description || '-'}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant={category.isFixed ? 'default' : 'secondary'}>
                            {category.isFixed ? 'Fixo' : 'Variável'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditCategory(category)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteCategory(category.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <Tag className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-4">Nenhuma categoria criada</p>
                  <Button onClick={() => setCategoryDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Categoria
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
