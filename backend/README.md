# Backend — Event-Driven Microservices

Three Node.js microservices: consent-service (:3001) and dsr-service (:3002) connected by Apache Kafka with Redis caching; ai-governance-service (:3003) independently persisted to MongoDB.

## Quick Start

```bash
# From the repo root — starts everything in one command
./backend/start.sh
```

---

## Browser URLs (open these to watch data flow live)

### Angular App
| URL | Description |
|-----|-------------|
| [http://localhost:4200](http://localhost:4200) | Angular app — **mock mode** (no backend needed) |
| [http://localhost:4200?api=live](http://localhost:4200?api=live) | Angular app — **live mode** (calls real backend) |
| [http://localhost:4200/consent?api=live](http://localhost:4200/consent?api=live) | Consent Manager in live mode |
| [http://localhost:4200/dsr?api=live](http://localhost:4200/dsr?api=live) | DSR Workflow in live mode |
| [http://localhost:4200/ai-governance?api=live](http://localhost:4200/ai-governance?api=live) | AI Governance in live mode |

### Kafka UI — watch messages flow in real time
| URL | Description |
|-----|-------------|
| [http://localhost:8080](http://localhost:8080) | Kafka UI dashboard |
| [http://localhost:8080/ui/clusters/local/topics](http://localhost:8080/ui/clusters/local/topics) | All Kafka topics |
| [http://localhost:8080/ui/clusters/local/topics/consent.updated/messages](http://localhost:8080/ui/clusters/local/topics/consent.updated/messages) | Live messages on `consent.updated` topic |
| [http://localhost:8080/ui/clusters/local/consumer-groups](http://localhost:8080/ui/clusters/local/consumer-groups) | Consumer groups + lag |

### consent-service API (port 3001)
| URL | Method | Description |
|-----|--------|-------------|
| [http://localhost:3001/health](http://localhost:3001/health) | GET | Health check |
| [http://localhost:3001/api/consents](http://localhost:3001/api/consents) | GET | List all consents — watch `"source": "db"` vs `"source": "cache"` |
| [http://localhost:3001/api/consents?domain=onetrust.com](http://localhost:3001/api/consents?domain=onetrust.com) | GET | Consents for a specific domain |
| [http://localhost:3001/api/consents/count](http://localhost:3001/api/consents/count) | GET | Active + total consent counts |

### dsr-service API (port 3002)
| URL | Method | Description |
|-----|--------|-------------|
| [http://localhost:3002/health](http://localhost:3002/health) | GET | Health check |
| [http://localhost:3002/api/dsrs](http://localhost:3002/api/dsrs) | GET | List all DSRs |
| [http://localhost:3002/api/dsrs?status=submitted](http://localhost:3002/api/dsrs?status=submitted) | GET | Filter by status |
| [http://localhost:3002/api/dsrs/counts](http://localhost:3002/api/dsrs/counts) | GET | Open / overdue / total counts |
| [http://localhost:3002/api/events](http://localhost:3002/api/events) | GET | Last 10 Kafka events |
| [http://localhost:3002/api/notifications](http://localhost:3002/api/notifications) | GET | Aggregated alerts (new DSRs · overdue · linked events) |

### ai-governance-service API (port 3003)
| URL | Method | Description |
|-----|--------|-------------|
| [http://localhost:3003/health](http://localhost:3003/health) | GET | Health check |
| [http://localhost:3003/api/ai-systems](http://localhost:3003/api/ai-systems) | GET | List all AI systems |
| [http://localhost:3003/api/ai-systems/summary](http://localhost:3003/api/ai-systems/summary) | GET | Risk counts + guardrail coverage % |
| [http://localhost:3003/api/ai-systems](http://localhost:3003/api/ai-systems) | POST | Register new AI system |
| http://localhost:3003/api/ai-systems/:id/risk | PATCH | Update risk level + lastAssessedAt |
| http://localhost:3003/api/ai-systems/:id/guardrails | PATCH | Toggle guardrailsEnabled |

---

## Infrastructure Connection Details

| Service | Host | Credentials |
|---------|------|-------------|
| **MongoDB** | `localhost:27017` | `admin` / `secret` |
| **Redis** | `localhost:6379` | no auth |
| **Kafka** | `localhost:9092` | no auth |
| **Zookeeper** | `localhost:2181` | no auth |

### MongoDB Compass connection string
```
mongodb://admin:secret@localhost:27017/onetrust?authSource=admin
```
Collections to browse: `consents` · `dsrs` · `processedevents`

### Redis CLI (spot-check cache)
```bash
docker compose exec redis redis-cli KEYS "*"
docker compose exec redis redis-cli TTL "consent:onetrust.com:all"
docker compose exec redis redis-cli GET "consent:onetrust.com:all"
```

---

## End-to-End Demo Flow

1. Open [Kafka UI messages](http://localhost:8080/ui/clusters/local/topics/consent.updated/messages) in one tab
2. Open [Angular Consent Manager](http://localhost:4200/consent?api=live) in another tab
3. Change any consent status to **opted-out**
4. Switch to Kafka UI — the `consent.updated` message appears instantly
5. Check [DSR list](http://localhost:3002/api/dsrs) — if a deletion DSR exists for that email, it gets `linkedConsentId` set

### Test Redis cache hit/miss
```bash
# First call — hits MongoDB
curl http://localhost:3001/api/consents
# → { "source": "db", ... }

# Second call — hits Redis cache
curl http://localhost:3001/api/consents
# → { "source": "cache", ... }
```

### Seed data via curl
```bash
# Create a consent record
curl -X POST http://localhost:3001/api/consents \
  -H "Content-Type: application/json" \
  -d '{"domain":"onetrust.com","category":"analytics","status":"active","requesterEmail":"alice@example.com"}'

# Create a deletion DSR for alice (so Kafka event links them)
curl -X POST http://localhost:3002/api/dsrs \
  -H "Content-Type: application/json" \
  -d '{"type":"deletion","requesterEmail":"alice@example.com","requesterName":"Alice Johnson"}'

# Now opt-out alice's consent — triggers Kafka event → dsr-service links the DSR
curl -X PUT http://localhost:3001/api/consents/<id-from-first-call> \
  -H "Content-Type: application/json" \
  -d '{"status":"opted-out","domain":"onetrust.com","previousStatus":"active"}'

# Verify the DSR was linked
curl http://localhost:3002/api/dsrs
# → DSR should have linkedConsentId set
```

---

## Architecture

```
Angular (?api=live)
  ├─ consent-service :3001     ──Kafka topic──▶    dsr-service :3002
  │    │  PUT /api/consents/:id    consent.updated       │  CONSUME event
  │    │  1. Save to MongoDB                             │  1. Idempotency check
  │    │  2. Invalidate Redis cache                      │  2. Find linked DSR
  │    │  3. Publish Kafka event                         │  3. Set linkedConsentId
  │    │                                                 │
  │    └─ Redis (read-through cache)                     └─ GET /api/notifications
  │         GET /api/consents → check cache first             Aggregates new DSRs +
  │         source: "cache" = Redis hit                       overdue + Kafka events
  │         source: "db"    = MongoDB hit (cache miss)        Angular polls every 15s
  │
  └─ ai-governance-service :3003  (independent — no Kafka)
       GET  /api/ai-systems          → list all AI systems
       GET  /api/ai-systems/summary  → risk counts + guardrail %
       POST /api/ai-systems          → register new system
       PATCH /api/ai-systems/:id/risk        → update risk level
       PATCH /api/ai-systems/:id/guardrails  → toggle guardrails
       Seeded with 4 canonical systems on first startup (idempotent)
```

---

## Stop / Restart

```bash
# Stop Node.js services only (Ctrl+C in the terminal running start.sh)

# Stop Docker containers (data is preserved in mongo_data volume)
cd backend && docker compose down

# Stop and wipe all data (fresh start)
cd backend && docker compose down -v

# Restart everything
./backend/start.sh
```

---

## Kubernetes

```bash
# Apply all manifests
kubectl apply -f backend/k8s/namespace.yaml
kubectl apply -f backend/k8s/consent-service/
kubectl apply -f backend/k8s/dsr-service/

# Forward ports to test locally
kubectl port-forward -n onetrust svc/consent-service 3001:80
kubectl port-forward -n onetrust svc/dsr-service 3002:80
```
