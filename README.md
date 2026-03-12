# OneTrust Privacy & AI Governance Dashboard

An enterprise-grade privacy management platform demonstrating **Angular 19** standalone architecture and an **event-driven microservices** backend.

---

## 🏛️ Unified System Architecture (100,000-Foot View)

This diagram shows how the **Angular Frontend** interacts with the **Microservices Backend** via a "Smart Service" layer that supports both Mock and Live data.

```mermaid
flowchart TB
    User["User / Browser<br/>(Angular 19 Dashboard)"]

    subgraph FRONTEND["Frontend Logic (Standalone)"]
        direction TB
        UI["UI Components<br/>(Dashboard, Consent, DSR, AI Gov)"]
        MODE{API Mode Toggle}
        MOCK_DATA["Local Mock Assets<br/>(JSON Files)"]
    end

    subgraph BACKEND["Backend Infrastructure (K8s / Docker Compose)"]
        direction TB

        subgraph SERVICES["Node.js Microservices"]
            Consent["Consent Service<br/>(Port 3001)"]
            DSR["DSR Service<br/>(Port 3002)"]
        end

        subgraph MESSAGING["Event Bus"]
            Kafka["Apache Kafka<br/>(Topic: consent.updated)"]
        end

        subgraph STORAGE["Data & Cache"]
            Mongo[("MongoDB<br/>(Persistent)")]
            Redis[("Redis<br/>(Cache)")]
        end
    end

    %% Frontend Internal Flow
    User --> UI
    UI --> MODE
    MODE -->|Mock Mode| MOCK_DATA

    %% Frontend to Backend Flow
    MODE -->|Live Mode / Fallback| SERVICES

    %% Backend Internal Flow
    Consent <--> |Pub/Sub| Kafka
    DSR <--> |Pub/Sub| Kafka

    Consent --> Redis
    Consent --> Mongo
    DSR --> Mongo

    %% Styling
    style User fill:#455a64,color:#fff
    style FRONTEND fill:#f1f8e9,stroke:#558b2f,stroke-width:2px
    style BACKEND fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    style SERVICES fill:#bbdefb,stroke:#1976d2
    style MESSAGING fill:#fff3e0,stroke:#e65100
    style STORAGE fill:#f3e5f5,stroke:#7b1fa2
```

### High-Level Summary for Interview
1.  **Smart Frontend:** Built with **Angular 19**, using a service-based architecture that toggles between **Mock JSON** and **Live REST APIs** (`?api=live`).
2.  **Event-Driven Backend:** Two Node.js microservices decoupled by **Apache Kafka**. When a user updates consent, an event is fired, and the DSR service reacts asynchronously to link requests.
3.  **High Performance:** Implements **Redis** as a read-through cache for the Consent Service and **MongoDB** for persistent storage.
4.  **Resilient Design:** Features **Graceful Fallback**—if the backend is down, the frontend seamlessly switches to mock data to maintain a "zero-downtime" user experience.

---

## 💼 Functional Business Overview

What each section of the platform achieves from a business perspective:

| Section | Business Function | Value Add |
| :--- | :--- | :--- |
| **🏠 Dashboard** | **Executive Privacy Overview** | Provides a high-level view of AI risk posture, open DSR counts, and consent health in real-time. |
| **🍪 Consent Manager** | **Preference Compliance** | Allows users to manage their privacy choices (Cookie Banners). Syncs status to the backend to ensure legal compliance across systems. |
| **📋 DSR Queue** | **Rights Fulfillment (GDPR/CCPA)** | Manages "Data Subject Requests" (e.g., Delete my data). Asynchronously links to consent changes to ensure a user's right to be forgotten is honored. |
| **🤖 AI Governance** | **Risk & Ethical AI Oversight** | Maintains an inventory of all AI systems in use. Assesses risk levels and enforces technical guardrails to prevent data misuse. |

---

## 🔄 The Lifecycle of a Privacy Event (Storytelling Flow)

Use this diagram to talk through the **End-to-End narrative** of the platform.

```mermaid
flowchart LR
    A["1. User Action"] -->|Opt-out| B["2. Consent Update"]
    B -->|Publish Event| C(("3. Kafka Bus"))
    C -->|Async Consume| D["4. DSR Linking"]
    D -->|Audit Log| E["5. Compliance State"]
    
    subgraph FRONTEND ["User Experience"]
    A
    B
    end
    
    subgraph BACKEND ["Automation & Logic"]
    C
    D
    end
    
    subgraph STORAGE ["Final State"]
    E
    end

    style A fill:#fff9c4,stroke:#fbc02d
    style C fill:#fff3e0,stroke:#e65100,stroke-width:4px
    style E fill:#f1f8e9,stroke:#558b2f
```

### How to talk about this flow:
1.  **The Trigger:** "It starts with a user choice. When someone opts out of tracking in our **Angular Frontend**, we don't just change a checkbox; we trigger a compliance workflow."
2.  **The Event:** "The update is sent to the **Consent Service**, which persists it and immediately publishes a `consent.updated` event to the **Kafka Bus**."
3.  **The Reaction:** "The **DSR Service** is listening. It automatically notices the change and links it to any pending deletion requests for that user, ensuring we honor their 'Right to be Forgotten' asynchronously."
4.  **The Result:** "This creates a verifiable **Audit Log** in our database, moving the system into a compliant state without manual intervention."

---

## 🎥 Interview Demo Walkthrough (Live Flow)

Use these steps to demonstrate the full-stack event-driven capabilities.

### 1. Prerequisites
- **Start Backend:** `./backend/start.sh`
- **Open Dashboard (Live):** [http://localhost:4200?api=live](http://localhost:4200?api=live)
- **Open Kafka UI:** [Messages on `consent.updated`](http://localhost:8080/ui/clusters/local/topics/consent.updated/messages)

### 2. The Flow (3 Minutes)
1.  **Step 1: The Consent Action**
    *   Go to the [Consent Manager](http://localhost:4200/consent?api=live).
    *   Find the **Analytics** record (Alice Johnson).
    *   Click **Toggle Status** to change it to `opted-out`.
2.  **Step 2: The Event (Kafka)**
    *   Switch to the **Kafka UI** tab.
    *   Observe the new message with Alice's email published by the `consent-service`.
3.  **Step 3: The Coordination (DSR)**
    *   Navigate to the [DSR Queue](http://localhost:4200/dsr?api=live).
    *   Verify that Alice Johnson's request now shows a **🔗 Linked to Consent** badge.
    *   **Talking Point:** "The DSR service reacted to the Kafka event asynchronously and updated the UI state to show the link."

### 3. The Resilience Check
*   Stop the Docker containers and refresh the Angular app.
*   **Talking Point:** "Even with the backend down, the UI remains functional thanks to the **Graceful Fallback** to mock JSON."

---

## 🚀 Quick Start
...
```bash
# 1. Start all backend infrastructure (Docker + Kafka + Redis + MongoDB)
./backend/start.sh

# 2. Start the Angular Dashboard
cd my-angular-custom-project && npm install && ng serve
```
Open **[http://localhost:4200?api=live](http://localhost:4200?api=live)** to see the full stack in action.

---

## 🛠️ API Testing (Postman / Insomnia)

A pre-configured Postman collection is included to test the microservices directly.

1.  **Download:** [postman_collection.json](./postman_collection.json)
2.  **Import:** Open Postman, click **Import**, and drag the file in.
3.  **Test:** Execute requests against **Consent Service (3001)** and **DSR Service (3002)**.

---

## 💻 API Quick Reference (curl)

Test the backend services directly from your terminal.

| Service | Action | Command | Expected Response (Success) |
| :--- | :--- | :--- | :--- |
| **Consent** | Health | `curl http://localhost:3001/health` | `{"status":"ok","service":"consent-service"}` |
| **Consent** | List | `curl http://localhost:3001/api/consents` | `{"source":"cache","data":[{...}]}` *(Shows Redis Hit)* |
| **Consent** | Toggle | `curl -X PUT http://localhost:3001/api/consents/ID -d '{"status":"opted-out"}'` | `{"success":true,"data":{...}}` *(Triggers Kafka)* |
| **DSR** | Health | `curl http://localhost:3002/health` | `{"status":"ok","service":"dsr-service"}` |
| **DSR** | Queue | `curl http://localhost:3002/api/dsrs` | `[{"_id":"...","type":"deletion", ...}]` |
| **DSR** | Counts | `curl http://localhost:3002/api/dsrs/counts` | `{"open":5,"overdue":1,"total":12}` |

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
