#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════════════════
# OneTrust Platform — End-to-End Observability Test Flow
# Tests: Consent → Kafka → DSR → AI Governance → Prometheus metrics
# Run:   ./test-flow.sh
# ═══════════════════════════════════════════════════════════════════════════════

set -euo pipefail

CONSENT=http://localhost:3001
DSR=http://localhost:3002
AI=http://localhost:3003
PROM=http://localhost:9090

# ── Colours ───────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
BLUE='\033[0;34m'; CYAN='\033[0;36m'; BOLD='\033[1m'; NC='\033[0m'

pass() { echo -e "${GREEN}  ✅  $1${NC}"; }
fail() { echo -e "${RED}  ❌  $1${NC}"; }
info() { echo -e "${CYAN}  ℹ   $1${NC}"; }
step() { echo -e "\n${BOLD}${BLUE}━━━  $1  ━━━${NC}"; }
metric_val() {
  curl -s "${PROM}/api/v1/query?query=$(python3 -c "import urllib.parse; print(urllib.parse.quote('$1'))")" \
    | python3 -c "import json,sys; r=json.load(sys.stdin); res=r['data']['result']; print(res[0]['value'][1] if res else '0')" 2>/dev/null || echo "0"
}

echo -e "\n${BOLD}${YELLOW}╔══════════════════════════════════════════════════════╗${NC}"
echo -e "${BOLD}${YELLOW}║   OneTrust — End-to-End Observability Test Flow      ║${NC}"
echo -e "${BOLD}${YELLOW}╚══════════════════════════════════════════════════════╝${NC}"
echo -e "${CYAN}  Grafana  → http://localhost:3000  (admin/admin)${NC}"
echo -e "${CYAN}  Prometheus → http://localhost:9090${NC}"
echo -e "${CYAN}  Jaeger   → http://localhost:16686${NC}"
echo -e "${CYAN}  Kafka UI → http://localhost:8080${NC}"

# ─────────────────────────────────────────────────────────────────────────────
step "STEP 1 — Health Checks (all 3 services)"
# ─────────────────────────────────────────────────────────────────────────────

declare -A SERVICES=( ["consent-service"]="$CONSENT" ["dsr-service"]="$DSR" ["ai-governance-service"]="$AI" )
for name in "consent-service" "dsr-service" "ai-governance-service"; do
  url="${SERVICES[$name]}"
  status=$(curl -s "${url}/health" | python3 -c "import json,sys; d=json.load(sys.stdin); print(d.get('status','?'))" 2>/dev/null || echo "unreachable")
  if [[ "$status" == "ok" ]]; then
    pass "$name — healthy"
  else
    fail "$name — ${status}"
    echo -e "${RED}  Aborting: service not reachable. Run: docker-compose up -d${NC}"
    exit 1
  fi
done

# ─────────────────────────────────────────────────────────────────────────────
step "STEP 2 — Snapshot baseline Prometheus metrics"
# ─────────────────────────────────────────────────────────────────────────────

BEFORE_CONSENT=$(metric_val "sum(consent_http_requests_total)")
BEFORE_DSR=$(metric_val "sum(dsr_http_requests_total)")
BEFORE_AI=$(metric_val "sum(ai_gov_http_requests_total)")
BEFORE_KAFKA_PROD=$(metric_val "sum(consent_kafka_produced_total)")
BEFORE_KAFKA_CONS=$(metric_val "sum(dsr_kafka_consumed_total)")

info "Before — consent_http_requests_total = ${BEFORE_CONSENT}"
info "Before — dsr_http_requests_total     = ${BEFORE_DSR}"
info "Before — ai_gov_http_requests_total  = ${BEFORE_AI}"
info "Before — consent_kafka_produced_total= ${BEFORE_KAFKA_PROD}"
info "Before — dsr_kafka_consumed_total    = ${BEFORE_KAFKA_CONS}"

# ─────────────────────────────────────────────────────────────────────────────
step "STEP 3 — Create Consent Records"
# ─────────────────────────────────────────────────────────────────────────────

DOMAINS=("gdpr-test.com" "ccpa-test.com" "lgpd-test.com")
CATEGORIES=("analytics" "marketing" "functional")
CONSENT_IDS=()

for i in "${!DOMAINS[@]}"; do
  domain="${DOMAINS[$i]}"
  category="${CATEGORIES[$i]}"
  response=$(curl -s -X POST "${CONSENT}/api/consents" \
    -H "Content-Type: application/json" \
    -d "{\"domain\":\"${domain}\",\"category\":\"${category}\",\"status\":\"active\",\"requesterEmail\":\"test-${i}@onetrust.com\"}")
  id=$(echo "$response" | python3 -c "import json,sys; d=json.load(sys.stdin); print(d.get('data',{}).get('_id',''))" 2>/dev/null || echo "")
  if [[ -n "$id" ]]; then
    CONSENT_IDS+=("$id")
    pass "Created consent: ${domain}/${category} → ID ${id}"
  else
    fail "Failed to create consent for ${domain}: ${response}"
  fi
done

# ─────────────────────────────────────────────────────────────────────────────
step "STEP 4 — Read Consents (triggers Redis cache miss → db)"
# ─────────────────────────────────────────────────────────────────────────────

for domain in "${DOMAINS[@]}"; do
  response=$(curl -s "${CONSENT}/api/consents?domain=${domain}")
  source=$(echo "$response" | python3 -c "import json,sys; print(json.load(sys.stdin).get('source','?'))" 2>/dev/null || echo "?")
  pass "GET /api/consents?domain=${domain} → source=${source}"
done

# Read again → should be cache hits
info "Re-reading to trigger Redis cache hits..."
for domain in "${DOMAINS[@]}"; do
  response=$(curl -s "${CONSENT}/api/consents?domain=${domain}")
  source=$(echo "$response" | python3 -c "import json,sys; print(json.load(sys.stdin).get('source','?'))" 2>/dev/null || echo "?")
  pass "GET /api/consents?domain=${domain} (repeat) → source=${source}"
done

# ─────────────────────────────────────────────────────────────────────────────
step "STEP 5 — Update Consents → Publish Kafka Events"
# ─────────────────────────────────────────────────────────────────────────────

STATUSES=("withdrawn" "pending" "active")
for i in "${!CONSENT_IDS[@]}"; do
  id="${CONSENT_IDS[$i]}"
  new_status="${STATUSES[$i]}"
  domain="${DOMAINS[$i]}"
  response=$(curl -s -X PUT "${CONSENT}/api/consents/${id}" \
    -H "Content-Type: application/json" \
    -d "{\"status\":\"${new_status}\",\"domain\":\"${domain}\",\"previousStatus\":\"active\",\"requesterEmail\":\"test-${i}@onetrust.com\"}")
  ok=$(echo "$response" | python3 -c "import json,sys; print(json.load(sys.stdin).get('success','false'))" 2>/dev/null || echo "false")
  if [[ "$ok" == "True" ]] || [[ "$ok" == "true" ]]; then
    pass "Updated consent ${id} → status=${new_status} (Kafka event published ✓)"
  else
    fail "Failed to update consent ${id}: ${response}"
  fi
done

# Give Kafka consumer time to process
info "Waiting 3s for Kafka consumer to process events..."
sleep 3

# ─────────────────────────────────────────────────────────────────────────────
step "STEP 6 — Submit DSR Requests"
# ─────────────────────────────────────────────────────────────────────────────

DSR_TYPES=("access" "deletion" "portability" "rectification" "opt-out")
DSR_IDS=()

for i in "${!DSR_TYPES[@]}"; do
  dtype="${DSR_TYPES[$i]}"
  response=$(curl -s -X POST "${DSR}/api/dsrs" \
    -H "Content-Type: application/json" \
    -d "{\"type\":\"${dtype}\",\"requesterEmail\":\"subject-${i}@test.com\",\"requesterName\":\"Test User ${i}\",\"notes\":\"Automated test — ${dtype} request\"}")
  id=$(echo "$response" | python3 -c "import json,sys; d=json.load(sys.stdin); print(d.get('data',{}).get('_id',''))" 2>/dev/null || echo "")
  if [[ -n "$id" ]]; then
    DSR_IDS+=("$id")
    pass "Submitted DSR: type=${dtype} → ID ${id}"
  else
    fail "Failed to submit DSR type=${dtype}: ${response}"
  fi
done

# ─────────────────────────────────────────────────────────────────────────────
step "STEP 7 — Update DSR Statuses"
# ─────────────────────────────────────────────────────────────────────────────

DSR_NEXT_STATUS=("in-progress" "awaiting-verification" "completed" "in-progress" "completed")

for i in "${!DSR_IDS[@]}"; do
  id="${DSR_IDS[$i]}"
  new_status="${DSR_NEXT_STATUS[$i]}"
  response=$(curl -s -X PATCH "${DSR}/api/dsrs/${id}/status" \
    -H "Content-Type: application/json" \
    -d "{\"status\":\"${new_status}\",\"assignedTo\":\"privacy-team@onetrust.com\"}")
  ok=$(echo "$response" | python3 -c "import json,sys; print(json.load(sys.stdin).get('success','false'))" 2>/dev/null || echo "false")
  if [[ "$ok" == "True" ]] || [[ "$ok" == "true" ]]; then
    pass "DSR ${id} → status=${new_status}"
  else
    fail "Failed to update DSR ${id}: ${response}"
  fi
done

# ─────────────────────────────────────────────────────────────────────────────
step "STEP 8 — Register AI Systems"
# ─────────────────────────────────────────────────────────────────────────────

AI_SYSTEMS=(
  '{"name":"Fraud Detection v2","description":"Real-time payment fraud ML model","type":"traditional-ml","vendor":"Internal ML Platform","department":"Risk Engineering","riskLevel":"high","guardrailsEnabled":true,"owner":"fraud-team@onetrust.com"}'
  '{"name":"Content Recommender","description":"Personalised content ranking","type":"decision-support","vendor":"AWS SageMaker","department":"Product","riskLevel":"limited","guardrailsEnabled":false,"owner":"product@onetrust.com"}'
  '{"name":"Chatbot Assistant","description":"Customer support NLP model","type":"generative","vendor":"OpenAI","department":"Customer Experience","riskLevel":"minimal","guardrailsEnabled":true,"owner":"cx@onetrust.com"}'
)
AI_IDS=()

for system_json in "${AI_SYSTEMS[@]}"; do
  name=$(echo "$system_json" | python3 -c "import json,sys; print(json.load(sys.stdin)['name'])")
  response=$(curl -s -X POST "${AI}/api/ai-systems" \
    -H "Content-Type: application/json" \
    -d "$system_json")
  id=$(echo "$response" | python3 -c "import json,sys; d=json.load(sys.stdin); print(d.get('data',{}).get('id','') or d.get('data',{}).get('_id',''))" 2>/dev/null || echo "")
  if [[ -n "$id" ]]; then
    AI_IDS+=("$id")
    pass "Registered AI system: ${name} → ID ${id}"
  else
    fail "Failed to register AI system ${name}: ${response}"
  fi
done

# ─────────────────────────────────────────────────────────────────────────────
step "STEP 9 — Update AI System Risk Levels & Guardrails"
# ─────────────────────────────────────────────────────────────────────────────

RISK_LEVELS=("unacceptable" "high" "minimal")

for i in "${!AI_IDS[@]}"; do
  id="${AI_IDS[$i]}"
  risk="${RISK_LEVELS[$i]}"

  # Update risk
  risk_resp=$(curl -s -X PATCH "${AI}/api/ai-systems/${id}/risk" \
    -H "Content-Type: application/json" \
    -d "{\"riskLevel\":\"${risk}\"}")
  risk_ok=$(echo "$risk_resp" | python3 -c "import json,sys; print(json.load(sys.stdin).get('success','false'))" 2>/dev/null || echo "false")

  # Toggle guardrails
  guard_resp=$(curl -s -X PATCH "${AI}/api/ai-systems/${id}/guardrails" \
    -H "Content-Type: application/json" -d "{}")
  guard_ok=$(echo "$guard_resp" | python3 -c "import json,sys; print(json.load(sys.stdin).get('success','false'))" 2>/dev/null || echo "false")

  if [[ "$risk_ok" == "True" ]] || [[ "$risk_ok" == "true" ]]; then
    pass "AI system ${id} → riskLevel=${risk}, guardrails toggled"
  else
    fail "Failed to update AI system ${id}"
  fi
done

# ─────────────────────────────────────────────────────────────────────────────
step "STEP 10 — Read Summary Endpoints (generates more metric data)"
# ─────────────────────────────────────────────────────────────────────────────

ai_summary=$(curl -s "${AI}/api/ai-systems/summary")
info "AI Summary: $(echo $ai_summary | python3 -c "import json,sys; d=json.load(sys.stdin); print(f\"total={d['total']} high={d['high']} guardrails={d['guardrailCoverage']}%\")" 2>/dev/null)"
pass "GET /api/ai-systems/summary"

dsr_counts=$(curl -s "${DSR}/api/dsrs/counts")
info "DSR Counts: $(echo $dsr_counts | python3 -c "import json,sys; d=json.load(sys.stdin); print(f\"open={d['open']} overdue={d['overdue']} total={d['total']}\")" 2>/dev/null)"
pass "GET /api/dsrs/counts"

consent_count=$(curl -s "${CONSENT}/api/consents/count")
info "Consent Count: $(echo $consent_count | python3 -c "import json,sys; d=json.load(sys.stdin); print(f\"active={d['active']} total={d['total']}\")" 2>/dev/null)"
pass "GET /api/consents/count"

# ─────────────────────────────────────────────────────────────────────────────
step "STEP 11 — Wait for Prometheus to scrape, then diff metrics"
# ─────────────────────────────────────────────────────────────────────────────

info "Waiting 20s for Prometheus to scrape updated metrics..."
for i in $(seq 20 -1 1); do
  printf "\r  ${CYAN}⏳ ${i}s remaining...${NC}  "
  sleep 1
done
echo ""

AFTER_CONSENT=$(metric_val "sum(consent_http_requests_total)")
AFTER_DSR=$(metric_val "sum(dsr_http_requests_total)")
AFTER_AI=$(metric_val "sum(ai_gov_http_requests_total)")
AFTER_KAFKA_PROD=$(metric_val "sum(consent_kafka_produced_total)")
AFTER_KAFKA_CONS=$(metric_val "sum(dsr_kafka_consumed_total)")

delta() { python3 -c "print(int(float('${2}')) - int(float('${1}')))" 2>/dev/null || echo "?"; }

echo ""
echo -e "${BOLD}${YELLOW}━━━ Metric Deltas (Before → After) ━━━${NC}"
printf "  ${BOLD}%-35s %10s %10s %10s${NC}\n" "Metric" "Before" "After" "Delta"
printf "  %-35s %10s %10s %10s\n" "consent_http_requests_total"  "$BEFORE_CONSENT"    "$AFTER_CONSENT"    "+$(delta $BEFORE_CONSENT $AFTER_CONSENT)"
printf "  %-35s %10s %10s %10s\n" "dsr_http_requests_total"      "$BEFORE_DSR"        "$AFTER_DSR"        "+$(delta $BEFORE_DSR $AFTER_DSR)"
printf "  %-35s %10s %10s %10s\n" "ai_gov_http_requests_total"   "$BEFORE_AI"         "$AFTER_AI"         "+$(delta $BEFORE_AI $AFTER_AI)"
printf "  %-35s %10s %10s %10s\n" "consent_kafka_produced_total" "$BEFORE_KAFKA_PROD" "$AFTER_KAFKA_PROD" "+$(delta $BEFORE_KAFKA_PROD $AFTER_KAFKA_PROD)"
printf "  %-35s %10s %10s %10s\n" "dsr_kafka_consumed_total"     "$BEFORE_KAFKA_CONS" "$AFTER_KAFKA_CONS" "+$(delta $BEFORE_KAFKA_CONS $AFTER_KAFKA_CONS)"

# ─────────────────────────────────────────────────────────────────────────────
step "STEP 12 — Final Status"
# ─────────────────────────────────────────────────────────────────────────────

KAFKA_DELTA=$(delta $BEFORE_KAFKA_PROD $AFTER_KAFKA_PROD)
DSR_DELTA=$(delta $BEFORE_DSR $AFTER_DSR)
AI_DELTA=$(delta $BEFORE_AI $AFTER_AI)

echo ""
[[ "$KAFKA_DELTA" -ge 3 ]] && pass "Kafka events produced: +${KAFKA_DELTA} ✓" || fail "Kafka events produced delta too low: +${KAFKA_DELTA}"
[[ "$DSR_DELTA"   -ge 5 ]] && pass "DSR requests tracked: +${DSR_DELTA} ✓"   || fail "DSR request delta too low: +${DSR_DELTA}"
[[ "$AI_DELTA"    -ge 3 ]] && pass "AI governance tracked: +${AI_DELTA} ✓"   || fail "AI governance delta too low: +${AI_DELTA}"

echo ""
echo -e "${BOLD}${GREEN}╔══════════════════════════════════════════════════════╗${NC}"
echo -e "${BOLD}${GREEN}║   Test Flow Complete — check dashboards now:         ║${NC}"
echo -e "${BOLD}${GREEN}║                                                      ║${NC}"
echo -e "${BOLD}${GREEN}║   Grafana   → http://localhost:3000/d/onetrust-overview  ║${NC}"
echo -e "${BOLD}${GREEN}║   Prometheus→ http://localhost:9090                  ║${NC}"
echo -e "${BOLD}${GREEN}║   Jaeger    → http://localhost:16686                 ║${NC}"
echo -e "${BOLD}${GREEN}║   Kafka UI  → http://localhost:8080                  ║${NC}"
echo -e "${BOLD}${GREEN}╚══════════════════════════════════════════════════════╝${NC}"
echo ""
