#!/bin/bash
# ── start.sh ──────────────────────────────────────────────────────────────────
# Starts all backend infrastructure + microservices in one command.
# Run from repo root: ./backend/start.sh
# Or from backend/: ./start.sh
#
# What this does:
#   1. Starts Docker Desktop if not running
#   2. Starts Kafka + Zookeeper + Redis + MongoDB + Kafka UI via Docker Compose
#   3. Waits for Kafka to be ready (takes ~15s on first run)
#   4. Installs npm deps for both services (skipped if already installed)
#   5. Starts consent-service and dsr-service in background with live logs
#   6. Prints a summary of all running URLs
#
# To stop everything: Ctrl+C  (kills both services; Docker containers keep running)
# To stop Docker too: docker compose down

set -e  # exit on error

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# ── Colors ────────────────────────────────────────────────────────────────────
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
BOLD='\033[1m'
NC='\033[0m' # No Color

log()  { echo -e "${GREEN}[start]${NC} $1"; }
warn() { echo -e "${YELLOW}[start]${NC} $1"; }
info() { echo -e "${CYAN}[start]${NC} $1"; }
err()  { echo -e "${RED}[start]${NC} $1"; }

# ── Step 1: Ensure Docker is running ─────────────────────────────────────────
log "Checking Docker..."
if ! docker info > /dev/null 2>&1; then
  warn "Docker is not running. Starting Docker Desktop..."
  open -a Docker
  echo -n "  Waiting for Docker to start"
  until docker info > /dev/null 2>&1; do
    echo -n "."
    sleep 2
  done
  echo ""
  log "Docker is running"
else
  log "Docker is already running"
fi

# ── Step 2: Start infrastructure via Docker Compose ───────────────────────────
log "Starting infrastructure (Kafka, Redis, MongoDB, Kafka UI)..."
docker compose up zookeeper kafka redis mongodb kafka-ui -d

# ── Step 3: Wait for Kafka to be ready ───────────────────────────────────────
log "Waiting for Kafka to be ready..."
echo -n "  "
KAFKA_READY=false
for i in $(seq 1 30); do
  if docker compose exec kafka kafka-topics --bootstrap-server localhost:29092 --list > /dev/null 2>&1; then
    KAFKA_READY=true
    break
  fi
  echo -n "."
  sleep 2
done
echo ""

if [ "$KAFKA_READY" = false ]; then
  err "Kafka did not become ready in 60 seconds."
  err "Check logs with: docker compose logs kafka"
  exit 1
fi
log "Kafka is ready"

# ── Step 4: Install npm dependencies (only if node_modules is missing) ────────
if [ ! -d "consent-service/node_modules" ]; then
  log "Installing consent-service dependencies..."
  (cd consent-service && npm install --silent)
else
  log "consent-service dependencies already installed"
fi

if [ ! -d "dsr-service/node_modules" ]; then
  log "Installing dsr-service dependencies..."
  (cd dsr-service && npm install --silent)
else
  log "dsr-service dependencies already installed"
fi

# ── Step 5: Start microservices ───────────────────────────────────────────────
log "Starting consent-service on :3001..."
MONGO_URI="mongodb://admin:secret@localhost:27017/onetrust?authSource=admin" \
REDIS_URL="redis://localhost:6379" \
KAFKA_BROKERS="localhost:9092" \
PORT=3001 \
  node consent-service/src/index.js &
CONSENT_PID=$!

log "Starting dsr-service on :3002..."
MONGO_URI="mongodb://admin:secret@localhost:27017/onetrust?authSource=admin" \
KAFKA_BROKERS="localhost:9092" \
PORT=3002 \
  node dsr-service/src/index.js &
DSR_PID=$!

# ── Step 6: Summary ───────────────────────────────────────────────────────────
sleep 2
echo ""
echo -e "${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BOLD}  Backend is running!${NC}"
echo -e "${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "  ${CYAN}consent-service${NC}  →  http://localhost:3001/health"
echo -e "  ${CYAN}dsr-service${NC}      →  http://localhost:3002/health"
echo -e "  ${CYAN}Kafka UI${NC}         →  http://localhost:8080"
echo -e "  ${CYAN}MongoDB${NC}          →  localhost:27017  (admin/secret)"
echo -e "  ${CYAN}Redis${NC}            →  localhost:6379"
echo ""
echo -e "  ${CYAN}Angular live mode${NC} →  http://localhost:4200${BOLD}?api=live${NC}"
echo ""
echo -e "  ${YELLOW}Press Ctrl+C to stop the Node.js services${NC}"
echo -e "  ${YELLOW}(Docker containers keep running — stop with: docker compose down)${NC}"
echo -e "${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# ── Keep running — show logs from both services ───────────────────────────────
# Trap Ctrl+C to cleanly kill both service processes
cleanup() {
  echo ""
  warn "Stopping Node.js services..."
  kill $CONSENT_PID 2>/dev/null || true
  kill $DSR_PID 2>/dev/null || true
  warn "Services stopped. Docker containers are still running."
  warn "To stop Docker too: cd backend && docker compose down"
  exit 0
}
trap cleanup INT TERM

# Wait for both background processes (keeps script alive, shows their logs)
wait $CONSENT_PID $DSR_PID
