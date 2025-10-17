#!/bin/bash
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "============================================"
echo "  Tareq Al-Omari Portfolio — Dev Launcher"
echo "============================================"

# Install deps if needed
if [ ! -d "$ROOT/backend/node_modules" ]; then
  echo "[1/3] Installing backend dependencies..."
  cd "$ROOT/backend" && npm install
fi

if [ ! -d "$ROOT/frontend/node_modules" ]; then
  echo "[2/3] Installing frontend dependencies..."
  cd "$ROOT/frontend" && npm install
fi

echo "[3/3] Starting servers..."

# Kill background processes on exit
cleanup() {
  echo ""
  echo "Shutting down..."
  kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
  wait 2>/dev/null
  echo "Done."
}
trap cleanup EXIT INT TERM

# Start backend
cd "$ROOT/backend"
npx nodemon src/index.js &
BACKEND_PID=$!

sleep 1

# Start frontend
cd "$ROOT/frontend"
npx next dev &
FRONTEND_PID=$!

sleep 3

echo ""
echo "============================================"
echo "  Frontend:  http://localhost:3000"
echo "  Backend:   http://localhost:5000"
echo "  API Docs:  http://localhost:5000/api-docs"
echo "============================================"
echo ""

# Open browser
xdg-open http://localhost:3000 2>/dev/null || true

wait
