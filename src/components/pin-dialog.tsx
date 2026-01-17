'use client'

import { useState, useRef, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Lock, AlertCircle } from 'lucide-react'

// PIN de acesso (hardcoded)
const ACCESS_PIN = '0000'

interface PinDialogProps {
  onSuccess: () => void
  onCancel?: () => void
}

export function PinDialog({ onSuccess, onCancel }: PinDialogProps) {
  const [pin, setPin] = useState(['', '', '', ''])
  const [error, setError] = useState(false)
  const [shake, setShake] = useState(false)
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ]

  useEffect(() => {
    // Focar no primeiro input ao montar
    inputRefs[0].current?.focus()
  }, [])

  const handleChange = (index: number, value: string) => {
    // Apenas números
    if (value && !/^\d$/.test(value)) return

    const newPin = [...pin]
    newPin[index] = value
    setPin(newPin)
    setError(false)

    // Mover para próximo input
    if (value && index < 3) {
      inputRefs[index + 1].current?.focus()
    }

    // Verificar PIN quando completo
    if (index === 3 && value) {
      const enteredPin = newPin.join('')
      if (enteredPin === ACCESS_PIN) {
        onSuccess()
      } else {
        setError(true)
        setShake(true)
        setTimeout(() => {
          setShake(false)
          setPin(['', '', '', ''])
          inputRefs[0].current?.focus()
        }, 500)
      }
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    // Backspace - voltar ao input anterior
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs[index - 1].current?.focus()
    }
    // Escape - cancelar
    if (e.key === 'Escape' && onCancel) {
      onCancel()
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').slice(0, 4)
    if (/^\d{1,4}$/.test(pastedData)) {
      const newPin = pastedData.split('').concat(['', '', '', '']).slice(0, 4)
      setPin(newPin)
      
      if (pastedData.length === 4) {
        if (pastedData === ACCESS_PIN) {
          onSuccess()
        } else {
          setError(true)
          setShake(true)
          setTimeout(() => {
            setShake(false)
            setPin(['', '', '', ''])
            inputRefs[0].current?.focus()
          }, 500)
        }
      } else {
        inputRefs[pastedData.length].current?.focus()
      }
    }
  }

  return (
    <Dialog open={true} onOpenChange={() => onCancel?.()}>
      <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 justify-center">
            <Lock className="h-5 w-5" />
            Acesso Protegido
          </DialogTitle>
          <DialogDescription className="text-center">
            Introduza o PIN para aceder às Configurações
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 py-6">
          <div 
            className={`flex gap-3 ${shake ? 'animate-shake' : ''}`}
            onPaste={handlePaste}
          >
            {pin.map((digit, index) => (
              <Input
                key={index}
                ref={inputRefs[index]}
                type="password"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className={`w-14 h-14 text-center text-2xl font-bold ${
                  error ? 'border-destructive focus-visible:ring-destructive' : ''
                }`}
                autoComplete="off"
              />
            ))}
          </div>

          {error && (
            <div className="flex items-center gap-2 text-destructive text-sm">
              <AlertCircle className="h-4 w-4" />
              PIN incorreto. Tente novamente.
            </div>
          )}

          {onCancel && (
            <Button variant="ghost" onClick={onCancel}>
              Cancelar
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
