# FileSure Discover

FileSure Discover helps people quickly find and compare company information in one easy-to-use place.

Instead of searching through a large list manually, users can enter a company name or company number and get relevant results in seconds.

## What you can do

- **Search by company name** - Use the current name or a previous name.
- **Search by company number** - Enter a full or partial company number.
- **Filter the results** - Narrow down companies by state, status, paid-up capital, or incorporation date.
- **Sort the list** - Arrange results by name, paid-up capital, or incorporation date.
- **Review company details** - Open a result to see its current name, previous name, company number, state, status, incorporation date, and paid-up capital.
- **Move through large result lists** - Browse results a page at a time.

The search also understands small spelling differences and can suggest close name matches.

## Example information shown

Each company can include:

- Current and previous company names
- Company registration number
- Registration state
- Current status
- Incorporation date
- Paid-up capital

## How it works

FileSure Discover has two connected parts:

- A **website** that lets users enter searches and view results clearly.
- A **search service** that checks the company data and returns the matches.

The website and search service work together to provide fast, filtered, and easy-to-read results.


## Run locally
    cd backend && pip install -r requirements-dev.txt && pytest
    uvicorn app.main:app --reload
    cd frontend && npm install && npm run dev