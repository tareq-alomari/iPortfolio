#!/bin/bash
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-$ROOT/backups}"
DB_FILE="$ROOT/database.sqlite"
RETENTION_DAYS="${RETENTION_DAYS:-7}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

mkdir -p "$BACKUP_DIR"
FILENAME="$BACKUP_DIR/database_$TIMESTAMP.sqlite"

if [ ! -f "$DB_FILE" ]; then
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] SQLite database not found: $DB_FILE"
  exit 1
fi

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backing up SQLite database..."
cp "$DB_FILE" "$FILENAME"

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backup saved: $FILENAME ($(du -h "$FILENAME" | cut -f1))"

# Remove old backups
find "$BACKUP_DIR" -name "database_*.sqlite" -mtime +$RETENTION_DAYS -delete
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Old backups (>${RETENTION_DAYS}d) cleaned."

echo ""
echo "To restore: cp $FILENAME $DB_FILE"
