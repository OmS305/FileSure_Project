## Copilot Session Summary

### 1. Incorporation Date Filter & Display
* **Backend Data & Validation (`backend/app/data.py`):** Added `date.fromisoformat()` validation for the `incorporated` column in `companies.csv` and included it in the returned company objects.
* **Backend Filtering (`backend/app/search.py` & `backend/app/main.py`):** Added inclusive `incorporated_from` and `incorporated_to` query parameters with 422 validation if `from > to`.
* **Frontend UI:**
  * `App.jsx`: Added `incorporated_from` and `incorporated_to` to the default filter state.
  * `Sidebar.jsx`: Added **From** and **To** `<input type="date">` controls with cross-bounded `min`/`max` attributes.
  * `FilterChips.jsx`: Added removable filter chips for active incorporation date bounds.
  * `CompanyCard.jsx`: Added **Date incorporated** to the expanded company details view.
* **Tests:** Updated `backend/tests/test_search.py` (11 passed) and verified the Vite production build.

### 2. Newest-to-Oldest Sorting
* **Backend (`backend/app/main.py` & `backend/app/search.py`):** Extended `sort_by` to accept `"incorporated"` and sort by date in both ascending and descending order.
* **Frontend (`frontend/src/components/SortSelect.jsx`):** Added **Date incorporated, newest to oldest** and **Date incorporated, oldest to newest** to the sort dropdown.
* **Tests:** Added sorting test coverage in `backend/tests/test_search.py` (12 passed) and rebuilt the frontend.