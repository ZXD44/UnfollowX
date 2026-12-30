# -*- coding: utf-8 -*-
"""
UnfollowX - Instant Instagram Data Export Diff Tool
Instantly extracts and compares followers vs following from Instagram JSON data export.
"""

import os
import sys
import zipfile
from datetime import datetime

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPT_DIR) if os.path.basename(SCRIPT_DIR) == "scripts" else SCRIPT_DIR
APPDATA_DIR = os.path.join(os.environ.get("LOCALAPPDATA", os.path.expanduser("~")), "ZXD44-IG-Cleaner")
DB_PATH = os.path.join(APPDATA_DIR, "unfollowx.db")
DESKTOP_DIR = os.path.join(os.path.expanduser("~"), "Desktop")
OUTPUT_TXT_DESKTOP = os.path.join(DESKTOP_DIR, "NON_FOLLOWERS_FOUND.txt")
OUTPUT_TXT_WORKSPACE = os.path.join(ROOT_DIR, "NON_FOLLOWERS_FOUND.txt")


sys.path.insert(0, os.path.join(ROOT_DIR, "source_code", "python_engine"))
from reports import read_export
from storage_manager import StorageManager


def save_results(non_followers):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    report = f"""============================================================
  UnfollowX - Non-Followers Report (Instant Diff)
  Generated: {timestamp}
  Total Non-Followers to Unfollow: {len(non_followers)}
============================================================

รายชื่อบัญชีที่คุณกำลังติดตาม แต่เขาไม่ได้ติดตามคุณกลับ:
"""
    for i, uname in enumerate(non_followers, 1):
        report += f"{i}. @{uname}\n   https://www.instagram.com/{uname}/\n\n"

    report += """------------------------------------------------------------
วิธีดำเนินการ:
1. เปิดโปรแกรม UnfollowX
2. เปิดรายการคิวหรือเพิ่มรายชื่อเอง แล้วกดดูโปรไฟล์เพื่อตรวจสอบแต่ละบัญชี
============================================================
"""
    for path in (OUTPUT_TXT_WORKSPACE, OUTPUT_TXT_DESKTOP):
        if not os.path.isdir(os.path.dirname(path)):
            continue
        with open(path, "w", encoding="utf-8") as f:
            f.write(report)
        print(f"Saved report to {path}")

    try:
        os.makedirs(APPDATA_DIR, exist_ok=True)
        count = StorageManager(DB_PATH).enqueue_targets(
            {"id": name, "username": name} for name in non_followers
        )
        print(f"Added {count} names to the review queue.")
    except Exception as e:
        print(f"Warning: Failed to sync with SQLite: {e}")

    for i, u in enumerate(non_followers, 1):
        print(f"  {i}. @{u} (https://www.instagram.com/{u}/)")


if __name__ == "__main__":
    paths = sys.argv[1:]
    if not paths:
        sys.exit("Usage: python instant_diff.py <export.zip | folder | followers_1.json following.json ...>")
    if len(paths) == 1 and os.path.isdir(paths[0]):
        paths = [os.path.join(root, file) for root, _, files in os.walk(paths[0])
                 for file in files if file.lower().endswith(".json")]
    try:
        report = read_export(paths)
    except (ValueError, OSError, zipfile.BadZipFile, RuntimeError) as exc:
        sys.exit(f"Cannot read Instagram export: {exc}")
    save_results([u["username"] for u in report["non_followers"]])
