'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { toast } from 'sonner'
import {
  RefreshCw,
  Wallet,
  DoorOpen,
  DoorClosed,
  Banknote,
  Smartphone,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  History
} from 'lucide-react'
import { format } from 'date-fns'
import { pt } from 'date-fns/locale'

interface Transaction {
  id: string
  amount: number
  paymentMethod: string
  date: string
  client: {
    name: string
  }
  service: {
    name: string
  }
}

interface CashRegister {
  id: string
  openedAt: string
  closedAt: string | null
  initialAmount: number
  expectedAmount: number | null
  actualAmount: number | null
  cashTotal: number | null
  mbwayTotal: number | null
  discrepancy: number | null
  notes: string | null
  status: string
  transactions: Transaction[]
}

export default function CaixaPage() {
  const [currentRegister, setCurrentRegister] = useState<CashRegister | null>(null)
  const [registerHistory, setRegisterHistory] = useState<CashRegister[]>([])
  const [loading, setLoading] = useState(true)
  const [openDialogOpen, setOpenDialogOpen] = useState(false)
  const [closeDialogOpen, setCloseDialogOpen] = useState(false)
  
  const [openForm, setOpenForm] = useState({
    initialAmount: '0',
    notes: '',
  })

  const [closeForm, setCloseForm] = useState({
    actualAmount: '',
    notes: '',
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const [currentRes, historyRes] = await Promise.all([
        fetch('/api/cash-register?current=true'),
        fetch('/api/cash-register'),
      ])
      
      const currentData = await currentRes.json()
      const historyData = await historyRes.json()
      
      setCurrentRegister(currentData)
      setRegisterHistory(historyData.filter((r: CashRegister) => r.status === 'closed'))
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

  const handleOpenRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const res = await fetch('/api/cash-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(openForm),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Erro ao abrir caixa')
      }

      toast.success('Caixa aberto com sucesso!')
      setOpenDialogOpen(false)
      setOpenForm({ initialAmount: '0', notes: '' })
      fetchData()
    } catch (error) {
      console.error('Erro:', error)
      toast.error(error instanceof Error ? error.message : 'Erro ao abrir caixa')
    }
  }

  const handleCloseRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!currentRegister) return

    try {
      const res = await fetch(`/api/cash-register/${currentRegister.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(closeForm),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Erro ao fechar caixa')
      }

      toast.success('Caixa fechado com sucesso!')
      setCloseDialogOpen(false)
      setCloseForm({ actualAmount: '', notes: '' })
      fetchData()
    } catch (error) {
      console.error('Erro:', error)
      toast.error(error instanceof Error ? error.message : 'Erro ao fechar caixa')
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-PT', {
      style: 'currency',
      currency: 'EUR',
    }).format(value)
  }

  // Cálculos do caixa atual
  const cashTotal = currentRegister?.transactions?.filter(t => t.paymentMethod === 'cash')
    .reduce((sum, t) => sum + t.amount, 0) || 0
  const mbwayTotal = currentRegister?.transactions?.filter(t => t.paymentMethod === 'mbway')
    .reduce((sum, t) => sum + t.amount, 0) || 0
  const totalSales = cashTotal + mbwayTotal
  const expectedCash = (currentRegister?.initialAmount || 0) + cashTotal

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
          <h1 className="text-2xl font-bold text-foreground">Caixa</h1>
          <p className="text-muted-foreground">
            Abertura e fecho de caixa diário
          </p>
        </div>
        <div className="flex items-center gap-2">
          {currentRegister ? (
            <Badge variant="default" className="bg-green-500/10 text-green-600 border-green-500/20">
              <DoorOpen className="h-3 w-3 mr-1" />
              Caixa Aberto
            </Badge>
          ) : (
            <Badge variant="secondary">
              <DoorClosed className="h-3 w-3 mr-1" />
              Caixa Fechado
            </Badge>
          )}
        </div>
      </div>

      {/* Current Register Status */}
      {currentRegister ? (
        <>
          {/* Open Register Info */}
          <Card className="border-green-500/20 bg-green-500/5">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-green-700">Caixa em Funcionamento</CardTitle>
                  <CardDescription>
                    Aberto em {format(new Date(currentRegister.openedAt), "dd/MM/yyyy 'às' HH:mm", { locale: pt })}
                  </CardDescription>
                </div>
                <Button variant="destructive" onClick={() => setCloseDialogOpen(true)}>
                  <DoorClosed className="h-4 w-4 mr-2" />
                  Fechar Caixa
                </Button>
              </div>
            </CardHeader>
          </Card>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Wallet className="h-4 w-4" />
                  <span className="text-xs">Fundo de Caixa</span>
                </div>
                <p className="text-2xl font-bold">{formatCurrency(currentRegister.initialAmount)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Banknote className="h-4 w-4" />
                  <span className="text-xs">Vendas Dinheiro</span>
                </div>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(cashTotal)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Smartphone className="h-4 w-4" />
                  <span className="text-xs">Vendas MBWay</span>
                </div>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(mbwayTotal)}</p>
              </CardContent>
            </Card>
            <Card className="bg-primary/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <Wallet className="h-4 w-4" />
                  <span className="text-xs">Dinheiro Esperado</span>
                </div>
                <p className="text-2xl font-bold text-primary">{formatCurrency(expectedCash)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Fundo + Vendas em Dinheiro
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Today's Transactions */}
          <Card>
            <CardHeader>
              <CardTitle>Transações de Hoje</CardTitle>
              <CardDescription>
                {currentRegister.transactions?.length || 0} atendimento(s) - Total: {formatCurrency(totalSales)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {currentRegister.transactions && currentRegister.transactions.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Hora</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Serviço</TableHead>
                      <TableHead className="text-center">Pagamento</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentRegister.transactions.map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(transaction.date), 'HH:mm')}
                        </TableCell>
                        <TableCell>{transaction.client.name}</TableCell>
                        <TableCell>{transaction.service.name}</TableCell>
                        <TableCell className="text-center">
                          {transaction.paymentMethod === 'cash' ? (
                            <Badge variant="secondary" className="bg-green-100 text-green-700">
                              Dinheiro
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                              MBWay
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(transaction.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Nenhuma transação registada ainda
                </div>
              )}
            </CardContent>
          </Card>

          {/* Close Dialog */}
          <Dialog open={closeDialogOpen} onOpenChange={setCloseDialogOpen}>
            <DialogContent>
              <form onSubmit={handleCloseRegister}>
                <DialogHeader>
                  <DialogTitle>Fechar Caixa</DialogTitle>
                  <DialogDescription>
                    Confirme os valores para fechar o caixa
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="p-4 bg-muted rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span>Fundo Inicial:</span>
                      <span className="font-medium">{formatCurrency(currentRegister.initialAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Vendas Dinheiro:</span>
                      <span className="font-medium text-green-600">{formatCurrency(cashTotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Vendas MBWay:</span>
                      <span className="font-medium text-blue-600">{formatCurrency(mbwayTotal)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Dinheiro Esperado:</span>
                      <span className="text-primary">{formatCurrency(expectedCash)}</span>
                    </div>
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="actualAmount">Dinheiro Contado (€)</Label>
                    <Input
                      id="actualAmount"
                      type="number"
                      step="0.01"
                      min="0"
                      value={closeForm.actualAmount}
                      onChange={(e) => setCloseForm({ ...closeForm, actualAmount: e.target.value })}
                      placeholder="0.00"
                      required
                    />
                    {closeForm.actualAmount && (
                      <div className={`flex items-center gap-2 text-sm ${
                        parseFloat(closeForm.actualAmount) === expectedCash
                          ? 'text-green-600'
                          : parseFloat(closeForm.actualAmount) > expectedCash
                          ? 'text-blue-600'
                          : 'text-destructive'
                      }`}>
                        {parseFloat(closeForm.actualAmount) === expectedCash ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            Caixa confere!
                          </>
                        ) : parseFloat(closeForm.actualAmount) > expectedCash ? (
                          <>
                            <AlertTriangle className="h-4 w-4" />
                            Excesso de {formatCurrency(parseFloat(closeForm.actualAmount) - expectedCash)}
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4" />
                            Falta de {formatCurrency(expectedCash - parseFloat(closeForm.actualAmount))}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="notes">Notas (opcional)</Label>
                    <Input
                      id="notes"
                      value={closeForm.notes}
                      onChange={(e) => setCloseForm({ ...closeForm, notes: e.target.value })}
                      placeholder="Observações do fecho"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setCloseDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" variant="destructive">
                    Confirmar Fecho
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </>
      ) : (
        /* No Open Register */
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <DoorClosed className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Caixa Fechado</h3>
            <p className="text-muted-foreground mb-6 text-center">
              Abra o caixa para começar a registar atendimentos
            </p>
            <Button size="lg" onClick={() => setOpenDialogOpen(true)}>
              <DoorOpen className="h-4 w-4 mr-2" />
              Abrir Caixa
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Open Dialog */}
      <Dialog open={openDialogOpen} onOpenChange={setOpenDialogOpen}>
        <DialogContent>
          <form onSubmit={handleOpenRegister}>
            <DialogHeader>
              <DialogTitle>Abrir Caixa</DialogTitle>
              <DialogDescription>
                Informe o valor inicial do fundo de caixa
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="initialAmount">Fundo de Caixa (€)</Label>
                <Input
                  id="initialAmount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={openForm.initialAmount}
                  onChange={(e) => setOpenForm({ ...openForm, initialAmount: e.target.value })}
                  placeholder="0.00"
                />
                <p className="text-xs text-muted-foreground">
                  Dinheiro inicial na gaveta para trocos
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="openNotes">Notas (opcional)</Label>
                <Input
                  id="openNotes"
                  value={openForm.notes}
                  onChange={(e) => setOpenForm({ ...openForm, notes: e.target.value })}
                  placeholder="Observações da abertura"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpenDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                Abrir Caixa
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Register History */}
      {registerHistory.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <History className="h-5 w-5 text-muted-foreground" />
              <CardTitle>Histórico de Caixas</CardTitle>
            </div>
            <CardDescription>Registos de fechos anteriores</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead className="text-center">Transações</TableHead>
                  <TableHead className="text-right">Dinheiro</TableHead>
                  <TableHead className="text-right">MBWay</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-center">Diferença</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registerHistory.slice(0, 10).map((register) => (
                  <TableRow key={register.id}>
                    <TableCell>
                      {format(new Date(register.openedAt), 'dd/MM/yyyy')}
                    </TableCell>
                    <TableCell className="text-center">
                      {register.transactions?.length || 0}
                    </TableCell>
                    <TableCell className="text-right text-green-600">
                      {formatCurrency(register.cashTotal || 0)}
                    </TableCell>
                    <TableCell className="text-right text-blue-600">
                      {formatCurrency(register.mbwayTotal || 0)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency((register.cashTotal || 0) + (register.mbwayTotal || 0))}
                    </TableCell>
                    <TableCell className="text-center">
                      {register.discrepancy !== null && (
                        <Badge
                          variant={register.discrepancy === 0 ? 'default' : 'destructive'}
                          className={register.discrepancy === 0 ? 'bg-green-100 text-green-700' : ''}
                        >
                          {register.discrepancy === 0
                            ? 'OK'
                            : formatCurrency(register.discrepancy)}
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
