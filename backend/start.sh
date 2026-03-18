#!/bin/bash
# ── start.sh ──────────────────────────────────────────────────────────────────
# Starts ALL services in one command via Docker Compose + Angular frontend.
# Run from repo root: ./backend/start.sh
# Or from backend/:  ./start.sh
#
# Services started:
#   Infrastructure:
#     zookeeper           — Kafka dependency (internal only)
#     kafka               — Message broker (9092)
#     kafka-ui            — http://localhost:8080
#     redis               — Cache layer (6379)
#     mongodb             — Database (27017, admin/secret)
#
#   Microservices:
#     consent-service     — http://localhost:3001  (Kafka producer)
#     dsr-service         — http://localhost:3002  (Kafka consumer)
#     ai-governance-service — http://localhost:3003
#
#   API Gateway:
#     gateway (nginx)     — http://localhost        (developer portal)
#
#   Observability:
#     jaeger              — http://localhost:16686  (distributed tracing)
#     prometheus          — http://localhost:9090   (metrics)
#     grafana             — http://localhost:3000   (dashboards, admin/admin)
#
# To stop everything:        docker compose down
# To rebuild after changes:  docker compose up --build -d
# To view logs:              docker compose logs -f consent-service dsr-service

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
log "Starting all services (Kafka, Redis, MongoDB, 3 microservices, gateway, observability stack)..."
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

# ── Step 4: Wait for all 3 Node services to be healthy ───────────────────────
log "Waiting for consent-service, dsr-service, and ai-governance-service to be healthy..."
echo -n "  "
for i in $(seq 1 20); do
  CONSENT_OK=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/health 2>/dev/null || echo "000")
  DSR_OK=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3002/health 2>/dev/null || echo "000")
  AI_OK=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3003/health 2>/dev/null || echo "000")
  if [ "$CONSENT_OK" = "200" ] && [ "$DSR_OK" = "200" ] && [ "$AI_OK" = "200" ]; then
    echo ""
    log "All 3 microservices are healthy"
    break
  fi
  echo -n "."
  sleep 3
done
echo ""

# ── Summary ───────────────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${BOLD}  All services are running!${NC}"
echo -e "${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "  ${BOLD}Angular UI${NC}"
echo -e "  ${CYAN}Mock mode${NC}               →  http://localhost:4200"
echo -e "  ${CYAN}Live mode${NC}               →  http://localhost:4200${BOLD}?api=live${NC}"
echo ""
echo -e "  ${BOLD}API Gateway & Developer Portal${NC}"
echo -e "  ${CYAN}Developer Portal${NC}        →  http://localhost"
echo ""
echo -e "  ${BOLD}Microservices${NC}"
echo -e "  ${CYAN}consent-service${NC}         →  http://localhost:3001/health"
echo -e "  ${CYAN}dsr-service${NC}             →  http://localhost:3002/health"
echo -e "  ${CYAN}ai-governance-service${NC}   →  http://localhost:3003/health"
echo ""
echo -e "  ${BOLD}Swagger API Docs${NC}"
echo -e "  ${CYAN}consent-service${NC}         →  http://localhost:3001/api-docs"
echo -e "  ${CYAN}dsr-service${NC}             →  http://localhost:3002/api-docs"
echo -e "  ${CYAN}ai-governance-service${NC}   →  http://localhost:3003/api-docs"
echo ""
echo -e "  ${BOLD}Observability${NC}"
echo -e "  ${CYAN}Grafana${NC}                 →  http://localhost:3000  (admin/admin)"
echo -e "  ${CYAN}Prometheus${NC}              →  http://localhost:9090"
echo -e "  ${CYAN}Jaeger${NC}                  →  http://localhost:16686"
echo ""
echo -e "  ${BOLD}Infrastructure${NC}"
echo -e "  ${CYAN}Kafka UI${NC}                →  http://localhost:8080"
echo -e "  ${CYAN}MongoDB${NC}                 →  localhost:27017  (admin/secret)"
echo -e "  ${CYAN}Redis${NC}                   →  localhost:6379"
echo ""
echo -e "  ${YELLOW}To stop everything:      docker compose down${NC}"
echo -e "  ${YELLOW}To rebuild services:     docker compose up --build -d${NC}"
echo -e "  ${YELLOW}To view logs:            docker compose logs -f consent-service dsr-service ai-governance-service${NC}"
echo -e "${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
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
  echo -e "  ${CYAN}Mock mode${NC}   →  http://localhost:4200"
  echo -e "  ${CYAN}Live mode${NC}   →  http://localhost:4200${BOLD}?api=live${NC}"
  echo ""

  npx ng serve --open
fi
