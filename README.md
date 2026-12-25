# Company search

Put your dataset at backend/data/companies.csv (use a PRIVATE repository).

## Run locally
    cd backend && pip install -r requirements-dev.txt && pytest
    uvicorn app.main:app --reload
    cd frontend && npm install && npm run dev

## Render (backend)
- Root directory: backend
- Build: pip install -r requirements.txt
- Start: uvicorn app.main:app --host 0.0.0.0 --port $PORT
- Env: ALLOWED_ORIGINS=https://your-app.vercel.app   (no trailing slash)

## Vercel (frontend)
- Root directory: frontend
- Env: VITE_API_URL=https://your-api.onrender.com   (no trailing slash; redeploy after changing)

## Keep awake
Ping https://your-api.onrender.com/health every 10 minutes.
