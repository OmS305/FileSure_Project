import pytest

from app.data import load, normalize
from app.search import search

HEADER = "company_number,name,old_name,state,incorporated,status,paid_up_capital_inr\n"
ROW = "U63241UP2023PTC100000,Reliance Digital Pvt. Ltd.,Sharma Traders,Uttar Pradesh,x,Active,5000000\n"


def make(tmp_path, body):
    path = tmp_path / "c.csv"
    path.write_text(HEADER + body)
    return load(path)


def test_normalize():
    assert normalize("Reliance Digital Private Limited") == "reliance digital"


def test_load_public_limited_company_number(tmp_path):
    companies = make(tmp_path, ROW.replace("PTC", "PLC"))
    assert companies[0]["company_number"] == "U63241UP2023PLC100000"


@pytest.mark.parametrize("query", ["reliance digital", "reliancedigital", "relaince", "sharma"])
def test_name_search(tmp_path, query):
    assert search(make(tmp_path, ROW), name=query)["total"] == 1


def test_partial_number(tmp_path):
    assert search(make(tmp_path, ROW), number="up2023")["total"] == 1


@pytest.mark.parametrize("body", ["", ROW + ROW])
def test_invalid_csv(tmp_path, body):
    with pytest.raises(ValueError):
        make(tmp_path, body)
