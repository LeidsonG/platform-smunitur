#!/bin/bash
#
# Backup diário do banco MySQL do SM Unitur.
# Gera um dump comprimido em /var/backups/smunitur e remove os com mais de 30 dias.
# As credenciais são lidas do DATABASE_URL em backend/.env (não ficam aqui).
#
# Uso manual:  ./scripts/backup-db.sh
# Via cron:    0 3 * * * /var/www/smunitur/scripts/backup-db.sh >> /var/log/smunitur-backup.log 2>&1
#
set -euo pipefail

DEST=/var/backups/smunitur
ENV_FILE=/var/www/smunitur/backend/.env
DATA=$(date +%Y%m%d-%H%M%S)

mkdir -p "$DEST"

URL=$(grep -E '^DATABASE_URL=' "$ENV_FILE" | cut -d= -f2- | tr -d '"')
DB_USER=$(echo "$URL" | sed -E 's|^mysql://([^:]+):.*|\1|')
DB_PASS=$(echo "$URL" | sed -E 's|^mysql://[^:]+:([^@]+)@.*|\1|')
DB_NAME=$(echo "$URL" | sed -E 's|.*/([^?]+).*|\1|')

mysqldump --single-transaction --quick --no-tablespaces \
  -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" \
  | gzip > "$DEST/smunitur-$DATA.sql.gz"

# Mantém apenas os últimos 30 dias
find "$DEST" -name 'smunitur-*.sql.gz' -mtime +30 -delete

echo "[backup] OK: $DEST/smunitur-$DATA.sql.gz"
