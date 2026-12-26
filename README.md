# Research AI

Multi-agent research pipeline (search → reader → writer → critic) with a FastAPI backend and a Next.js frontend.

## Backend (FastAPI)

```bash
.venv/bin/uvicorn api:app --reload --port 8000
```

Endpoints:
- `GET /api/health`
- `POST /api/research` with JSON body `{"topic": "..."}`

## Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. Set `NEXT_PUBLIC_API_URL` if the backend is not on `http://localhost:8000`.
