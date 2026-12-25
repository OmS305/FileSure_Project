import csv
import re
from datetime import date
from pathlib import Path

COLUMNS = {"company_number", "name", "old_name", "state", "incorporated",
           "status", "paid_up_capital_inr"}
NUMBER = re.compile(r"U\d{5}[A-Z]{2}\d{4}(?:PTC|PLC)\d{6}")
STATUSES = ["Active", "Under Liquidation", "Amalgamated", "Strike Off"]
STATES = """Andhra Pradesh|Arunachal Pradesh|Assam|Bihar|Chhattisgarh|Goa|Gujarat|Haryana|
Himachal Pradesh|Jharkhand|Karnataka|Kerala|Madhya Pradesh|Maharashtra|Manipur|Meghalaya|
Mizoram|Nagaland|Odisha|Punjab|Rajasthan|Sikkim|Tamil Nadu|Telangana|Tripura|Uttar Pradesh|
Uttarakhand|West Bengal|Andaman and Nicobar Islands|Chandigarh|
Dadra and Nagar Haveli and Daman and Diu|Delhi|Jammu and Kashmir|Ladakh|Lakshadweep|
Puducherry""".replace("\n", "").split("|")
MAX_CAPITAL = 100_000_000
SUFFIX = re.compile(r"(\s+(private|pvt|limited|ltd))+$")


def normalize(text: str) -> str:
    text = text.lower().replace("&", " and ").replace(".", "")
    text = " ".join(re.sub(r"[^a-z0-9]+", " ", text).split())
    return SUFFIX.sub("", text)


def load(path: Path) -> list[dict]:
    """Read and validate the whole CSV. Any bad row stops the load."""
    with open(path, newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        missing = COLUMNS - set(reader.fieldnames or [])
        if missing:
            raise ValueError(f"Missing columns: {sorted(missing)}")
        rows = list(reader)
    if not rows:
        raise ValueError("CSV has no rows")

    states = {s.lower(): s for s in STATES}
    statuses = {s.lower(): s for s in STATUSES}
    seen, errors, companies = set(), [], []
    for line, row in enumerate(rows, start=2):
        r = {k: (row[k] or "").strip() for k in COLUMNS}
        number = r["company_number"].upper()
        state = states.get(r["state"].lower())
        status = statuses.get(r["status"].lower())
        capital = r["paid_up_capital_inr"]
        problems = []
        if not NUMBER.fullmatch(number):
            problems.append("bad company number")
        if number in seen:
            problems.append("duplicate company number")
        if not r["name"]:
            problems.append("empty name")
        if not state:
            problems.append(f"unknown state '{r['state']}'")
        if not status:
            problems.append(f"unknown status '{r['status']}'")
        try:
            incorporated = date.fromisoformat(r["incorporated"]).isoformat()
        except ValueError:
            incorporated = ""
            problems.append("bad incorporation date")
        if not (capital.isdecimal() and int(capital) <= MAX_CAPITAL):
            problems.append("bad capital")
        seen.add(number)
        if problems:
            errors.append(f"line {line}: {', '.join(problems)}")
            continue
        companies.append({
            "company_number": number, "name": r["name"], "old_name": r["old_name"],
            "state": state, "incorporated": incorporated, "status": status,
            "paid_up_capital_inr": int(capital),
            "_name": normalize(r["name"]), "_old": normalize(r["old_name"]),
        })
    if errors:
        raise ValueError("Invalid CSV:\n" + "\n".join(errors[:20]))
    return companies
