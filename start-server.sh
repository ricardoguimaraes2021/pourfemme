#!/bin/bash
# Script para iniciar o servidor PourFemme

cd "$(dirname "$0")"

# Verificar se já está a correr
if pgrep -f "next dev" > /dev/null; then
    echo "⚠️  Servidor já está a correr!"
    echo "   Acede a: http://localhost:3000"
    exit 0
fi

# Iniciar servidor (acessível na rede local)
echo "🚀 A iniciar PourFemme..."
nohup npx next dev -H 0.0.0.0 -p 3000 > /tmp/pourfemme.log 2>&1 &
PID=$!

# Aguardar início
sleep 3

# Verificar se iniciou
if curl -s -o /dev/null -w "" http://localhost:3000 2>/dev/null; then
    echo "✅ Servidor iniciado com sucesso!"
    echo ""
    echo "   📍 Local:   http://localhost:3000"
    echo "   📍 Rede:    http://$(hostname -I | awk '{print $1}'):3000"
    echo ""
    echo "   Para parar: ./stop-server.sh"
    echo "   Ver logs:   tail -f /tmp/pourfemme.log"
else
    echo "❌ Erro ao iniciar servidor. Ver logs:"
    echo "   tail -f /tmp/pourfemme.log"
fi
