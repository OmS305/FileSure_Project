import pytest

from app.data import load, normalize
from app.search import search

HEADER = "company_number,name,old_name,state,incorporated,status,paid_up_capital_inr\n"
ROW = "U63241UP2023PTC100000,Reliance Digital Pvt. Ltd.,Sharma Traders,Uttar Pradesh,2023-07-22,Active,5000000\n"


def make(tmp_path, body):
    path = tmp_path / "c.csv"
    path.write_text(HEADER + body)
    return load(path)


def test_normalize():
    assert normalize("Reliance Digital Private Limited") == "reliance digital"


def test_load_public_limited_company_number(tmp_path):
    companies = make(tmp_path, ROW.replace("PTC", "PLC"))
    assert companies[0]["company_number"] == "U63241UP2023PLC100000"
    assert companies[0]["incorporated"] == "2023-07-22"


@pytest.mark.parametrize("query", ["reliance digital", "reliancedigital", "relaince", "sharma"])
def test_name_search(tmp_path, query):
    assert search(make(tmp_path, ROW), name=query)["total"] == 1


def test_partial_number(tmp_path):
    assert search(make(tmp_path, ROW), number="up2023")["total"] == 1


def test_incorporation_date_range_is_inclusive(tmp_path):
    companies = make(tmp_path, ROW)
    assert search(companies, incorporated_from="2023-07-22",
                  incorporated_to="2023-07-22")["total"] == 1
    assert search(companies, incorporated_from="2023-07-23")["total"] == 0
    assert search(companies, incorporated_to="2023-07-21")["total"] == 0


def test_incorporation_date_sort_orders_both_directions(tmp_path):
    oldest = ROW.replace("U63241UP2023PTC100000", "U63241UP2010PTC100000")
    oldest = oldest.replace("2023-07-22", "2010-01-01")
    newest = ROW
    companies = make(tmp_path, oldest + newest)

    ascending = search(companies, sort_by="incorporated", order="asc")
    descending = search(companies, sort_by="incorporated", order="desc")
    assert [c["incorporated"] for c in ascending["results"]] == ["2010-01-01", "2023-07-22"]
    assert [c["incorporated"] for c in descending["results"]] == ["2023-07-22", "2010-01-01"]


@pytest.mark.parametrize("body", ["", ROW + ROW])
def test_invalid_csv(tmp_path, body):
    with pytest.raises(ValueError):
        make(tmp_path, body)


def test_invalid_incorporation_date(tmp_path):
    with pytest.raises(ValueError, match="bad incorporation date"):
        make(tmp_path, ROW.replace("2023-07-22", "not-a-date"))
