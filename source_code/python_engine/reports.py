"""Local Instagram export comparison and UTF-8 reports. No browser or database access."""

import csv
from datetime import datetime
import json
from pathlib import Path
import re
import zipfile

USERNAME = re.compile(r"(?!.*\.\.)(?!\.)[a-zA-Z0-9._]{1,30}(?<!\.)")
MAX_BYTES = 64 * 1024 * 1024


def parse_usernames(data, kind):
    if isinstance(data, dict):
        data = data.get("relationships_" + kind)
    if not isinstance(data, list):
        raise ValueError("Invalid Instagram relationship list")
    names = set()
    for item in data:
        if not isinstance(item, dict):
            raise ValueError("Invalid relationship")
        entries = item.get("string_list_data") or [{}]
        if not isinstance(entries, list):
            raise ValueError("Invalid relationship entries")
        for entry in entries:
            if not isinstance(entry, dict):
                raise ValueError("Invalid relationship entry")
            value = entry.get("value") or item.get("value") or item.get("title")
            if not isinstance(value, str) or not USERNAME.fullmatch(value.strip()):
                raise ValueError("Invalid Instagram username")
            names.add(value.strip().lower())
    return names


def read_export(paths):
    """Read only relationship JSON, including numbered parts. Never extract ZIPs."""
    paths = [Path(p) for p in paths]
    lists = {"followers": set(), "following": set()}
    parts = {"followers": set(), "following": set()}
    total = 0

    def read(name, size, opener):
        nonlocal total
        match = re.fullmatch(r"(followers|following)(?:_(\d+))?\.json", Path(name).name.lower())
        if not match:
            return
        kind, part = match.groups()
        index = int(part or 1)
        total += size
        if total > MAX_BYTES or index in parts[kind]:
            raise ValueError("Large or duplicate relationship file")
        parts[kind].add(index)
        with opener() as stream:
            lists[kind].update(parse_usernames(json.load(stream), kind))

    if len(paths) == 1 and paths[0].suffix.lower() == ".zip":
        with zipfile.ZipFile(paths[0]) as archive:
            for info in archive.infolist():
                read(info.filename, info.file_size, lambda: archive.open(info))
    else:
        for path in paths:
            read(path.name, path.stat().st_size, lambda: path.open("rb"))

    for indices in parts.values():
        if not indices or min(indices) != 1 or max(indices) != len(indices):
            raise ValueError("Missing relationship file")
    following, followers = lists["following"], lists["followers"]
    return {
        "following_count": len(following),
        "followers_count": len(followers),
        "mutual_count": len(following & followers),
        "non_followers": [{"username": name} for name in sorted(following - followers)],
    }


def write_report(directory, data, fmt, data_type):
    labels = {"non_followers": "Non_Followers", "history": "History",
              "lost": "Lost", "protected": "Protected", "manual": "Manual", "queue": "Queue"}
    if fmt not in ("json", "csv") or data_type not in labels:
        raise ValueError("Invalid report format")
    filename = f"UnfollowX_{labels[data_type]}_{datetime.now():%Y%m%d_%H%M%S_%f}.{fmt}"
    path = Path(directory) / filename
    if fmt == "json":
        with path.open("x", encoding="utf-8") as file:
            json.dump(data, file, ensure_ascii=False, indent=2)
        return str(path)

    def cell(value):
        value = str(value or "")
        return "'" + value if value.lstrip().startswith(("=", "@", "+", "-")) else value

    history = data_type == "history"
    columns = ["Timestamp", "Status"] if history else ["Full Name", "Verified", "Private"]
    with path.open("x", encoding="utf-8-sig", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(["User ID", "Username", *columns, "Profile URL"])
        for user in data:
            name = user.get("username", "")
            if history:
                values = [user.get("timestamp"), user.get("status")]
            else:
                values = [user.get("full_name"), "Yes" if user.get("is_verified") else "No",
                          "Yes" if user.get("is_private") else "No"]
            writer.writerow([cell(user.get("id")), cell(name), *map(cell, values),
                             f"https://www.instagram.com/{name}/"])
    return str(path)
