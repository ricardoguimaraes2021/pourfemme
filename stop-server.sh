#!/bin/bash
# Script para parar o servidor PourFemme

echo "🛑 A parar PourFemme..."

# Encontrar e matar processos Next.js
pkill -f "next dev" 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ Servidor parado com sucesso!"
else
    echo "⚠️  Nenhum servidor encontrado a correr."
fi
