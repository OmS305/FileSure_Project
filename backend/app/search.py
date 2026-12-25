from rapidfuzz import fuzz

from .data import normalize

CUTOFF = 80  # tune with real queries


def match_name(query: str, name: str):
    """Return (tier, score, label) or None. A lower tier is a better match."""
    if not name:
        return None
    q, n = query.replace(" ", ""), name.replace(" ", "")
    if q == n:
        return 0, 100, "Exact"
    if n.startswith(q):
        return 1, 100, "Starts with"
    if q in n:
        return 2, 100, "Partial"
    if len(q) < 4:
        return None
    words = query.split()
    per_word = sum(max(fuzz.ratio(w, x) for x in name.split()) for w in words) / len(words)
    score = max(fuzz.ratio(q, n), fuzz.token_sort_ratio(query, name), per_word)
    return (3, score, "Similar") if score >= CUTOFF else None


def search(companies, name="", number="", state="", statuses=(), min_capital=0,
           max_capital=100_000_000, incorporated_from="", incorporated_to="",
           sort_by="relevance", order="asc", page=1, limit=20):
    query, number = normalize(name), number.strip().upper()
    if name.strip() and not query:
        query = name.strip().lower()  # only a suffix or symbols was typed
    hits = []
    for c in companies:
        if number and number not in c["company_number"]:
            continue
        if state and c["state"] != state:
            continue
        if statuses and c["status"] not in statuses:
            continue
        if incorporated_from and c["incorporated"] < incorporated_from:
            continue
        if incorporated_to and c["incorporated"] > incorporated_to:
            continue
        if not min_capital <= c["paid_up_capital_inr"] <= max_capital:
            continue
        rank, reasons = (0, 0), []
        if query:
            found = []
            for field, label, weight in (("_name", "current name", 0), ("_old", "previous name", 1)):
                m = match_name(query, c[field])
                if m:
                    found.append(((m[0] * 2 + weight, -m[1]), f"{m[2]} {label} match"))
            if not found:
                continue
            rank, reason = min(found)
            reasons.append(reason)
        if number:
            exact = number == c["company_number"]
            reasons.append(f"{'Exact' if exact else 'Partial'} company number match")
            if exact:
                rank = (-1, 0)
        hits.append((rank, c, reasons))

    hits.sort(key=lambda h: h[1]["name"].lower())
    if sort_by == "relevance":
        hits.sort(key=lambda h: h[0])
    else:
        key = {"capital": "paid_up_capital_inr", "incorporated": "incorporated"}.get(
            sort_by, "name"
        )
        hits.sort(key=lambda h: h[1][key], reverse=order == "desc")

    start = (page - 1) * limit
    return {
        "total": len(hits), "page": page, "total_pages": -(-len(hits) // limit),
        "results": [{**{k: v for k, v in c.items() if not k.startswith("_")},
                     "reasons": r} for _, c, r in hits[start:start + limit]],
    }
