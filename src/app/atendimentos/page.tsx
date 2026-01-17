'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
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
import { Plus, Trash2, RefreshCw, Scissors, Banknote, Smartphone, Calendar } from 'lucide-react'
import { format, startOfDay, endOfDay } from 'date-fns'
import { pt } from 'date-fns/locale'

interface Client {
  id: string
  name: string
  gender: string
}

interface ServicePrice {
  id: string
  gender: string
  price: number
}

interface Service {
  id: string
  name: string
  category: string | null
  prices: ServicePrice[]
}

interface Transaction {
  id: string
  amount: number
  paymentMethod: string
  notes: string | null
  date: string
  client: {
    id: string
    name: string
    gender: string
  }
  service: {
    id: string
    name: string
  }
}

export default function AtendimentosPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [currentRegister, setCurrentRegister] = useState<{ id: string } | null>(null)
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  
  const [formData, setFormData] = useState({
    clientId: '',
    serviceId: '',
    amount: '',
    paymentMethod: 'cash',
    notes: '',
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const startDate = startOfDay(new Date(selectedDate)).toISOString()
      const endDate = endOfDay(new Date(selectedDate)).toISOString()
      
      const [transactionsRes, clientsRes, servicesRes, registerRes] = await Promise.all([
        fetch(`/api/transactions?startDate=${startDate}&endDate=${endDate}`),
        fetch('/api/clients'),
        fetch('/api/services'),
        fetch('/api/cash-register?current=true'),
      ])
      
      const [transactionsData, clientsData, servicesData, registerData] = await Promise.all([
        transactionsRes.json(),
        clientsRes.json(),
        servicesRes.json(),
        registerRes.json(),
      ])
      
      setTransactions(transactionsData)
      setClients(clientsData)
      setServices(servicesData)
      setCurrentRegister(registerData)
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
  }, [selectedDate])

  const handleClientChange = (clientId: string) => {
    setFormData({ ...formData, clientId, amount: '' })
    
    // Se já tiver serviço selecionado, atualizar preço
    if (formData.serviceId) {
      const client = clients.find(c => c.id === clientId)
      const service = services.find(s => s.id === formData.serviceId)
      if (client && service) {
        const price = service.prices.find(p => p.gender === client.gender)?.price || 0
        setFormData(prev => ({ ...prev, clientId, amount: price.toString() }))
      }
    }
  }

  const handleServiceChange = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId)
    const client = clients.find(c => c.id === formData.clientId)
    
    if (service && client) {
      const price = service.prices.find(p => p.gender === client.gender)?.price || 0
      setFormData({ ...formData, serviceId, amount: price.toString() })
    } else {
      setFormData({ ...formData, serviceId })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.clientId || !formData.serviceId) {
      toast.error('Selecione um cliente e um serviço')
      return
    }

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          date: new Date(selectedDate).toISOString(),
          cashRegisterId: currentRegister?.id,
        }),
      })

      if (!res.ok) throw new Error('Erro ao registar atendimento')

      toast.success('Atendimento registado!')
      setDialogOpen(false)
      setFormData({
        clientId: '',
        serviceId: '',
        amount: '',
        paymentMethod: 'cash',
        notes: '',
      })
      fetchData()
    } catch (error) {
      console.error('Erro:', error)
      toast.error('Erro ao registar atendimento')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja eliminar este atendimento?')) return

    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Erro ao eliminar')
      
      toast.success('Atendimento eliminado!')
      fetchData()
    } catch (error) {
      console.error('Erro:', error)
      toast.error('Erro ao eliminar atendimento')
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-PT', {
      style: 'currency',
      currency: 'EUR',
    }).format(value)
  }

  const totalDay = transactions.reduce((sum, t) => sum + t.amount, 0)
  const cashTotal = transactions.filter(t => t.paymentMethod === 'cash').reduce((sum, t) => sum + t.amount, 0)
  const mbwayTotal = transactions.filter(t => t.paymentMethod === 'mbway').reduce((sum, t) => sum + t.amount, 0)

  if (loading && transactions.length === 0) {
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
          <h1 className="text-2xl font-bold text-foreground">Atendimentos</h1>
          <p className="text-muted-foreground">
            Registar serviços realizados
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!currentRegister && (
            <Badge variant="destructive" className="mr-2">
              Caixa Fechado
            </Badge>
          )}
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Novo Atendimento
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>Novo Atendimento</DialogTitle>
                  <DialogDescription>
                    Registe um novo serviço realizado
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="client">Cliente</Label>
                    <Select
                      value={formData.clientId}
                      onValueChange={handleClientChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o cliente" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.map((client) => (
                          <SelectItem key={client.id} value={client.id}>
                            {client.name} ({client.gender === 'female' ? 'F' : 'M'})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="service">Serviço</Label>
                    <Select
                      value={formData.serviceId}
                      onValueChange={handleServiceChange}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o serviço" />
                      </SelectTrigger>
                      <SelectContent>
                        {services.map((service) => (
                          <SelectItem key={service.id} value={service.id}>
                            {service.name}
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
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      placeholder="0.00"
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      O valor é preenchido automaticamente com base no cliente e serviço
                    </p>
                  </div>
                  <div className="grid gap-2">
                    <Label>Método de Pagamento</Label>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant={formData.paymentMethod === 'cash' ? 'default' : 'outline'}
                        className="flex-1"
                        onClick={() => setFormData({ ...formData, paymentMethod: 'cash' })}
                      >
                        <Banknote className="h-4 w-4 mr-2" />
                        Dinheiro
                      </Button>
                      <Button
                        type="button"
                        variant={formData.paymentMethod === 'mbway' ? 'default' : 'outline'}
                        className="flex-1"
                        onClick={() => setFormData({ ...formData, paymentMethod: 'mbway' })}
                      >
                        <Smartphone className="h-4 w-4 mr-2" />
                        MBWay
                      </Button>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="notes">Notas (opcional)</Label>
                    <Input
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Observações"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit">Registar</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Date Selector & Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <Label htmlFor="date" className="text-xs text-muted-foreground">Data</Label>
            <div className="flex items-center gap-2 mt-1">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <Input
                id="date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border-0 p-0 h-auto text-lg font-medium focus-visible:ring-0"
              />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">Total do Dia</p>
            <p className="text-2xl font-bold">{formatCurrency(totalDay)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">Dinheiro</p>
            <p className="text-xl font-bold text-green-600">{formatCurrency(cashTotal)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">MBWay</p>
            <p className="text-xl font-bold text-blue-600">{formatCurrency(mbwayTotal)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Atendimentos do Dia</CardTitle>
          <CardDescription>
            {format(new Date(selectedDate), "EEEE, d 'de' MMMM", { locale: pt })} - {transactions.length} atendimento(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hora</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Serviço</TableHead>
                  <TableHead className="text-center">Pagamento</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(transaction.date), 'HH:mm')}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{transaction.client.name}</span>
                        <Badge
                          variant="secondary"
                          className={transaction.client.gender === 'female' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'}
                        >
                          {transaction.client.gender === 'female' ? 'F' : 'M'}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>{transaction.service.name}</TableCell>
                    <TableCell className="text-center">
                      {transaction.paymentMethod === 'cash' ? (
                        <Badge variant="secondary" className="bg-green-100 text-green-700">
                          <Banknote className="h-3 w-3 mr-1" />
                          Dinheiro
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                          <Smartphone className="h-3 w-3 mr-1" />
                          MBWay
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(transaction.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(transaction.id)}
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
              <Scissors className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">Nenhum atendimento registado neste dia</p>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Registar Atendimento
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
