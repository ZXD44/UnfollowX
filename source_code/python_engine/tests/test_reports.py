import csv
import json
import zipfile

import pytest

from reports import read_export, write_report


def test_multiple_export_parts_and_title_fallback(tmp_path):
    files = {
        "following.json": {"relationships_following": [
            {"title": "Ocean", "string_list_data": [{"href": "unused"}]},
            {"title": "Whale"}, {"title": "Seal"}, {"title": "seal"},
        ]},
        "followers_1.json": [{"string_list_data": [{"value": "ocean"}]}],
        "followers_2.json": [{"value": "whale"}],
        "recently_unfollowed_accounts.json": ["ignored"],
    }
    archive = tmp_path / "export.ZIP"
    with zipfile.ZipFile(archive, "w") as z:
        for name, content in files.items():
            raw = json.dumps(content)
            (tmp_path / name).write_text(raw, encoding="utf8")
            z.writestr("connections/followers_and_following/" + name, raw)
    expected = {"following_count": 3, "followers_count": 2, "mutual_count": 2,
                "non_followers": [{"username": "seal"}]}
    assert read_export([archive]) == expected
    assert read_export(tmp_path.glob("*.json")) == expected


@pytest.mark.parametrize("followers,content", [("followers_2.json", "[]"), ("followers.json", "{}"),
                                              ("followers.json", '[{"title":"../bad"}]')])
def test_reject_invalid_export(tmp_path, followers, content):
    with zipfile.ZipFile(tmp_path / "file.zip", "w") as z:
        z.writestr("following.json", "[]")
        z.writestr(followers, content)
    with pytest.raises(ValueError):
        read_export([tmp_path / "file.zip"])


def test_reports_keep_thai_and_escape_formula(tmp_path):
    rows = [{"username": "blue", "full_name": "=1+1"}, {"username": "whale", "full_name": "วาฬสีน้ำเงิน"}]
    path = write_report(tmp_path, rows, "csv", "non_followers")
    with open(path, encoding="utf-8-sig", newline="") as f:
        _, first, second = csv.reader(f)
    assert first[2] == "'=1+1"
    assert second[2] == rows[1]["full_name"]
    with open(write_report(tmp_path, rows, "json", "manual"), encoding="utf8") as f:
        assert json.load(f) == rows
    with pytest.raises(ValueError):
        write_report(tmp_path, rows, "csv", "../unknown")
