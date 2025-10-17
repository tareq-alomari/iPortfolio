#!/bin/bash
set -e

BACKUP_DIR="${BACKUP_DIR:-./backups}"
DB_URL="${DATABASE_URL:-postgresql://tareq:tareq@localhost:5432/tareq_portfolio}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

mkdir -p "$BACKUP_DIR"
FILENAME="$BACKUP_DIR/tareq_portfolio_$TIMESTAMP.sql.gz"

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backing up database..."
pg_dump "$DB_URL" --clean --if-exists | gzip > "$FILENAME"

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backup saved: $FILENAME ($(du -h "$FILENAME" | cut -f1))"

# Remove old backups
find "$BACKUP_DIR" -name "tareq_portfolio_*.sql.gz" -mtime +$RETENTION_DAYS -delete
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Old backups (>${RETENTION_DAYS}d) cleaned."

echo ""
echo "To restore: gunzip -c $FILENAME | psql $DB_URL"
