# ซอร์ส UnfollowX PRO

ใช้ Python 3.10 ขึ้นไปบน Windows พร้อม WebView2 คำสั่งด้านล่างรันจากโฟลเดอร์หลักของโครงการ ทดสอบบิลด์นี้ด้วย Python 3.14 บน Windows 11

## โครงสร้าง

| ตำแหน่งใน `source_code/python_engine/` | หน้าที่ |
| --- | --- |
| `gui_app.py` | เปิดหน้าต่าง เชื่อม JavaScript กับ Python และจัดคิวงานเบราว์เซอร์ |
| `ui/index.html`, `ui/styles.css` | หน้าจอและการจัดวางตามขนาดหน้าต่าง |
| `ui/app.js`, `ui/i18n.js`, `ui/icons.js` | การโต้ตอบ ข้อความไทยและอังกฤษ และไอคอน |
| `ui/art/` | ภาพวาฬ ฉากทะเล และโลโก้ SVG |
| `reports.py` | เปรียบเทียบไฟล์ ZIP/JSON และสร้างรายงาน |
| `storage_manager.py` | SQLite เก็บบัญชีที่ป้องกัน คิว ประวัติ โควตา และผลสแกน |
| `scan.js`, `safety_engine.py`, `notifier.py` | งานสแกน ข้อจำกัด การแจ้งเตือน |
| `app.ico`, `version.py`, `version_info.txt`, `build_gui_exe.spec` | ไอคอน เวอร์ชัน และการบิลด์ Windows |
| `tests/` | เทสต์ Python และหน้าจอด้วยข้อมูลจำลอง |

## Run from source

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r source_code\python_engine\requirements.txt pytest pyinstaller
.\.venv\Scripts\python.exe source_code\python_engine\gui_app.py
```

## Test

The UI tests use a local headless Chromium shell in the engine's `ms-playwright` folder when present. Otherwise install the test browser once.

```powershell
.\.venv\Scripts\python.exe -m playwright install chromium --only-shell
.\.venv\Scripts\python.exe -m pytest -q source_code\python_engine\tests
```

Each browser test uses an isolated context and a synthetic bridge. The Python tests use temporary SQLite databases.

## Local Windows build

```powershell
.\.venv\Scripts\python.exe -m PyInstaller --noconfirm source_code\python_engine\build_gui_exe.spec
```

The output is `dist/UnfollowX.exe`. The default package uses an installed Chrome or Edge. For a portable build, install matching full Chromium under `source_code/python_engine/ms-playwright` and set `$env:UNFOLLOWX_BUNDLE_CHROMIUM = "1"` before building.

For versioned builds, `python scripts/set_version.py 1.1.0 --build` synchronizes metadata and copies the EXE to the project root. The UI reads its version from Python.
