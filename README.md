# TransitCore — Smart Campus Transportation & Fleet Management System

**Tagline:** Verify. Predict. Recover.

TransitCore is a centralized intelligent campus transportation platform designed to improve college transportation operations, passenger safety, vehicle monitoring, attendance management, and coordination between students, drivers, bus incharges, and transport administrators.

---

## Core Objectives

- Centralize campus transportation schedules, routes, vehicles, and live status.
- Eliminate uncertainty around bus locations and arrival times via Dual GPS verification.
- Replace manual attendance with QR-based boarding and configurable seat occupancy tracking.
- Support intermittent connectivity through IndexedDB offline storage and background synchronization.
- Enforce pre-trip vehicle inspections and maintenance gating.
- Provide deterministic emergency recovery recommendations with Gemini AI operational summaries.

---

## Repository Structure

```text
TransitCore/
├── frontend/                  # React + TypeScript + Vite PWA
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── public/
│   │   │   ├── auth/
│   │   │   ├── student/
│   │   │   ├── driver/
│   │   │   ├── incharge/
│   │   │   └── admin/
│   │   ├── routes/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── context/
│   │   ├── config/
│   │   ├── styles/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   └── .env.example
│
├── backend/                   # Node.js + Express + TypeScript API
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── middleware/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── package.json
│   └── .env.example
│
├── docs/                      # Architecture, schema, design, and phase logs
├── .gitignore
└── README.md
```

---

## Local Development Setup

### 1. Backend (`http://localhost:5000`)

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Health check endpoint: `GET http://localhost:5000/api/health`

### 2. Frontend (`http://localhost:5173`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## Documentation

- [System Architecture](docs/architecture.md)
- [Database Schema](docs/database-schema.md)
- [UI/UX Design System](docs/design-system.md)
- [Phase & Progress Log](docs/phase-log.md)
