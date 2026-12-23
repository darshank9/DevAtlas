# DevAtlas Doc

Production-grade web development documentation platform with an Admin CMS, AI-powered RAG Chatbot (DevBot), and optional Sentence-Transformer ML inference service.

## Architecture

- **`Backend/`** — Express 5 + Mongoose REST API, TF-IDF vector retrieval (`rag/vectorizer.js`), two-layer topic guard (`rag/topicGuard.js`), Groq key-rotating responder (`rag/responder.js`), PDF ingestion (`utils/pdfExtractor.js`), security headers, rate limiting, and optional `ADMIN_API_KEY` protection.
- **`Frontend/`** — React 19 + Vite public documentation portal covering HTML, CSS, JavaScript, HTTP, and Web APIs, plus Firebase Authentication/Profile management, interactive search (`/api/search`), and the DevBot AI Copilot widget with clickable source citations.
- **`Admin/`** — React 19 + Vite CMS dashboard for managing HTML, CSS Basics, CSS Flexbox, JavaScript, HTTP, Web APIs, and live PDF AI training uploads.
- **`ML-Model/`** — Python preprocessing, Sentence-Transformer training/evaluation, and FastAPI inference server (`/health`, `/predict`).

## Environment Configuration

Copy each `.env.example` to `.env` before running locally or in production:

- `Backend/.env.example` → `Backend/.env` (`MONGO_URI`, `PORT`, `CORS_ORIGIN`, `ADMIN_API_KEY`, `GROQ_API_KEY_1..3`)
- `Frontend/.env.example` → `Frontend/.env` (`VITE_API_BASE_URL`, optional Firebase overrides)
- `Admin/.env.example` → `Admin/.env` (`VITE_API_BASE_URL`, `VITE_ADMIN_API_KEY`)

> In `NODE_ENV=production`, `ADMIN_API_KEY` is required on `Backend` unless `ALLOW_INSECURE_ADMIN=true` is explicitly set.

## Running Locally

```bash
# 1. Backend API (port 5000)
cd Backend && npm install && npm start

# 2. Frontend Portal (port 5173)
cd Frontend && npm install && npm run dev

# 3. Admin CMS (port 5174)
cd Admin && npm install && npm run dev
```

## Automated Testing & Quality Gates (SDLC)

```bash
# Backend unit & HTTP integration tests
cd Backend && npm test

# Frontend lint, unit tests, and production build
cd Frontend && npm run lint && npm test && npm run build

# Admin lint, unit tests, and production build
cd Admin && npm run lint && npm test && npm run build

# ML-Model pytest suite
cd ML-Model && pytest -v
```

CI checks are automated on every push and pull request via `.github/workflows/ci.yml`.

## Docker Deployment

```bash
docker compose up --build -d
```

Health check endpoint: `GET http://localhost:5000/health`
