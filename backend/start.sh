#!/bin/bash
# ── start.sh ──────────────────────────────────────────────────────────────────
# Starts ALL backend services in one command via Docker Compose.
# Run from repo root: ./backend/start.sh
# Or from backend/:  ./start.sh
#
# Services started:
#   zookeeper      — Kafka dependency (no browser UI — internal only)
#   kafka          — Message broker (use Kafka UI to inspect)
#   redis          — Cache layer
#   mongodb        — Database
#   kafka-ui       — http://localhost:8080
#   consent-service — http://localhost:3001/health
#   dsr-service    — http://localhost:3002/health
#
# To stop everything: Ctrl+C or  docker compose down
# To rebuild after code changes: docker compose up --build -d

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# ── Colors ────────────────────────────────────────────────────────────────────
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
RED='\033[0;31m'
BOLD='\033[1m'
NC='\033[0m'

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

# ── Step 2: Start all services via Docker Compose ─────────────────────────────
# --build rebuilds consent-service and dsr-service images if source changed.
# -d runs everything in the background.
log "Starting all services (Kafka, Redis, MongoDB, consent-service, dsr-service)..."
docker compose up --build -d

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

# ── Step 4: Wait for Node services to be healthy ─────────────────────────────
log "Waiting for consent-service and dsr-service to be healthy..."
echo -n "  "
for i in $(seq 1 20); do
  CONSENT_OK=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/health 2>/dev/null || echo "000")
  DSR_OK=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3002/health 2>/dev/null || echo "000")
  if [ "$CONSENT_OK" = "200" ] && [ "$DSR_OK" = "200" ]; then
    echo ""
    log "Both services are healthy"
    break
  fi
  echo -n "."
  sleep 3
done
echo ""

# ── Summary ───────────────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BOLD}  All services are running!${NC}"
echo -e "${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "  ${CYAN}consent-service${NC}   →  http://localhost:3001/health"
echo -e "  ${CYAN}dsr-service${NC}       →  http://localhost:3002/health"
echo -e "  ${CYAN}Kafka UI${NC}          →  http://localhost:8080"
echo -e "  ${CYAN}MongoDB${NC}           →  localhost:27017  (admin/secret)"
echo -e "  ${CYAN}Redis${NC}             →  localhost:6379"
echo ""
echo -e "  ${YELLOW}Zookeeper${NC} — no browser UI (internal Kafka dependency only)"
echo -e "  ${YELLOW}           Check its status via: docker compose ps zookeeper${NC}"
echo ""
echo -e "  ${CYAN}Angular mock mode${NC} →  http://localhost:4200"
echo -e "  ${CYAN}Angular live mode${NC} →  http://localhost:4200${BOLD}?api=live${NC}"
echo ""
echo -e "  ${YELLOW}To stop everything:   docker compose down${NC}"
echo -e "  ${YELLOW}To rebuild services:  docker compose up --build -d${NC}"
echo -e "  ${YELLOW}To view logs:         docker compose logs -f consent-service dsr-service${NC}"
echo -e "${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""

# ── Step 5: Start Angular frontend ────────────────────────────────────────────
ANGULAR_DIR="$SCRIPT_DIR/../my-angular-custom-project"

if [ ! -d "$ANGULAR_DIR" ]; then
  err "Angular project not found at $ANGULAR_DIR — skipping frontend start"
else
  log "Starting Angular frontend..."
  cd "$ANGULAR_DIR"

  # Install dependencies if node_modules is missing
  if [ ! -d "node_modules" ]; then
    warn "node_modules not found — running npm install first..."
    npm install
  fi

  echo ""
  echo -e "${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${BOLD}  Starting Angular (press Ctrl+C to stop frontend)${NC}"
  echo -e "${BOLD}  Backend services will keep running in Docker.${NC}"
  echo -e "${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo ""
  echo -e "  ${CYAN}Mock mode${NC}  →  http://localhost:4200"
  echo -e "  ${CYAN}Live mode${NC}  →  http://localhost:4200${BOLD}?api=live${NC}"
  echo ""

  npx ng serve --open
fi
