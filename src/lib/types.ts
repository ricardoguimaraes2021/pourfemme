// Tipos auxiliares para a aplicação

export type Gender = 'male' | 'female'
export type PaymentMethod = 'cash' | 'mbway'
export type CashRegisterStatus = 'open' | 'closed'

export interface ServiceWithPrices {
  id: string
  name: string
  description: string | null
  category: string | null
  isActive: boolean
  prices: {
    id: string
    gender: string
    price: number
  }[]
}

export interface TransactionWithRelations {
  id: string
  amount: number
  paymentMethod: string
  notes: string | null
  date: Date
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

export interface DashboardStats {
  totalRevenue: number
  totalExpenses: number
  netProfit: number
  clientsServed: number
  cashTotal: number
  mbwayTotal: number
}

export interface DateRange {
  from: Date | undefined
  to: Date | undefined
}
