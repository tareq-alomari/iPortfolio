#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RED='\033[0;31m'; GREEN='\033[0;32m'; CYAN='\033[0;36m'; NC='\033[0m'

info()  { echo -e "${CYAN}[INFO]${NC}  $1"; }
ok()    { echo -e "${GREEN}[OK]${NC}    $1"; }
err()   { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

cleanup() {
  echo ""
  info "Shutting down..."
  kill "${BACKEND_PID:-}" "${FRONTEND_PID:-}" 2>/dev/null || true
  wait 2>/dev/null || true
  ok "Done."
}
trap cleanup EXIT INT TERM

echo -e "${CYAN}"
echo "============================================"
echo "  Tareq Al-Omari Portfolio — Dev Launcher"
echo "============================================"
echo -e "${NC}"

# ---- Dependencies ----
if [ ! -d "$ROOT/backend/node_modules" ]; then
  info "Installing backend dependencies..."
  cd "$ROOT/backend" && npm install --silent
  ok "Backend dependencies installed"
fi

if [ ! -d "$ROOT/frontend/node_modules" ]; then
  info "Installing frontend dependencies..."
  cd "$ROOT/frontend" && npm install --silent
  ok "Frontend dependencies installed"
fi

# ---- Database (optional) ----
DB_CHECK=$(cd "$ROOT/backend" && node -e "
  require('dotenv').config();
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  pool.query('SELECT 1').then(() => { console.log('ok'); process.exit(0); }).catch(() => { console.log('no'); process.exit(1); });
" 2>/dev/null || echo "no")

if [ "$DB_CHECK" = "no" ]; then
  info "PostgreSQL not reachable. Starting Docker DB..."
  cd "$ROOT" && docker compose up -d db 2>/dev/null || err "Docker not available. Start PostgreSQL manually."
  sleep 3
  ok "Database container started"
fi

# ---- Migrate & Seed ----
info "Running migrations..."
cd "$ROOT/backend" && node src/config/migrate.js
ok "Migrations complete"

info "Seeding database..."
cd "$ROOT/backend" && node src/config/seed.js
ok "Seeding complete"

# ---- Servers ----
info "Starting backend (port 5000)..."
cd "$ROOT/backend" && npx nodemon src/index.js &
BACKEND_PID=$!
sleep 2

info "Starting frontend (port 3000)..."
cd "$ROOT/frontend" && npx next dev &
FRONTEND_PID=$!
sleep 4

echo ""
echo -e "${GREEN}============================================"
echo "  Frontend:  http://localhost:3000"
echo "  Backend:   http://localhost:5000"
echo "  API Docs:  http://localhost:5000/api-docs"
echo "  Admin:     http://localhost:3000/admin"
echo "============================================${NC}"
echo ""

# Open browser tabs
xdg-open http://localhost:3000 2>/dev/null || true
sleep 1
xdg-open http://localhost:3000/admin 2>/dev/null || true
sleep 1
xdg-open http://localhost:5000/api-docs 2>/dev/null || true

wait
