#!/bin/bash
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-$ROOT/backups}"
# Honors DB_PATH (e.g. /data/database.sqlite with a Render Disk).
DB_FILE="${DB_PATH:-$ROOT/database.sqlite}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

mkdir -p "$BACKUP_DIR"
FILENAME="$BACKUP_DIR/database_$TIMESTAMP.sqlite"

if [ ! -f "$DB_FILE" ]; then
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] SQLite database not found: $DB_FILE"
  exit 1
fi

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backing up SQLite database..."
# .backup checkpoints WAL into a consistent snapshot; plain cp can tear under write load.
if command -v sqlite3 >/dev/null 2>&1; then
  sqlite3 "$DB_FILE" ".backup '$FILENAME'"
else
  cp "$DB_FILE" "$FILENAME"
fi

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backup saved: $FILENAME ($(du -h "$FILENAME" | cut -f1))"

# Remove old backups
find "$BACKUP_DIR" -name "database_*.sqlite" -mtime +$RETENTION_DAYS -delete
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Old backups (>${RETENTION_DAYS}d) cleaned."

echo ""
echo "To restore: cp $FILENAME $DB_FILE"
