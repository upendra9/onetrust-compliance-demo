# OneTrust Privacy & AI Governance Dashboard

An enterprise-grade privacy management platform demonstrating **Angular 19** standalone architecture and an **event-driven microservices** backend.

---

## 🚀 Quick Start (Production/Live Mode)

```bash
# 1. Start all backend infrastructure (Docker + Kafka + Redis + MongoDB)
./backend/start.sh

# 2. Start the Angular Dashboard
cd my-angular-custom-project && npm install && ng serve
```
Open **[http://localhost:4200?api=live](http://localhost:4200?api=live)** to see the full stack in action.

---

## 📂 Project Structure

This repository is organized into two primary sub-projects:

| Component | Description | Guide |
|-----------|-------------|-------|
| **`my-angular-custom-project/`** | **Frontend:** Angular 19 Dashboard with AI Governance & Consent tools. | [Frontend Guide](./my-angular-custom-project/README.md) |
| **`backend/`** | **Backend:** Event-driven Node.js microservices (Kafka, Redis, MongoDB). | [Backend Guide](./backend/README.md) |
| **`archive/`** | **Legacy:** Planning documents, slide generators, and interview prep assets. | [View Archive](./archive/) |

---

## 🏛️ Core Architecture

The platform uses a **Smart Service Layer** that allows the frontend to operate in two distinct modes without changing component code:

1.  **Mock Mode (Default):** Runs standalone using bundled JSON assets.
2.  **Live Mode (`?api=live`):** Connects to real microservices with automated fallback to mock data if the backend is unreachable.

### Master Navigation & Documentation

- **[Master Architecture Guide](./my-angular-custom-project/ARCHITECTURE.md)**: High-level overview of layers and features.
- **[Detailed Technical Diagrams](./my-angular-custom-project/docs/diagrams.md)**: File-level bootstrap, runtime sequences, and data flow strategies.
- **[API Reference](./backend/README.md#browser-urls-open-these-to-watch-data-flow-live)**: Local endpoints for Kafka UI, Consent Service, and DSR Service.

---

## 🛠️ Tech Stack

- **Frontend:** Angular 19, RxJS (State Management), SCSS, Mermaid (Diagrams-as-Code).
- **Messaging:** Apache Kafka (Event Bus for service-to-service communication).
- **Cache:** Redis (Read-through cache for high-performance consent lookups).
- **Database:** MongoDB (Persistent storage for Privacy & AI metadata).
- **Orchestration:** Docker Compose & Kubernetes (deployment manifests included).

---

## 💡 Key Design Patterns
- **Optimistic UI Updates:** Changes reflect instantly, syncing with the backend in the background.
- **Graceful Fallback:** "Zero-downtime" DX—if the backend fails, the app automatically switches to mock data.
- **Event-Driven Idempotency:** The DSR service handles Kafka events safely, preventing duplicate processing.

---
© 2026 OneTrust Preparation Project
