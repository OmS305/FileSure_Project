import os
from datetime import date
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from .data import MAX_CAPITAL, STATES, STATUSES, load
from .search import search

CSV_PATH = Path(os.getenv("CSV_PATH", Path(__file__).parent.parent / "data" / "companies.csv"))
COMPANIES = load(CSV_PATH)

app = FastAPI(title="Company Search")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(","),
    allow_methods=["GET"],
)


@app.get("/health")
def health():
    return {"status": "ok", "records": len(COMPANIES)}


@app.get("/api/companies")
def companies(
    name: str = Query("", max_length=200),
    company_number: str = Query("", max_length=21),
    state: str = "",
    status: list[str] = Query([]),
    min_capital: int = Query(0, ge=0, le=MAX_CAPITAL),
    max_capital: int = Query(MAX_CAPITAL, ge=0, le=MAX_CAPITAL),
    incorporated_from: date | None = None,
    incorporated_to: date | None = None,
    sort_by: Literal["relevance", "name", "capital", "incorporated"] = "relevance",
    order: Literal["asc", "desc"] = "asc",
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=50),
):
    if state and state not in STATES:
        raise HTTPException(422, "Unknown state")
    if any(s not in STATUSES for s in status):
        raise HTTPException(422, "Unknown status")
    if min_capital > max_capital:
        raise HTTPException(422, "Minimum capital is above maximum")
    if incorporated_from and incorporated_to and incorporated_from > incorporated_to:
        raise HTTPException(422, "Incorporation start date is after end date")
    return search(COMPANIES, name, company_number, state, status,
                  min_capital, max_capital,
                  incorporated_from.isoformat() if incorporated_from else "",
                  incorporated_to.isoformat() if incorporated_to else "",
                  sort_by, order, page, limit)
