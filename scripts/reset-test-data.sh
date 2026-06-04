#!/bin/bash
#
# Limpeza COMPLETA de dados de teste/demo, sem deixar resíduo:
#   1. apaga os dados de negócio do banco (preserva os usuários admin)
#   2. remove as imagens enviadas (uploads)
#
# NÃO afeta: usuários admin, migrations, configuração.
#
# Uso:  ./scripts/reset-test-data.sh
#
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
UPLOADS=/var/smunitur/uploads

echo "==> Apagando dados de negócio do banco (admin preservado)..."
cd "$ROOT/backend"
npm run --silent db:reset-data

echo "==> Limpando imagens enviadas em $UPLOADS ..."
if [ -d "$UPLOADS" ]; then
  find "$UPLOADS" -type f -delete
  echo "    uploads limpos."
else
  echo "    (diretório de uploads não encontrado — pulando)"
fi

echo "==> Limpeza concluída. Banco zerado (sem dados de teste) e admin intacto."
