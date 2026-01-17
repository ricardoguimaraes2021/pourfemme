import { z } from 'zod'

// Schema para Cliente
export const clientSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100, 'Nome muito longo'),
  phone: z.string().optional().nullable(),
  email: z.string().email('Email inválido').optional().nullable().or(z.literal('')),
  gender: z.enum(['male', 'female'], { message: 'Género deve ser masculino ou feminino' }),
  notes: z.string().max(500, 'Notas muito longas').optional().nullable(),
})

export type ClientInput = z.infer<typeof clientSchema>

// Schema para Serviço
export const serviceSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100, 'Nome muito longo'),
  description: z.string().max(500, 'Descrição muito longa').optional().nullable(),
  category: z.string().max(50, 'Categoria muito longa').optional().nullable(),
  femalePrice: z.number().min(0, 'Preço não pode ser negativo'),
  malePrice: z.number().min(0, 'Preço não pode ser negativo'),
})

export type ServiceInput = z.infer<typeof serviceSchema>

// Schema para Transação (Atendimento)
export const transactionSchema = z.object({
  clientId: z.string().min(1, 'Cliente é obrigatório'),
  serviceId: z.string().min(1, 'Serviço é obrigatório'),
  amount: z.number().min(0, 'Valor não pode ser negativo'),
  paymentMethod: z.enum(['cash', 'mbway'], { message: 'Método de pagamento inválido' }),
  notes: z.string().max(500, 'Notas muito longas').optional().nullable(),
  date: z.string().or(z.date()).optional(),
  cashRegisterId: z.string().optional().nullable(),
})

export type TransactionInput = z.infer<typeof transactionSchema>

// Schema para Categoria de Despesa
export const expenseCategorySchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(50, 'Nome muito longo'),
  description: z.string().max(200, 'Descrição muito longa').optional().nullable(),
  isFixed: z.boolean().default(false),
})

export type ExpenseCategoryInput = z.infer<typeof expenseCategorySchema>

// Schema para Despesa
export const expenseSchema = z.object({
  categoryId: z.string().min(1, 'Categoria é obrigatória'),
  amount: z.number().min(0.01, 'Valor deve ser maior que zero'),
  description: z.string().max(500, 'Descrição muito longa').optional().nullable(),
  date: z.string().or(z.date()).optional(),
})

export type ExpenseInput = z.infer<typeof expenseSchema>

// Schema para Abertura de Caixa
export const openCashRegisterSchema = z.object({
  initialAmount: z.number().min(0, 'Valor inicial não pode ser negativo').default(0),
  notes: z.string().max(500, 'Notas muito longas').optional().nullable(),
})

export type OpenCashRegisterInput = z.infer<typeof openCashRegisterSchema>

// Schema para Fecho de Caixa
export const closeCashRegisterSchema = z.object({
  actualAmount: z.number().min(0, 'Valor não pode ser negativo'),
  notes: z.string().max(500, 'Notas muito longas').optional().nullable(),
})

export type CloseCashRegisterInput = z.infer<typeof closeCashRegisterSchema>

// Funções de validação helper
export function validateClient(data: unknown) {
  return clientSchema.safeParse(data)
}

export function validateService(data: unknown) {
  return serviceSchema.safeParse(data)
}

export function validateTransaction(data: unknown) {
  return transactionSchema.safeParse(data)
}

export function validateExpenseCategory(data: unknown) {
  return expenseCategorySchema.safeParse(data)
}

export function validateExpense(data: unknown) {
  return expenseSchema.safeParse(data)
}

export function validateOpenCashRegister(data: unknown) {
  return openCashRegisterSchema.safeParse(data)
}

export function validateCloseCashRegister(data: unknown) {
  return closeCashRegisterSchema.safeParse(data)
}
