'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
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
import { toast } from 'sonner'
import {
  Settings,
  Database,
  RefreshCw,
  Sparkles,
  Moon,
  Sun,
  Monitor,
  AlertTriangle,
  Trash2,
  Play,
  CheckCircle2,
  Lock
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { PinDialog } from '@/components/pin-dialog'

interface DbStats {
  isEmpty: boolean
  stats: {
    utilizadores: number
    clientes: number
    servicos: number
    transacoes: number
    despesas: number
    categorias: number
    registosCaixa: number
  }
}

export default function ConfiguracoesPage() {
  const router = useRouter()
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [loading, setLoading] = useState(false)
  const [dbStats, setDbStats] = useState<DbStats | null>(null)
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const [demoDialogOpen, setDemoDialogOpen] = useState(false)
  const { theme, setTheme } = useTheme()

  const fetchDbStats = async () => {
    try {
      const res = await fetch('/api/demo/reset')
      const data = await res.json()
      setDbStats(data)
    } catch (error) {
      console.error('Erro ao obter estatísticas:', error)
    }
  }

  useEffect(() => {
    fetchDbStats()
  }, [])

  const handleSeedDemo = async () => {
    setLoading(true)
    setDemoDialogOpen(false)
    try {
      const res = await fetch('/api/demo/seed', { method: 'POST' })
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error)
      
      toast.success('Dados de demonstração criados!', {
        description: `${data.summary.clientes} clientes, ${data.summary.servicos} serviços`,
      })
      fetchDbStats()
    } catch (error) {
      console.error('Erro:', error)
      toast.error('Erro ao criar dados de demonstração')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async () => {
    setLoading(true)
    setResetDialogOpen(false)
    try {
      const res = await fetch('/api/demo/reset', { method: 'POST' })
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error)
      
      toast.success('Base de dados limpa!', {
        description: 'Todos os dados foram removidos',
      })
      fetchDbStats()
    } catch (error) {
      console.error('Erro:', error)
      toast.error('Erro ao limpar base de dados')
    } finally {
      setLoading(false)
    }
  }

  const handleSeedBasic = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/seed', { method: 'POST' })
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error)
      
      toast.success('Dados básicos criados!', {
        description: 'Serviços e categorias padrão',
      })
      fetchDbStats()
    } catch (error) {
      console.error('Erro:', error)
      toast.error('Erro ao criar dados básicos')
    } finally {
      setLoading(false)
    }
  }

  // Se não está desbloqueado, mostrar o diálogo de PIN
  if (!isUnlocked) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
            <Lock className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Área Protegida</h2>
            <p className="text-muted-foreground text-sm mt-1">
              As configurações requerem autenticação
            </p>
          </div>
        </div>
        <PinDialog 
          onSuccess={() => setIsUnlocked(true)}
          onCancel={() => router.back()}
        />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Configurações</h1>
          <p className="text-muted-foreground">
            Definições da aplicação e gestão de dados
          </p>
        </div>
        <Badge variant="outline" className="gap-1">
          <Lock className="h-3 w-3" />
          Acesso autorizado
        </Badge>
      </div>

      {/* Theme */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sun className="h-5 w-5" />
            Tema
          </CardTitle>
          <CardDescription>Escolha o tema da aplicação</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button
              variant={theme === 'light' ? 'default' : 'outline'}
              onClick={() => setTheme('light')}
            >
              <Sun className="h-4 w-4 mr-2" />
              Claro
            </Button>
            <Button
              variant={theme === 'dark' ? 'default' : 'outline'}
              onClick={() => setTheme('dark')}
            >
              <Moon className="h-4 w-4 mr-2" />
              Escuro
            </Button>
            <Button
              variant={theme === 'system' ? 'default' : 'outline'}
              onClick={() => setTheme('system')}
            >
              <Monitor className="h-4 w-4 mr-2" />
              Sistema
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Database Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Estado da Base de Dados
          </CardTitle>
          <CardDescription>Visão geral dos dados armazenados</CardDescription>
        </CardHeader>
        <CardContent>
          {dbStats ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                {dbStats.isEmpty ? (
                  <Badge variant="secondary" className="bg-amber-100 text-amber-700">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Base de dados vazia
                  </Badge>
                ) : (
                  <Badge variant="default" className="bg-green-100 text-green-700">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Base de dados com dados
                  </Badge>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-bold">{dbStats.stats.clientes}</p>
                  <p className="text-xs text-muted-foreground">Clientes</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-bold">{dbStats.stats.servicos}</p>
                  <p className="text-xs text-muted-foreground">Serviços</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-bold">{dbStats.stats.transacoes}</p>
                  <p className="text-xs text-muted-foreground">Transações</p>
                </div>
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-bold">{dbStats.stats.despesas}</p>
                  <p className="text-xs text-muted-foreground">Despesas</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-muted-foreground">
              <RefreshCw className="h-4 w-4 animate-spin" />
              A carregar...
            </div>
          )}
        </CardContent>
      </Card>

      {/* Demo Data Management */}
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Dados de Demonstração
          </CardTitle>
          <CardDescription>
            Gerir dados para apresentação e testes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Demo Data Button */}
            <div className="flex-1 p-4 border rounded-lg">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Play className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium">Criar Dados de Demonstração</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Popula a base de dados com 15 clientes, 24 serviços, despesas e transações dos últimos 14 dias.
                    Ideal para mostrar a app ao cliente.
                  </p>
                  <Button 
                    className="mt-3" 
                    onClick={() => setDemoDialogOpen(true)}
                    disabled={loading}
                  >
                    {loading ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4 mr-2" />
                    )}
                    Criar Dados Demo
                  </Button>
                </div>
              </div>
            </div>

            {/* Reset Button */}
            <div className="flex-1 p-4 border border-destructive/20 rounded-lg bg-destructive/5">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-destructive/10">
                  <Trash2 className="h-5 w-5 text-destructive" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-destructive">Limpar Base de Dados</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    Remove TODOS os dados da base de dados. Útil para entregar o projeto limpo ao cliente.
                  </p>
                  <Button 
                    variant="destructive" 
                    className="mt-3"
                    onClick={() => setResetDialogOpen(true)}
                    disabled={loading}
                  >
                    {loading ? (
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4 mr-2" />
                    )}
                    Limpar Tudo
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Dados Básicos</p>
              <p className="text-sm text-muted-foreground">
                Apenas serviços e categorias padrão (sem clientes ou transações)
              </p>
            </div>
            <Button variant="outline" onClick={handleSeedBasic} disabled={loading}>
              <Database className="h-4 w-4 mr-2" />
              Criar Dados Básicos
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Sobre
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span>Versão</span>
            <Badge variant="secondary">1.0.0</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span>Base de Dados</span>
            <Badge variant="outline">SQLite (local)</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span>Desenvolvido com</span>
            <div className="flex gap-1">
              <Badge variant="outline">Next.js</Badge>
              <Badge variant="outline">Prisma</Badge>
              <Badge variant="outline">Tailwind</Badge>
            </div>
          </div>
          <Separator />
          <p className="text-sm text-muted-foreground">
            PourFemme - Sistema de Gestão para Esteticistas. 
            Desenvolvido para simplificar a gestão financeira e operacional de salões de estética.
          </p>
        </CardContent>
      </Card>

      {/* Demo Dialog */}
      <Dialog open={demoDialogOpen} onOpenChange={setDemoDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Criar Dados de Demonstração?</DialogTitle>
            <DialogDescription>
              Esta ação irá criar dados fictícios na base de dados para demonstração:
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                15 clientes com dados realistas
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                24 serviços em várias categorias
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                8 categorias de despesas
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                Despesas dos últimos 30 dias
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                Transações dos últimos 14 dias
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                Histórico de fechos de caixa
              </li>
            </ul>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDemoDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSeedDemo}>
              <Sparkles className="h-4 w-4 mr-2" />
              Criar Dados
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Dialog */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Limpar Base de Dados?
            </DialogTitle>
            <DialogDescription>
              Esta ação é irreversível! Todos os dados serão permanentemente eliminados:
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <ul className="space-y-2 text-sm text-destructive/80">
              <li>• Todos os clientes</li>
              <li>• Todos os serviços e preços</li>
              <li>• Todas as transações</li>
              <li>• Todas as despesas</li>
              <li>• Todo o histórico de caixa</li>
              <li>• Todos os utilizadores</li>
            </ul>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetDialogOpen(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleReset}>
              <Trash2 className="h-4 w-4 mr-2" />
              Sim, Limpar Tudo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
