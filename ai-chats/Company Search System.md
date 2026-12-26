> Exported with **GPTAha Free**. [Remove watermark & unlock unlimited exports →](https://www.gptaha.com/pricing?utm_source=export_watermark)

# Company Search System

**User:**

## The task: build a company search

People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

- Find companies by name, old name or company number, even with a spelling mistake
- Show enough to tell two similar companies apart
- Filter by state and status
- Make it clear when nothing matches, and what to try next



I have a csv database of these companies, the columns are as follows:

company_number, name, old_name, state, incorporated, status, paid_up_capital_inr.



company number is in the regex form : U63241UP2023PTC100000

state : can be any state or Union territory from India

status have following options: Under Liquidation, Active, Amalgamated, Strike Off

incorporated column has hashed dates

paid_up_capital_inr has values upto 10 crore

Name and old_name are strings





suggest a system for this task with consideration all the given factors

---

**Assistant:**

For this task, I would recommend building a **hybrid fuzzy company search system** rather than a basic database search or a full-fledged AI/LLM-based search engine.

You have only 600 companies, so the system should prioritize accuracy, typo tolerance, explainability, and speed while keeping the architecture relatively simple.

The ideal approach is:

**Normalized Search + Fuzzy Matching + Field-weighted Ranking + Filters**

# 1. Proposed system architecture

<box border radius="xl" padding={3} gap={3}>
  <box background="rgba(59,130,246,0.09)" radius="lg" padding={3} align="center">
    **Frontend — Company Search Page**

    <text color="secondary" size="xs">Search input · State filter · Status filter · Results</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box background="rgba(16,185,129,0.09)" radius="lg" padding={3} align="center">
    **Backend — FastAPI**

    <text color="secondary" size="xs">Query validation · Normalization · Filter processing</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <grid columns={2} gap={2}>
    <grid-item>
      <box border radius="lg" padding={3} height="100%">
        **Exact matching**

        <text color="secondary" size="xs">Company number, exact name, old name</text>
      </box>
    </grid-item>
    <grid-item>
      <box border radius="lg" padding={3} height="100%">
        **Fuzzy matching**

        <text color="secondary" size="xs">Typo detection, token similarity, ranking</text>
      </box>
    </grid-item>
  </grid>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box background="rgba(59,130,246,0.09)" radius="lg" padding={3} align="center">
    **Ranking and Result Assembly**

    <text color="secondary" size="xs">Weighted scores · Deduplication · Pagination</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box border radius="lg" padding={3} align="center">
    **CSV Dataset / Pandas / SQLite**

    <text color="secondary" size="xs">600 company records</text>
  </box>
</box>

# 2. Search strategy

The most important part of this task is ensuring that users can find a company even when they don't remember its exact registered name.

I would implement a multi-stage search pipeline.

## A. Data preprocessing and normalization

Before searching, preprocess all company names and company numbers.

For example:

| Original input | Normalized value |
|---|---|
| ABC Technologies Pvt. Ltd. | abc technologies pvt ltd |
| A.B.C Technologies | abc technologies |
| ABC TECHNOLOGIES | abc technologies |
| U63241UP2023PTC100000 | u63241up2023ptc100000 |

Normalization should include:

- Convert everything to lowercase.
- Remove unnecessary punctuation.
- Normalize multiple spaces.
- Normalize common legal suffixes such as Pvt. Ltd., Private Limited, Limited and LLP.
- Preserve the original company name for display.
- Maintain a separate normalized version of `name` and `old_name`.

**Important:** Don't permanently remove legal suffixes from the stored data. Keep both the original and normalized forms.

I would also create aliases for common abbreviations:

- Private Limited → Pvt Ltd
- Technologies → Tech (optional)
- Corporation → Corp

Avoid aggressive abbreviation expansion because it can create false matches.

## B. Exact matching first

Exact matching should always have priority over fuzzy matching.

Search these fields:

1. `company_number`
2. `name`
3. `old_name`

For company numbers, use case-insensitive exact matching and optionally support partial matching.

Example:

User enters:

`U63241UP2023PTC100000`

The system should identify the exact company number immediately.

Company numbers follow a predictable structure, so you can also validate their format:

```regex
^U\d{5}[A-Z]{2}\d{4}PTC\d{6}$
```

This helps distinguish company-number queries from ordinary name searches.

## C. Fuzzy matching for spelling mistakes

This is the most important component.

I recommend using **RapidFuzz** (Python library).

It is fast, lightweight and suitable for your dataset.

Use these matching algorithms:

| Algorithm | Purpose |
|---|---|
| Levenshtein | Detect character insertions, deletions and substitutions |
| WRatio | Overall fuzzy similarity |
| token_sort_ratio | Handle words appearing in different orders |
| token_set_ratio | Handle missing or additional words |

Example:

Suppose your database contains:

`Reliance Digital Technologies Private Limited`

Users might search:

- Reliance Digital Technology
- Reliance Digitial Technologies
- Digital Reliance Technologies
- Reliance Tech

Your fuzzy matching system should identify the relevant company despite these variations.

I would use `WRatio` as the primary fuzzy score and `token_set_ratio` as a supporting score.

Example implementation:

```python
from rapidfuzz import fuzz

def calculate_similarity(query, company):
    name_score = fuzz.WRatio(query, company["normalized_name"])

    old_name_score = fuzz.WRatio(
        query,
        company["normalized_old_name"]
    )

    return max(name_score, old_name_score)
```

However, don't use this score alone. Company numbers should have their own exact and partial matching logic.

# 3. Weighted ranking system

Not all fields should have equal importance.

For example, if somebody searches a company name, a match in the old name should still be useful, but an exact company number should rank higher.

I recommend the following ranking hierarchy:

| Match type | Priority |
|---|---:|
| Exact company number | 100 |
| Exact current name | 98 |
| Exact old name | 95 |
| Partial company number | 90 |
| Fuzzy current name | 70–94 |
| Fuzzy old name | 65–90 |

These are proposed ranking scores, not measured accuracy.

You can implement a ranking function:

```python
def rank_company(query, company):

    if query == company["company_number"].lower():
        return 100

    if query == company["normalized_name"]:
        return 98

    if query == company["normalized_old_name"]:
        return 95

    name_score = fuzz.WRatio(
        query,
        company["normalized_name"]
    )

    old_name_score = fuzz.WRatio(
        query,
        company["normalized_old_name"]
    )

    return max(name_score * 0.94, old_name_score * 0.90)
```

You can then sort results by descending score.

**My recommendation:** Keep matching scores internally and don't necessarily expose numerical scores to users. Instead, display why a result matched.

For example:

<box border radius="lg" padding={3} gap={2}>
  <row align="center" justify="between">
    **Reliance Digital Technologies Pvt Ltd**
    <badge color="success">Strong match</badge>
  </row>
  <text color="secondary" size="xs">Company No. U63241MH2023PTC100001</text>
  <row wrap="wrap" gap={2}>
    <badge color="info">Matched current name</badge>
    <badge>Active</badge>
    <badge>Maharashtra</badge>
  </row>
  <divider color="subtle"/>
  <text size="sm" color="secondary">Previously known as</text>
  **Reliance Digital Solutions Pvt Ltd**
  <row justify="between">
    <text color="secondary" size="xs">Incorporated: 2023 (illustrative)</text>
    <text color="secondary" size="xs">Capital: ₹5.2 Cr</text>
  </row>
</box>

# 4. Filters

Your dataset has two important filterable fields:

- State
- Status

Implement these as independent filters that work alongside the search query.

**State filter**

Include all 28 Indian states and 8 Union Territories.

**Status filter**

- Under Liquidation
- Active
- Amalgamated
- Strike Off

I recommend multi-select filters so users can select multiple states or statuses.

Example:

Search: `Reliance`

State: Maharashtra, Gujarat

Status: Active

The search engine should first identify matching companies and then apply the selected filters.

Conceptually:

```python
results = search_companies(query)

results = [
    company for company in results
    if (not states or company["state"] in states)
    and (not statuses or company["status"] in statuses)
]
```

For efficiency, you can apply filters before fuzzy matching, particularly if the dataset grows.

# 5. Handling hashed incorporation dates

This requires special attention.

You mentioned that `incorporated` contains hashed dates.

First, determine what type of hashing or encoding has been used.

There are two possibilities:

**Case 1: Reversible encoding or encryption**

If you have the corresponding decoding/decryption method and key, recover the original dates and store them in a standard format such as:

`YYYY-MM-DD`

**Case 2: Cryptographic hashing**

If the dates were hashed using SHA-256 or another one-way hashing algorithm, the original dates cannot generally be recovered from the hash.

In this situation:

- Preserve the original hashed value.
- Don't display it as an incorporation date.
- Don't use it for date-based sorting or filtering.
- Display "Incorporation date unavailable" instead.

If you can recover the dates, you can show the incorporation date on each result.

# 6. Company results UI

The search results should help users distinguish between companies with similar names.

I would use a card-based layout with the following information:

<box border radius="xl" padding={3} gap={3}>
  <row align="center" justify="between">
    <title size="lg">Company Search</title>
    <badge color="success">600 companies</badge>
  </row>
  <box border radius="lg" padding={2} gap={1}>
    <row align="center" gap={2}>
      <icon name="search" color="secondary"/>
      <text color="secondary" size="sm">Search company name, old name or number...</text>
    </row>
  </box>
  <row gap={2}>
    <box border radius="md" padding={2} flex="1">
      <text color="secondary" size="xs">State</text>
      **All states**
    </box>
    <box border radius="md" padding={2} flex="1">
      <text color="secondary" size="xs">Status</text>
      **All statuses**
    </box>
  </row>
  <divider color="subtle"/>
  <row align="center" justify="between">
    **Search results**
    <text color="secondary" size="xs">3 illustrative results</text>
  </row>
  <box border radius="lg" padding={3} gap={2}>
    <row align="center" justify="between">
      **ABC Technologies Private Limited**
      <badge color="success">Active</badge>
    </row>
    <text color="secondary" size="xs">U63241MH2023PTC100001</text>
    <row wrap="wrap" gap={2}>
      <badge>Maharashtra</badge>
      <badge color="info">Current name match</badge>
    </row>
    <text size="xs" color="secondary">Previous name: ABC Digital Solutions Pvt Ltd</text>
    <row justify="between">
      <text color="secondary" size="xs">Incorporated: 12 May 2023</text>
      **₹5.2 Cr**
    </row>
  </box>
  <box border radius="lg" padding={3} gap={2}>
    <row align="center" justify="between">
      **ABC Technology Solutions Limited**
      <badge color="warning">Strike Off</badge>
    </row>
    <text color="secondary" size="xs">U72900DL2022PLC100002</text>
    <row wrap="wrap" gap={2}>
      <badge>Delhi</badge>
      <badge color="info">Fuzzy name match</badge>
    </row>
    <text size="xs" color="secondary">Previous name: ABC Tech Services</text>
    <row justify="between">
      <text color="secondary" size="xs">Incorporated: 2022</text>
      **₹1.5 Cr**
    </row>
  </box>
  <box border radius="lg" padding={3} gap={2}>
    <row align="center" justify="between">
      **ABC Digital Technologies LLP**
      <badge color="success">Active</badge>
    </row>
    <text color="secondary" size="xs">U62099KA2024PTC100003</text>
    <row wrap="wrap" gap={2}>
      <badge>Karnataka</badge>
      <badge color="info">Old name match</badge>
    </row>
    <text size="xs" color="secondary">Previous name: ABC Digital Systems</text>
    <row justify="between">
      <text color="secondary" size="xs">Incorporated: 2024</text>
      **₹75 L**
    </row>
  </box>
  <caption color="secondary">Illustrative UI only. All company records and dates above are fictional examples.</caption>
</box>

The important fields are:

1. Company name
2. Company number
3. Previous company name
4. State
5. Status
6. Incorporation date
7. Paid-up capital
8. Match reason

Paid-up capital should be formatted into readable units:

- ₹50,000
- ₹25 L
- ₹1.5 Cr
- ₹10 Cr

# 7. Handling zero results

Don't just display "No results found."

Give users useful suggestions.

For example:

<box border radius="lg" padding={3} gap={3}>
  <box align="center" gap={1}>
    <icon name="search-x" size="3xl" color="secondary"/>
    **No companies found**
    <text color="secondary" size="sm">We couldn't find a company matching "Relaince Digitals".</text>
  </box>
  <divider color="subtle"/>
  **Try the following:**
  - Check the spelling of the company name.
  - Search using fewer keywords.
  - Try its previous company name.
  - Search using the company registration number.
  - Remove the state or status filters.
  <button block variant="outline" color="secondary">Clear all filters</button>
</box>

I would also implement a suggestion mechanism.

For example:

User enters: `Relaince Digital`

System suggests:

`Did you mean Reliance Digital?`

You can generate suggestions using RapidFuzz's `process.extract()`.

# 8. Recommended technology stack

Since the dataset is small, I wouldn't introduce Elasticsearch, vector databases or complex infrastructure.

| Layer | Technology | Reason |
|---|---|---|
| Frontend | React + Tailwind CSS | Responsive search UI |
| Backend | Python + FastAPI | Lightweight API |
| Data processing | Pandas | CSV loading and cleaning |
| Fuzzy search | RapidFuzz | Typo-tolerant matching |
| Storage | SQLite | Simple persistent database |
| Validation | Pydantic | API input validation |

You could even initially skip SQLite and load the CSV into Pandas when the application starts.

For 600 records, in-memory search is more than sufficient.

# 9. Suggested API design

I would keep the backend API simple.

**Endpoint:**

```http
GET /api/companies/search
```

Example:

```http
/api/companies/search?q=relaince
    &state=Maharashtra
    &status=Active
    &page=1
    &limit=10
```

Example response:

```json
{
  "total": 1,
  "page": 1,
  "results": [
    {
      "company_number": "U63241MH2023PTC100001",
      "name": "Reliance Digital Technologies Pvt Ltd",
      "old_name": "Reliance Digital Solutions",
      "state": "Maharashtra",
      "incorporated": null,
      "status": "Active",
      "paid_up_capital_inr": 52000000,
      "match_type": "fuzzy_name",
      "match_score": 94
    }
  ],
  "suggestions": []
}
```

This is an illustrative response schema.

# 10. Additional considerations that will improve your solution

There are a few things I would specifically account for in the implementation.

| Problem | Recommended solution |
|---|---|
| Similar company names | Show company number, state and status prominently |
| Typing mistakes | RapidFuzz matching |
| Old company names | Search both current and previous names |
| Duplicate records | Deduplicate using company number |
| Legal suffix differences | Normalize suffixes |
| Empty search | Display all companies with pagination |
| Invalid company number | Validate format and fall back to name search |
| Very short queries | Prefer exact and prefix matching to avoid noisy fuzzy results |
| Hashed dates | Decode if possible; otherwise show unavailable |
| Large result sets | Pagination and result limits |

One particularly important point: **avoid returning arbitrary fuzzy matches for very short queries.** For example, searching for `AB` could match hundreds of companies. Use a minimum query length for fuzzy matching, while still allowing exact company-number or exact-name searches.

---

# 11. Final recommended implementation plan

I would build this in the following order:

<list connector="solid" marker="number" gap={2}>
  <list-item>
    **Dataset ingestion**

    Load CSV, validate columns, validate company numbers, check missing values and duplicate company numbers.
  </list-item>
  <list-item>
    **Normalization engine**

    Create normalized current-name and old-name fields without modifying original records.
  </list-item>
  <list-item>
    **Search engine**

    Implement exact matching, prefix matching, partial company-number matching and RapidFuzz-based fuzzy matching.
  </list-item>
  <list-item>
    **Ranking engine**

    Prioritize exact matches, current names and previous names using weighted scores.
  </list-item>
  <list-item>
    **Filtering**

    Implement state and status filters with multi-select support.
  </list-item>
  <list-item>
    **FastAPI integration**

    Create search, filter and company-detail endpoints.
  </list-item>
  <list-item>
    **React frontend**

    Implement search input, filters, result cards, loading states and empty states.
  </list-item>
  <list-item>
    **Testing**

    Test spelling mistakes, abbreviations, old names, duplicate names, company numbers, filter combinations and no-result scenarios.
  </list-item>
</list>

# 12. What I would choose for this assignment

<badge color="success">Recommended architecture</badge>

| Component | Final choice |
|---|---|
| Search algorithm | Hybrid exact + fuzzy |
| Fuzzy library | RapidFuzz |
| Primary ranking | WRatio |
| Secondary ranking | Token Set Ratio |
| Name normalization | Custom Python normalizer |
| Filters | State + Status |
| Dataset | Pandas initially |
| Backend | FastAPI |
| Frontend | React + Tailwind |
| Database | SQLite, optional initially |
| Deployment | Single lightweight application |

**One thing I would avoid:** Using embeddings, semantic search or an LLM to identify companies. Company identification is fundamentally a string-matching problem here. An LLM adds cost, latency and unpredictable matching behavior without providing meaningful advantages for 600 records.

**My biggest recommendation:** Make the search explainable. Don't just show that a company matched; show whether it matched through its current name, previous name or company number. That directly addresses the central challenge of distinguishing similar companies and makes the application much more useful.

I can also help you turn this architecture into a complete working project with the FastAPI fuzzy-search backend, React interface and CSV integration.

---

**User:**

![image(1).webp](gptaha-image://file_0000000081e89211bee1a349fff1bedb)

![image(2).webp](gptaha-image://file_00000000129c9211b2296baa57822132)

i am thinking of a common name search which looks for both name and old_name.
for company number, there will be placeholder stating the the format, but if incase someone puts only a part of the whole number for example UP2023 or up2023, it will still show all the numbers containing that section of number.
For incorporated a date filter like from this date (using a calendar drop down), hence it will show the companies incorporated from that date onwards in chronological order.
For state user can type and all the suggested states will be visible like pasted image.
For status a drop down with multiple select options.
for paid capital a slider to set range with upper limit 10cr (the paid capital has values in integers like 10000000) like pasted image.

---

**Assistant:**

I think this is a much better approach. Rather than putting all search fields into one search box, you're designing a **structured company discovery page** where each field has a specific purpose.

I would retain exactly this interaction model. It is intuitive, similar to familiar job-search and location-filter interfaces, and gives users control over how they find companies.

Here's how I would finalize the system.

# 1. Proposed search interface

<box border radius="xl" padding={3} gap={3}>
  <title size="xl">Find a Company</title>
  <text color="secondary" size="xs">Search and filter across 600 companies.</text>
  <divider color="subtle"/>
  **Company name**
  <box border radius="md" padding={3}>
    <row align="center" gap={2}>
      <icon name="search" color="secondary"/>
      <text color="secondary" size="sm">Enter current or previous company name</text>
    </row>
  </box>
  <text color="secondary" size="xs">Searches both name and old_name, including spelling variations.</text>
  **Company number**
  <box border radius="md" padding={3}>
    <text color="secondary" size="sm">e.g. U63241UP2023PTC100000</text>
  </box>
  <text color="secondary" size="xs">Full or partial company number is supported.</text>
  **Incorporated from**
  <box border radius="md" padding={3}>
    <row align="center" justify="between">
      <text color="secondary" size="sm">Select starting date</text>
      <icon name="calendar" color="secondary"/>
    </row>
  </box>
  <text color="secondary" size="xs">Shows companies incorporated on or after the selected date.</text>
  **State / Union Territory**
  <box border radius="md" padding={3} gap={2}>
    <text color="secondary" size="sm">Type a state or UT...</text>
    <divider color="subtle"/>
    <text size="sm" color="info">Maharashtra</text>
    <text size="sm">Madhya Pradesh</text>
    <text size="sm">Manipur</text>
    <text size="sm">Meghalaya</text>
  </box>
  **Company status**
  <box border radius="md" padding={3} gap={2}>
    <row justify="between" align="center">
      <text color="secondary" size="sm">Select statuses</text>
      <icon name="chevron-down" color="secondary"/>
    </row>
    <divider color="subtle"/>
    {#each ["Active","Under Liquidation","Amalgamated","Strike Off"] as s}
      <row align="center" gap={2}>
        <checkbox defaultChecked={false} lineThrough={false}>{s}</checkbox>
      </row>
    {/each}
  </box>
  **Paid-up capital**
  <box border radius="md" padding={3} gap={3}>
    <row justify="between">
      <text color="secondary" size="xs">Minimum</text>
      **₹0**
    </row>
    <row justify="between">
      <text color="secondary" size="xs">Maximum</text>
      **₹10 Cr**
    </row>
    <box background="surface-tertiary" radius="full" height="6px">
      <box background="#2997D5" radius="full" height="6px" width="100%"/>
    </box>
    <row justify="between">
      <text color="secondary" size="xs">₹0</text>
      <text color="secondary" size="xs">₹2 Cr</text>
      <text color="secondary" size="xs">₹4 Cr</text>
      <text color="secondary" size="xs">₹6 Cr</text>
      <text color="secondary" size="xs">₹8 Cr</text>
      <text color="secondary" size="xs">₹10 Cr</text>
    </row>
    <caption color="secondary">Illustrative range slider. Users can adjust both minimum and maximum values.</caption>
  </box>
  <button block>Search Companies</button>
  <button block variant="outline" color="secondary">Reset Filters</button>
</box>

# 2. How each search field should work

This is the logic I would implement for each field.

## A. Company name — common search

One search input should search both:

- `name`
- `old_name`

For example, suppose your database contains:

| name | old_name |
|---|---|
| ABC Technologies Pvt Ltd | ABC Digital Solutions |
| XYZ Industries Ltd | XYZ Manufacturing |
| Reliance Digital Pvt Ltd | Reliance Tech Solutions |

If someone searches `Reliance Tech`, the third company should appear even though its current name is different.

I recommend three matching techniques:

1. Exact matching: Exact current or previous company name.
2. Substring matching: Query exists within either name.
3. Fuzzy matching: Detect spelling mistakes and word-order differences using RapidFuzz.

Use the highest matching score across the two fields.

Also show a small match indicator:

- Matched current name
- Matched previous name
- Fuzzy name match

This makes the search transparent.

## B. Company number — partial substring search

Your approach here is correct.

Do not require the user to enter the entire company number.

For example:

| User input | Matching behavior |
|---|---|
| U63241UP2023PTC100000 | Exact match |
| UP2023 | All numbers containing UP2023 |
| up2023 | Same results as UP2023 |
| PTC100 | All numbers containing PTC100 |
| 2023 | All company numbers containing 2023 |

Implementation:

```python
def search_company_number(query, companies):
    query = query.strip().upper()

    return [
        company for company in companies
        if query in company["company_number"].upper()
    ]
```

You should not reject partial inputs using the complete company-number regex.

The regex should only be used for validating complete company numbers, not restricting searches.

## C. Incorporated — date picker

Use a calendar dropdown, as you suggested.

The logic:

```python
company["incorporated_date"] >= selected_date
```

For example:

User selects: 01 January 2023.

The results include companies incorporated on or after 01 January 2023.

**Sorting:** I recommend newest incorporated companies first by default, with an optional ascending/descending sort control.

One important dependency: your dataset currently has hashed incorporation dates. You need to recover the actual dates before implementing this filter. If these are one-way cryptographic hashes, they cannot be directly converted back into dates.

## D. State — searchable autocomplete

Your screenshot is a good reference.

Implement an autocomplete dropdown:

- User starts typing `mum`.
- Show matching state/UT names as suggestions.
- User selects one.
- Selected state appears in the input.
- Allow clearing the selection.

Use the official names of all 28 states and 8 Union Territories.

I recommend single-select because this is a company-location filter, and it keeps the interface simple. You can add multi-select later if needed.

## E. Status — multi-select dropdown

Your proposed dropdown is ideal.

Options:

- Active
- Under Liquidation
- Amalgamated
- Strike Off

Allow multiple selections.

For example, selecting Active and Under Liquidation should return companies having either of those statuses.

The filter should use OR within the selected statuses.

## F. Paid-up capital — range slider

This is where I would slightly improve your proposed design.

Use a **dual-thumb range slider**, not a single-thumb slider.

Your database stores capital as integers, so the conversion is straightforward.

<box border radius="lg" padding={3} gap={2}>
  **Paid-up capital range**
  <grid columns={2} gap={2}>
    <grid-item>
      <text color="secondary" size="xs">Minimum capital</text>
      <title size="xl" color="default" tabularNums>₹1 L</title>
    </grid-item>
    <grid-item>
      <text color="secondary" size="xs">Maximum capital</text>
      <title size="xl" color="default" tabularNums>₹5 Cr</title>
    </grid-item>
  </grid>
  <text color="secondary" size="xs">Illustrative range selection</text>
  <box background="surface-tertiary" radius="full" height="7px">
    <box background="#2997D5" radius="full" height="7px" width="50%"/>
  </box>
  <row justify="between">
    <text color="secondary" size="xs">₹0</text>
    <text color="secondary" size="xs">₹10 Cr</text>
  </row>
</box>

Conversion:

\[
1\text{ Cr} = 10,000,000
\]

Therefore:

| Display value | Database value |
|---|---:|
| ₹0 | 0 |
| ₹1 L | 100,000 |
| ₹50 L | 5,000,000 |
| ₹1 Cr | 10,000,000 |
| ₹5 Cr | 50,000,000 |
| ₹10 Cr | 100,000,000 |

Backend filtering:

```python
filtered = [
    c for c in companies
    if min_capital <= c["paid_up_capital_inr"] <= max_capital
]
```

The default range should be ₹0–₹10 Cr, so no companies are excluded initially.

# 3. How all filters work together

This is an important design decision.

Use **AND logic between different filters**, but OR logic within multi-select status options.

For example:

<box border radius="lg" padding={3} gap={2}>
  **Example search**
  <row justify="between">
    <text color="secondary" size="sm">Company name</text>
    **Reliance**
  </row>
  <row justify="between">
    <text color="secondary" size="sm">Company number</text>
    **UP2023**
  </row>
  <row justify="between">
    <text color="secondary" size="sm">Incorporated from</text>
    **01 Jan 2023**
  </row>
  <row justify="between">
    <text color="secondary" size="sm">State</text>
    **Maharashtra**
  </row>
  <row justify="between">
    <text color="secondary" size="sm">Status</text>
    **Active OR Amalgamated**
  </row>
  <row justify="between">
    <text color="secondary" size="sm">Capital</text>
    **₹1 Cr – ₹5 Cr**
  </row>
  <divider color="subtle"/>
  <text color="success" weight="semibold" size="sm">All conditions must be satisfied.</text>
</box>

One consideration: I would treat company name and company number as independent search fields. If both are filled, require both conditions to match. Make this behavior clear to users.

# 4. Backend architecture and API

I recommend a single search endpoint with query parameters.

```http
GET /api/companies/search
```

Example:

```http
/api/companies/search?
name=Reliance
&company_number=UP2023
&incorporated_from=2023-01-01
&state=Maharashtra
&status=Active,Amalgamated
&min_capital=10000000
&max_capital=50000000
&sort_by=incorporated
&order=desc
```

Backend processing sequence:

<CodeBlock language="python" editable>
def search_companies(params, companies):

    results = companies

    # 1. Company name: search current and old names
    if params.name:
        results = fuzzy_name_search(
            results, params.name
        )

    # 2. Partial company number
    if params.company_number:
        query = params.company_number.upper()

        results = [
            c for c in results
            if query in c["company_number"].upper()
        ]

    # 3. Incorporation date
    if params.incorporated_from:
        results = [
            c for c in results
            if c["incorporated_date"]
            and c["incorporated_date"] >= params.incorporated_from
        ]

    # 4. State
    if params.state:
        results = [
            c for c in results
            if c["state"] == params.state
        ]

    # 5. Multiple statuses
    if params.status:
        results = [
            c for c in results
            if c["status"] in params.status
        ]

    # 6. Paid-up capital range
    results = [
        c for c in results
        if params.min_capital <=
        c["paid_up_capital_inr"] <=
        params.max_capital
    ]

    # 7. Chronological sorting
    results.sort(
        key=lambda c: c["incorporated_date"],
        reverse=True
    )

    return results
</CodeBlock>

This is the processing outline; production code should also handle missing dates, optional filters and pagination.

# 5. My final recommendations

| Field | UI component | Search logic |
|---|---|---|
| Company name | Text input | Current + old name + fuzzy |
| Company number | Text input | Case-insensitive substring |
| Incorporated | Calendar date picker | Greater than or equal to date |
| State | Autocomplete dropdown | Exact selected state |
| Status | Multi-select dropdown | OR within selections |
| Paid-up capital | Dual-range slider | Inclusive numeric range |

I would add three small features:

1. **Live result count:** Show `24 companies found` as filters are applied.
2. **Active filter chips:** Display selected filters with individual remove options.
3. **Sort control:** Newest incorporated, oldest incorporated, highest capital and lowest capital.

And one final architectural decision: for 600 records, keep the dataset in memory using Pandas initially and use RapidFuzz for name matching. You do not need Elasticsearch, vector search, embeddings or an LLM.

**Overall, your proposed design is solid.** It separates different search intentions, handles partial company identifiers, and gives users precise control over filtering. I would use this as the final product specification before starting implementation.

---

**User:**

give a directory structure for the project

---

**Assistant:**

For this project, I recommend a **React + Vite + Tailwind CSS frontend and Python + FastAPI backend**, with Pandas for CSV processing and RapidFuzz for fuzzy company-name matching.

Keep the frontend and backend separate so that the search logic can be developed and tested independently.

# Recommended project directory structure

```text
company-search/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   │
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   └── routes/
│   │   │       ├── __init__.py
│   │   │       └── company_routes.py
│   │   │
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   └── config.py
│   │   │
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── company.py
│   │   │
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   └── company_schema.py
│   │   │
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── data_loader.py
│   │   │   ├── normalization.py
│   │   │   ├── fuzzy_search.py
│   │   │   ├── company_number_search.py
│   │   │   ├── filter_service.py
│   │   │   └── ranking.py
│   │   │
│   │   └── utils/
│   │       ├── __init__.py
│   │       ├── constants.py
│   │       └── date_utils.py
│   │
│   ├── data/
│   │   └── companies.csv
│   │
│   ├── tests/
│   │   ├── test_normalization.py
│   │   ├── test_fuzzy_search.py
│   │   ├── test_company_number.py
│   │   ├── test_filters.py
│   │   └── test_api.py
│   │
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   │
│   ├── src/
│   │   ├── assets/
│   │   │
│   │   ├── components/
│   │   │   ├── search/
│   │   │   │   ├── CompanyNameSearch.jsx
│   │   │   │   └── CompanyNumberSearch.jsx
│   │   │   │
│   │   │   ├── filters/
│   │   │   │   ├── StateAutocomplete.jsx
│   │   │   │   ├── StatusDropdown.jsx
│   │   │   │   ├── IncorporatedDatePicker.jsx
│   │   │   │   └── CapitalRangeSlider.jsx
│   │   │   │
│   │   │   ├── company/
│   │   │   │   ├── CompanyCard.jsx
│   │   │   │   ├── CompanyList.jsx
│   │   │   │   └── CompanyDetails.jsx
│   │   │   │
│   │   │   └── common/
│   │   │       ├── Header.jsx
│   │   │       ├── Loading.jsx
│   │   │       ├── EmptyState.jsx
│   │   │       └── ActiveFilterChips.jsx
│   │   │
│   │   ├── pages/
│   │   │   └── CompanySearchPage.jsx
│   │   │
│   │   ├── services/
│   │   │   └── companyApi.js
│   │   │
│   │   ├── hooks/
│   │   │   └── useCompanySearch.js
│   │   │
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   │
│   │   ├── constants/
│   │   │   └── states.js
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
│
├── README.md
├── .gitignore
└── docker-compose.yml
```

# 1. Backend responsibilities

The backend is where the core search functionality lives.

| File | Responsibility |
|---|---|
| `main.py` | Initialize FastAPI and register routes |
| `company_routes.py` | Search API endpoints |
| `company.py` | Company data model |
| `company_schema.py` | Request/response validation |
| `data_loader.py` | Load CSV and validate records |
| `normalization.py` | Normalize names and search inputs |
| `fuzzy_search.py` | Search current and old company names |
| `company_number_search.py` | Partial and exact company-number matching |
| `filter_service.py` | State, status, date and capital filtering |
| `ranking.py` | Rank matching companies |
| `date_utils.py` | Handle incorporation dates |

### Suggested search pipeline

```text
CSV Dataset
    |
    v
Data Loader
    |
    v
Normalization
    |
    v
Search Query
    |
    +---- Company Name Search
    |
    +---- Company Number Search
    |
    v
Ranking
    |
    v
Apply Filters
    |
    v
Sorting + Pagination
    |
    v
API Response
```

# 2. Frontend responsibilities

Keep each filter as an independent React component.

| Component | Responsibility |
|---|---|
| `CompanyNameSearch.jsx` | Search current and previous company names |
| `CompanyNumberSearch.jsx` | Accept full or partial company numbers |
| `StateAutocomplete.jsx` | Searchable state/UT suggestions |
| `StatusDropdown.jsx` | Multi-select company statuses |
| `IncorporatedDatePicker.jsx` | Select incorporation starting date |
| `CapitalRangeSlider.jsx` | Dual-thumb capital range |
| `CompanyCard.jsx` | Display individual company information |
| `CompanyList.jsx` | Render search results |
| `ActiveFilterChips.jsx` | Display and remove selected filters |
| `EmptyState.jsx` | Handle zero-result scenarios |

# 3. Python dependencies

Create `backend/requirements.txt`:

```text
fastapi
uvicorn[standard]
pandas
rapidfuzz
pydantic
python-dotenv
pytest
httpx
```

# 4. Frontend dependencies

Initialize using Vite:

```bash
npm create vite@latest frontend -- --template react
```

Install dependencies:

```bash
cd frontend

npm install

npm install axios lucide-react

npm install tailwindcss @tailwindcss/vite
```

# 5. Important implementation decisions

I recommend keeping these things in mind while developing:

1. **Load CSV once:** Load the 600 company records when the backend starts rather than reading the CSV on every search request.

2. **Precompute normalized names:** Store normalized current and old names in memory to avoid repeatedly processing them.

3. **Keep original values:** Never overwrite the original company names or company numbers during normalization.

4. **Separate search from filtering:** Keep fuzzy matching and company-number matching separate from state, status, date and capital filters.

5. **Handle hashed dates carefully:** Implement date filtering only after establishing whether the incorporation dates are recoverable.

6. **Use pagination:** Even though there are only 600 records, return results in manageable pages.

# 6. Recommended development order

<list marker="number" gap={2}>
  <list-item>
    **Dataset handling**

    Build `data_loader.py` and validate all 600 records.
  </list-item>
  <list-item>
    **Search engine**

    Implement normalization, fuzzy matching and partial company-number matching.
  </list-item>
  <list-item>
    **Filtering and ranking**

    Implement all four filters and result sorting.
  </list-item>
  <list-item>
    **FastAPI**

    Build and test the search endpoint using Swagger UI.
  </list-item>
  <list-item>
    **React interface**

    Build the search page and individual filter components.
  </list-item>
  <list-item>
    **Integration and testing**

    Connect React to FastAPI and test different combinations of search queries and filters.
  </list-item>
</list>

**My suggestion:** Start with the backend search engine before designing the frontend. The most important part of this assignment is getting matching and filtering correct. Once the API works reliably, connecting the React components will be straightforward.

---

**User:**

i also want to add a feature in which if the csv is updated, the database will update too

---

**Assistant:**

That's a good addition. I recommend implementing a **CSV-to-database synchronization mechanism** so that whenever the CSV changes, your application detects the update and synchronizes the database automatically.

Since you have only 600 companies, SQLite is sufficient. You don't need PostgreSQL or a complex database infrastructure.

## 1. Updated architecture

I would introduce a dedicated `sync` module in the backend.

<box border radius="lg" padding={3} gap={2}>
  <box background="rgba(59,130,246,0.09)" radius="md" padding={3} align="center">
    **companies.csv**

    <text color="secondary" size="xs">Updated / replaced CSV file</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box border radius="md" padding={3} align="center">
    **CSV Change Detector**

    <text color="secondary" size="xs">File modification time + content hash</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box border radius="md" padding={3} align="center">
    **CSV Validation**

    <text color="secondary" size="xs">Columns · Data types · Duplicate company numbers · Invalid values</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box border={{size:1,color:"#16A34A"}} radius="md" padding={3} align="center">
    **Database Synchronization**

    <text color="secondary" size="xs">Insert new · Update existing · Handle deleted records</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box background="rgba(16,185,129,0.09)" radius="md" padding={3} align="center">
    **SQLite Database**

    <text color="secondary" size="xs">Latest company records available to search API</text>
  </box>
</box>

## 2. Updated directory structure

Add the following files to your existing backend:

```text
backend/
│
├── app/
│   ├── main.py
│   │
│   ├── api/
│   │   └── routes/
│   │       ├── company_routes.py
│   │       └── sync_routes.py
│   │
│   ├── core/
│   │   └── config.py
│   │
│   ├── models/
│   │   └── company.py
│   │
│   ├── schemas/
│   │   └── company_schema.py
│   │
│   ├── services/
│   │   ├── data_loader.py
│   │   ├── normalization.py
│   │   ├── fuzzy_search.py
│   │   ├── company_number_search.py
│   │   ├── filter_service.py
│   │   ├── ranking.py
│   │   │
│   │   └── sync/
│   │       ├── __init__.py
│   │       ├── csv_detector.py
│   │       ├── csv_validator.py
│   │       ├── database_sync.py
│   │       └── sync_manager.py
│   │
│   ├── database/
│   │   ├── __init__.py
│   │   ├── connection.py
│   │   └── migrations.py
│   │
│   └── utils/
│       ├── constants.py
│       └── date_utils.py
│
├── data/
│   └── companies.csv
│
├── storage/
│   └── companies.db
│
├── tests/
│   ├── test_csv_sync.py
│   ├── test_csv_validation.py
│   └── test_database.py
│
└── requirements.txt
```

## 3. How synchronization should work

I recommend supporting three types of synchronization.

| Scenario | Expected database action |
|---|---|
| New company added to CSV | Insert new record |
| Existing company details changed | Update existing record |
| Company removed from CSV | Remove corresponding record |

Use `company_number` as the unique identifier because it is the natural primary key in your dataset.

For example:

**Before CSV update**

| Company number | Name | State |
|---|---|---|
| U12345MH2023PTC100001 | ABC Technologies | Maharashtra |
| U12345DL2023PTC100002 | XYZ Industries | Delhi |

**After CSV update**

| Company number | Name | State |
|---|---|---|
| U12345MH2023PTC100001 | ABC Technologies India | Maharashtra |
| U12345DL2023PTC100002 | XYZ Industries | Delhi |
| U12345UP2024PTC100003 | New Digital Solutions | UP |

Expected database changes:

- ABC Technologies → Update name.
- XYZ Industries → No change.
- New Digital Solutions → Insert.

## 4. CSV change detection

I recommend using a SHA-256 content hash instead of relying only on file modification time.

Why?

A file's modification timestamp can change even when its contents remain identical. A content hash detects actual content changes.

`csv_detector.py`

```python
import hashlib

def calculate_file_hash(file_path):
    sha256 = hashlib.sha256()

    with open(file_path, "rb") as file:
        for chunk in iter(lambda: file.read(4096), b""):
            sha256.update(chunk)

    return sha256.hexdigest()
```

Store the last successfully synchronized hash in a sync metadata table.

When the hash changes, trigger synchronization.

## 5. Database synchronization logic

Use SQLite with SQLAlchemy or the built-in SQLite library.

The synchronization process should:

1. Read the updated CSV.
2. Validate its structure and records.
3. Calculate the new content hash.
4. Compare it with the previously synchronized hash.
5. Identify inserted, updated and deleted company numbers.
6. Apply changes inside a database transaction.
7. Update the stored hash only after successful synchronization.

**Important:** If validation fails, don't modify the database. Keep the previous valid database intact.

For database updates, use an UPSERT operation (`INSERT ... ON CONFLICT DO UPDATE`).

For deleted records, use a full-snapshot reconciliation because your CSV represents the complete company dataset. Only do this after the entire CSV passes validation.

## 6. When should synchronization happen?

There are three possible approaches:

| Approach | How it works | Recommendation |
|---|---|---|
| Startup sync | Check CSV whenever backend starts | Essential |
| Periodic sync | Check every 30–60 seconds | Optional |
| Manual sync | Admin clicks a Sync button | Useful |

My recommendation is to combine all three:

- Sync on application startup.
- Periodically check for CSV changes.
- Provide an admin-only manual synchronization endpoint.

You can also use a file watcher such as `watchdog`, but it isn't necessary initially. Periodic hash checks are simpler and more reliable when files are replaced rather than edited in place.

## 7. Add a sync management API

Create `sync_routes.py`.

Suggested endpoints:

| Endpoint | Purpose |
|---|---|
| `GET /api/sync/status` | Last sync time and current sync status |
| `POST /api/sync/trigger` | Manually trigger synchronization |
| `GET /api/sync/history` | View previous synchronization results |

Example status response:

```json
{
  "status": "success",
  "last_synced": "2026-12-25T12:30:00",
  "total_records": 600,
  "inserted": 5,
  "updated": 3,
  "deleted": 2
}
```

## 8. One additional feature I'd include in the UI

An admin-only dataset synchronization section.

<box border radius="xl" padding={3} gap={3}>
  <row justify="between" align="center">
    **Dataset Management**
    <badge color="success">Synced</badge>
  </row>
  <grid columns={2} gap={2}>
    <grid-item>
      <box background="surface-secondary" radius="md" padding={3}>
        <title size="2xl" tabularNums>600</title>
        <text color="secondary" size="xs">Total companies</text>
      </box>
    </grid-item>
    <grid-item>
      <box background="surface-secondary" radius="md" padding={3}>
        <title size="2xl" tabularNums>25 Dec</title>
        <text color="secondary" size="xs">Last synchronized</text>
      </box>
    </grid-item>
  </grid>
  <row align="center" gap={2}>
    <icon name="check-circle" color="success"/>
    <text size="sm">Database is up to date with CSV.</text>
  </row>
  <button block color="primary" onClick={() => GenUI.issueNewTurn("Show me how to implement the manual CSV database synchronization endpoint and admin UI.")}>Implement manual sync</button>
</box>

*Illustrative dashboard, not connected to your database.*

---

## My final recommendation

Use this architecture:

- **CSV:** Source of truth.
- **SQLite:** Persistent searchable database.
- **SHA-256:** Detect actual CSV changes.
- **SQLAlchemy:** Database operations and transactions.
- **Pydantic:** CSV validation.
- **FastAPI:** Sync management endpoints.
- **Startup + periodic checks:** Automatic synchronization.

One important design decision: don't make the search engine read the CSV directly after introducing SQLite. All searches should query SQLite, and CSV synchronization should be responsible for keeping SQLite updated.

This gives you a clean separation between data ingestion, storage, synchronization and search.

---

**User:**

give a system context prompt of our conversation till this point

---

**Assistant:**

Below is a system context prompt you can use in a new ChatGPT conversation, Claude, Cursor, or another AI coding assistant. It captures the project requirements, architecture decisions, search behavior, UI expectations and CSV synchronization feature discussed so far.

<WritingBlock id="63821" variant="document"># System Context: Intelligent Company Search Platform

## 1. Project Overview

Build a web-based company search application over a dataset of approximately 600 fictional Indian companies.

The primary objective is to help users find the correct company even when:
- They don't remember the exact registered company name.
- They search using a previous company name.
- They make spelling mistakes.
- They enter only a portion of the company registration number.
- They want to narrow down results using multiple filters.

The application should prioritize search accuracy, usability, explainability, and maintainability. Avoid unnecessary complexity and overengineering.

## 2. Dataset Structure

The source dataset is a CSV file containing the following columns:

| Column | Description |
|---|---|
| company_number | Unique company registration number |
| name | Current registered company name |
| old_name | Previous company name |
| state | Indian state or Union Territory |
| incorporated | Hashed incorporation date |
| status | Company status |
| paid_up_capital_inr | Paid-up capital stored as an integer in INR |

### Dataset constraints

**Company number:**
- Format: `U63241UP2023PTC100000`
- Follows the pattern: `^U\d{5}[A-Z]{2}\d{4}PTC\d{6}$`
- Users must be able to search using either the complete number or any substring.
- Search must be case-insensitive.
- Examples: `UP2023`, `up2023`, `PTC100`, `2023`.

**State:**
- Can contain any of India's 28 states or 8 Union Territories.

**Status:**
Only the following four values are valid:
- Active
- Under Liquidation
- Amalgamated
- Strike Off

**Incorporated:**
- Currently contains hashed dates.
- Investigate whether the hashes are reversible.
- If they are cryptographic one-way hashes, original dates cannot generally be recovered.
- Do not implement date filtering until usable dates are available.
- Preserve the original data.

**Paid-up capital:**
- Stored as integer INR values.
- Maximum value: ₹10 crore (100,000,000).
- Display values in readable formats such as ₹50 L, ₹1 Cr and ₹5 Cr.

## 3. Technology Stack

### Frontend
- React
- Vite
- Tailwind CSS
- Axios for API requests
- Lucide React for icons

### Backend
- Python
- FastAPI
- Pandas for CSV processing
- RapidFuzz for fuzzy string matching
- Pydantic for validation
- SQLAlchemy for database operations

### Database
- SQLite

### Testing
- Pytest
- HTTPX

Do not introduce Elasticsearch, vector databases, embeddings or LLM-based search. This is fundamentally a structured string-matching problem, and the dataset contains only around 600 records.

## 4. Search Interface Requirements

Create a structured company discovery page with six independent search/filter fields.

### A. Company Name

A single text input should search both:
- `name`
- `old_name`

Requirements:
- Exact matching.
- Substring matching.
- Fuzzy matching for spelling mistakes.
- Handle punctuation and spacing differences.
- Normalize common legal suffixes such as Pvt Ltd and Private Limited.
- Preserve original names for display.
- Display why a company matched.

Use RapidFuzz.

Recommended matching algorithms:
- WRatio
- token_sort_ratio
- token_set_ratio

Prioritize exact matches over fuzzy matches.

### B. Company Number

A separate text input.

Requirements:
- Accept complete registration numbers.
- Accept partial registration numbers.
- Case-insensitive substring search.
- Do not enforce the complete company-number regex on partial search inputs.
- Give the full company number as the placeholder example.

Examples:
- `U63241UP2023PTC100000`
- `UP2023`
- `up2023`
- `PTC100`
- `2023`

### C. Incorporated Date

Use a calendar dropdown/date picker.

Behavior:
- User selects a starting date.
- Return companies incorporated on or after that date.
- Default sorting: newest incorporated companies first.
- Allow ascending/descending chronological sorting.

Dependency: Original incorporation dates must be recoverable from the hashed values before enabling this feature.

### D. State / Union Territory

Use a searchable autocomplete dropdown.

Expected behavior:
- User starts typing a state name.
- Matching state/UT suggestions appear dynamically.
- User selects a state.
- Selected state can be cleared.

Use all 28 Indian states and 8 Union Territories.

Single-select is the initial recommendation.

### E. Company Status

Use a dropdown with multi-select checkboxes.

Options:
- Active
- Under Liquidation
- Amalgamated
- Strike Off

Multiple selected statuses should use OR logic.

For example, selecting Active and Amalgamated returns companies matching either status.

### F. Paid-up Capital

Use a dual-thumb range slider.

Requirements:
- Minimum: ₹0
- Maximum: ₹10 crore
- Both minimum and maximum should be adjustable.
- Default selection should be the entire range.
- Convert slider values into integer INR before sending them to the backend.
- Filtering should be inclusive.

Conversion reference:

| Display | Integer INR |
|---|---:|
| ₹0 | 0 |
| ₹1 L | 100000 |
| ₹50 L | 5000000 |
| ₹1 Cr | 10000000 |
| ₹5 Cr | 50000000 |
| ₹10 Cr | 100000000 |

## 5. Filter Combination Logic

Different filter fields should use AND logic.

Multiple selected statuses should use OR logic.

If both company name and company number are provided, both conditions must match.

Example:

- Company name: Reliance
- Company number: UP2023
- Incorporated from: 01-01-2023
- State: Maharashtra
- Status: Active OR Amalgamated
- Capital: ₹1 Cr to ₹5 Cr

A company must satisfy every selected filter condition.

Filters should be optional. Unselected filters must not restrict results.

## 6. Search Ranking

Prioritize matching in this order:

1. Exact company number.
2. Exact current company name.
3. Exact previous company name.
4. Partial company number.
5. Fuzzy current company name.
6. Fuzzy previous company name.

Use field-specific ranking rather than treating every match equally.

Suggested initial scores:

| Match type | Score |
|---|---:|
| Exact company number | 100 |
| Exact current name | 98 |
| Exact previous name | 95 |
| Partial company number | 90 |
| Fuzzy current name | Variable |
| Fuzzy previous name | Variable |

These scores are initial design choices and must be tuned using test queries.

Avoid noisy fuzzy matches for very short search queries.

The interface should display match explanations:
- Exact company number match
- Current name match
- Previous name match
- Fuzzy name match
- Partial company number match

## 7. Company Search Results

Each result should display enough information to distinguish similarly named companies.

Display:
- Current company name
- Company registration number
- Previous company name
- State
- Company status
- Incorporation date, if recoverable
- Paid-up capital
- Match type or explanation

Format paid-up capital into readable Indian currency units.

Use clean company cards.

Also provide:
- Pagination.
- Total result count.
- Sorting options.
- Active filter chips.
- Individual filter removal.
- Reset filters button.

## 8. Empty States and Error Handling

When no companies match, do not simply display "No results found."

Show helpful suggestions:
- Check spelling.
- Try fewer keywords.
- Search using the previous company name.
- Try the company registration number.
- Remove restrictive filters.
- Clear all filters.

Optionally provide fuzzy spelling suggestions such as:

"Did you mean Reliance Digital?"

Include proper loading, error and empty states.

## 9. CSV-to-Database Synchronization

This is an important additional requirement.

The CSV file is the single source of truth.

SQLite is the persistent searchable database.

Whenever the CSV is updated, the database must automatically synchronize with it.

### Synchronization behavior

If a new company is added:
- Insert the new record.

If an existing company's details change:
- Update the existing database record.

If a company is removed from the CSV:
- Remove the corresponding database record.

Use `company_number` as the unique primary key.

### Change detection

Use SHA-256 content hashing to detect actual CSV content changes.

Store the last successfully synchronized hash in a database metadata table.

Do not rely exclusively on file modification timestamps.

### Validation

Before synchronization, validate:
- Required columns.
- Missing company numbers.
- Duplicate company numbers.
- Valid company-number formats.
- Valid state values.
- Valid status values.
- Numeric paid-up capital.
- Paid-up capital within the permitted range.
- Date values, if recoverable.

If validation fails, do not modify the existing database.

### Transaction safety

Use database transactions.

The synchronization process should:
1. Read the CSV.
2. Validate the complete dataset.
3. Calculate its content hash.
4. Compare it with the last synchronized hash.
5. Identify inserted, updated and deleted records.
6. Apply changes transactionally.
7. Update the stored hash only after successful completion.

For deletion handling, treat the CSV as a complete snapshot of the dataset. Never delete records based on an incomplete or invalid CSV.

### Synchronization triggers

Implement three mechanisms:

1. Startup synchronization: Check the CSV when the backend starts.
2. Periodic synchronization: Check for changes every 30–60 seconds.
3. Manual synchronization: Allow an authorized administrator to trigger synchronization.

A periodic SHA-256 check is sufficient initially. A dedicated filesystem watcher is optional.

### Synchronization API

Implement:

- `GET /api/sync/status`
- `POST /api/sync/trigger`
- `GET /api/sync/history`

Track:
- Last synchronization timestamp.
- Current synchronization status.
- Total records.
- Number of inserted records.
- Number of updated records.
- Number of deleted records.
- Validation errors.
- Last successful CSV hash.

Provide an admin-only dataset management section in the frontend showing synchronization status and a manual sync action.

## 10. Backend API

Primary search endpoint:

`GET /api/companies/search`

Suggested query parameters:

- `name`
- `company_number`
- `incorporated_from`
- `state`
- `status`
- `min_capital`
- `max_capital`
- `sort_by`
- `order`
- `page`
- `limit`

Example:

`/api/companies/search?name=Reliance&company_number=UP2023&state=Maharashtra&status=Active&min_capital=10000000&max_capital=50000000`

Return structured JSON with:
- Total results.
- Current page.
- Total pages.
- Company records.
- Match scores.
- Match explanations.
- Suggestions, if applicable.

All company searches should query SQLite, not read the CSV on every request.

## 11. Recommended Project Structure

```text
company-search/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   │
│   │   ├── api/
│   │   │   └── routes/
│   │   │       ├── company_routes.py
│   │   │       └── sync_routes.py
│   │   │
│   │   ├── core/
│   │   │   └── config.py
│   │   │
│   │   ├── models/
│   │   │   └── company.py
│   │   │
│   │   ├── schemas/
│   │   │   └── company_schema.py
│   │   │
│   │   ├── services/
│   │   │   ├── data_loader.py
│   │   │   ├── normalization.py
│   │   │   ├── fuzzy_search.py
│   │   │   ├── company_number_search.py
│   │   │   ├── filter_service.py
│   │   │   ├── ranking.py
│   │   │   │
│   │   │   └── sync/
│   │   │       ├── csv_detector.py
│   │   │       ├── csv_validator.py
│   │   │       ├── database_sync.py
│   │   │       └── sync_manager.py
│   │   │
│   │   ├── database/
│   │   │   ├── connection.py
│   │   │   └── migrations.py
│   │   │
│   │   └── utils/
│   │       ├── constants.py
│   │       └── date_utils.py
│   │
│   ├── data/
│   │   └── companies.csv
│   │
│   ├── storage/
│   │   └── companies.db
│   │
│   ├── tests/
│   │   ├── test_normalization.py
│   │   ├── test_fuzzy_search.py
│   │   ├── test_company_number.py
│   │   ├── test_filters.py
│   │   ├── test_csv_sync.py
│   │   ├── test_csv_validation.py
│   │   └── test_api.py
│   │
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── search/
│   │   │   ├── filters/
│   │   │   ├── company/
│   │   │   └── common/
│   │   │
│   │   ├── pages/
│   │   │   └── CompanySearchPage.jsx
│   │   │
│   │   ├── services/
│   │   │   └── companyApi.js
│   │   │
│   │   ├── hooks/
│   │   │   └── useCompanySearch.js
│   │   │
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   │
│   │   ├── constants/
│   │   │   └── states.js
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.js
│
├── README.md
├── .gitignore
└── docker-compose.yml
```

## 12. Development Priorities

Build the application in this order:

1. Inspect and validate the actual CSV dataset.
2. Investigate the hashed incorporation dates.
3. Implement SQLite database initialization.
4. Implement CSV validation and synchronization.
5. Implement company-name normalization.
6. Implement exact, partial and fuzzy company search.
7. Implement weighted ranking.
8. Implement all filters.
9. Implement FastAPI endpoints.
10. Build the React search interface.
11. Connect frontend and backend.
12. Implement admin synchronization interface.
13. Write tests for search accuracy, filter combinations and synchronization.
14. Test edge cases and deploy.

## 13. General Development Instructions

When implementing this project:

- Prefer clean, modular and maintainable code.
- Avoid unnecessary abstractions.
- Keep search, filtering, ranking and synchronization logic separate.
- Use type hints in Python.
- Use reusable React components.
- Validate all incoming API parameters.
- Handle missing and malformed CSV values safely.
- Never silently discard invalid records during synchronization.
- Never replace a valid database with an invalid CSV.
- Keep the CSV as the source of truth.
- Do not fabricate incorporation dates.
- Ensure search remains fast and responsive.
- Provide complete code when implementing a module, including imports and integration instructions.
- Explain where every new file belongs.
- Do not implement all features in one giant file.

## Final Product Goal

Deliver a clean, responsive, reliable Indian company discovery platform that can identify companies through current names, previous names, spelling variations and partial registration numbers, while supporting structured filters for incorporation date, state, company status and paid-up capital.

The platform must also maintain its SQLite database automatically whenever the underlying CSV dataset changes.</WritingBlock>

**How to use this:** Paste this as the system/project context in your coding assistant. Then give it individual implementation tasks, starting with CSV inspection and database synchronization, rather than asking it to generate the entire application at once.

---

*This file was created with GPTAha Free. [Upgrade to remove this notice →](https://www.gptaha.com/pricing?utm_source=export_watermark)*
