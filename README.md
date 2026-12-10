<p align="center">
  <h1 align="center">🚀 UnfollowX PRO</h1>
  <p align="center">
    <strong>เครื่องมือตรวจสอบและเลิกติดตามผู้ที่ไม่ติดตามกลับบน Instagram อัตโนมัติ (ปลอดภัย 100%)</strong><br>
    <em>Modern, Safety-First Instagram Non-Follower Cleaner & Relationship Auditor</em>
  </p>
  <p align="center">
    <a href="#-ภาษาไทย-ฉบับสมบูรณ์">🇹🇭 <strong>อ่านภาษาไทย (หลัก)</strong></a> &nbsp;&nbsp;|&nbsp;&nbsp;
    <a href="#-english-complete-guide">🇬🇧 <strong>Read in English</strong></a>
  </p>
</p>

<p align="center">
  <a href="https://github.com/ZXD44/UnfollowX/releases"><img src="https://img.shields.io/github/v/release/ZXD44/UnfollowX?color=6366f1&style=for-the-badge&logo=github" alt="GitHub Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-10b981.svg?style=for-the-badge" alt="License"></a>
  <a href="https://python.org"><img src="https://img.shields.io/badge/Python-3.10%2B-3b82f6.svg?style=for-the-badge&logo=python" alt="Python"></a>
  <a href="https://playwright.dev"><img src="https://img.shields.io/badge/Engine-Playwright-f43f5e.svg?style=for-the-badge&logo=playwright" alt="Playwright"></a>
  <a href="https://github.com/ZXD44/UnfollowX/stargazers"><img src="https://img.shields.io/github/stars/ZXD44/UnfollowX?style=for-the-badge&color=f59e0b" alt="Stars"></a>
</p>

---

# 🇹🇭 ภาษาไทย (ฉบับสมบูรณ์)

> เครื่องมือ Desktop Automation อัจฉริยะสำหรับตรวจสอบบัญชีที่ไม่ได้ติดตามคุณกลับบน Instagram ทำงานผ่านเบราว์เซอร์จริง ปลอดภัยสูงสุด 100% ไร้ปัญหาหน้าต่างค้าง (Not Responding)

## 📖 สารบัญ
* [จุดเด่นและฟีเจอร์ระดับ Pro](#-จุดเด่นและฟีเจอร์ระดับ-pro)
* [แผนผังสถาปัตยกรรมระบบ (Architecture)](#-แผนผังสถาปัตยกรรมระบบ-architecture)
* [วิธีติดตั้งและเริ่มใช้งาน (Quick Start)](#-วิธีติดตั้งและเริ่มใช้งาน-quick-start)
* [ระบบจัดการเวอร์ชัน (Version Manager CLI)](#-ระบบจัดการเวอร์ชัน-version-manager-cli)
* [ตารางเปรียบเทียบโหมดความเร็ว (Speed Modes)](#-ตารางเปรียบเทียบโหมดความเร็ว-speed-modes)
* [โครงสร้างแฟ้มไฟล์โปรเจกต์ (Project Tree)](#-โครงสร้างแฟ้มไฟล์โปรเจกต์-project-tree)
* [ข้อควรระวังและความปลอดภัย (Safety Rules)](#-ข้อควรระวังและความปลอดภัย-safety-rules)

---

## ✨ จุดเด่นและฟีเจอร์ระดับ Pro

| หมวดหมู่ | ฟีเจอร์เด่น | คำอธิบายเชิงเทคนิค |
| :--- | :--- | :--- |
| 🌐 **Bilingual System** | ระบบ 2 ภาษาในตัว | สลับภาษา **ไทย (หลัก) / อังกฤษ** ได้ทันทีผ่านปุ่มบน Header พร้อมจำค่าถาวร |
| 🎨 **Impeccable UI** | กระจกดำ Obsidian Dark | Mini Dashboard ขนาดกะทัดรัด สไตล์ [impeccable.style](https://impeccable.style/) ไร้กระตุก 60FPS |
| 📝 **Manual Target Mode** | จัดการรายชื่อด้วยตนเอง | เพิ่ม Username เองได้โดยตรง, คลิก **"🌐 ดูโปรไฟล์"** เพื่อเปิดหน้าต่าง Chrome ไปยกเลิกเอง 1-Click ทันที แม้ติด Cooldown สแกน |
| 🛰️ **Cooldown Watcher** | ระบบเฝ้าตรวจจับ Cooldown | รันสคริปต์ `watch_cooldown.py` ในเบื้องหลัง ตรวจจับเมื่อ Instagram ปลดล็อก Cooldown จะสแกนและสรุปรายชื่อบน Desktop พร้อมแจ้งเตือนทันที |
| 💾 **SQLite Queue & State** | ฐานข้อมูล Persistent Queue | คิวงานแบบ Local SQLite (`storage_manager.py`) จัดเก็บ Snapshot คำนวณ Diff และสถิติความปลอดภัยแม่นยำ |
| 🔔 **Desktop Toast** | แจ้งเตือนผ่าน Windows Notification | ยิงการแจ้งเตือน Balloon / Toast บนเดสก์ท็อปโดยตรงเมื่อสแกนหรือทำงานเสร็จ (`notifier.py`) |
| 🛡️ **Human Emulation** | พรางตัวเสมือนมนุษย์ 100% | ดีเลย์ 35–65s สุ่มแบบ Gaussian, เลื่อนดูฟีดอัตโนมัติ (Feed Browsing Simulation), พักสายตา 1.5–2.5 นาที ป้องกัน Meta เข้าใจผิดว่าเป็นแฮกเกอร์ |
| 🚨 **Circuit Breaker** | ระบบตัดไฟฉุกเฉิน | มอนิเตอร์ URL และ Response (400, 401, 403, 429, Checkpoint, Action Block) หยุดคำขอทั้งหมดทันที 100% ป้องกันบัญชีโดนล็อก |
| 🔒 **Rolling 24h Cap** | ล็อกโควตาความปลอดภัย | จำกัดไม่เกิน 15 บัญชีต่อรอบ และล็อกอัตโนมัติเมื่อครบ 50 บัญชีใน 24 ชั่วโมง เพื่อความปลอดภัยของรหัสผ่าน |
| 📋 **Audit Logging** | บันทึกประวัติและ Log ละเอียด | เก็บบันทึกการทำงานทุกวินาทีลงไฟล์ `%LOCALAPPDATA%\ZXD44-IG-Cleaner\unfollowx_audit.log` พร้อมปุ่มเปิดดูจาก UI |
| ⚡ **Live Telemetry** | เปอร์เซ็นต์สแกนสด `0-100%` | ส่งต่อความคืบหน้าตรงจาก Browser Context สู่หน้าจอ ไม่ต้องกะเวลาเอง |
| 🛡️ **Anti-Freeze Tech** | ป้องกัน Not Responding 100% | แก้ปัญหา WinForms `.NET` Deadlock ด้วย Async State Polling และ Win32 API Isolation |
| 📌 **Always-on-Top** | ปักหมุดหน้าต่างบนสุด | สลับทำงานอื่นพร้อมเฝ้าดูความคืบหน้าได้ตลอดเวลา ไม่ต้องสลับหน้าต่างไปมา |
| 🔊 **Audio Synthesizer** | เสียงสังเคราะห์แจ้งเตือน | ใช้ Web Audio API สร้างคลื่นเสียง Sine Wave ระดับ Hi-Fi โดยไม่ต้องพึ่งพาไฟล์เสียงภายนอก |
| 🛡️ **Smart Whitelist** | ระบบป้องกันเพื่อน/คนสำคัญ | กดไอคอนโล่ `🛡️` เพื่อล็อกบัญชีไม่ให้ระบบเผลอเลิกติดตามโดยเด็ดขาด |
| 📜 **Audit History** | บันทึกประวัติการทำงานย้อนหลัง | มี Log ในตัว ตรวจสอบบัญชีที่เคยเลิกติดตาม และส่งออกเป็น CSV ได้ทุกเวลา |

---

## 🏛️ แผนผังสถาปัตยกรรมระบบ (Architecture)

```mermaid
graph LR
    UI["🖥️ Obsidian UI<br/>(gui_template.html)"]
    Bridge["⚡ PyWebView API Bridge<br/>(gui_app.py)"]
    Engine["🤖 Playwright Engine<br/>(Stealth Chromium Context)"]
    Safe["🛡️ Human Emulation & Watchdog<br/>(Telemetry + Circuit Breaker)"]
    IG["📸 Instagram Official Web API<br/>(POST /friendships/destroy/ + verify show)"]
    Log["📋 Persistent Audit Logs<br/>(unfollowx_audit.log)"]

    UI <-->|"JSON-RPC / State Pull"| Bridge
    Bridge <-->|"Async Threading"| Engine
    Engine --> Safe
    Safe <-->|"Authenticated Web Requests"| IG
    Bridge --> Log
```

---

## 🚀 วิธีติดตั้งและเริ่มใช้งาน (Quick Start)

### วิธีที่ 1: ดาวน์โหลดโปรแกรมพร้อมใช้งาน (.exe) — แนะนำ
1. เข้าไปที่หน้า [**Releases**](https://github.com/ZXD44/UnfollowX/releases) บน GitHub
2. ดาวน์โหลดไฟล์ `UnfollowX.exe` เวอร์ชันล่าสุด
3. ดับเบิลคลิกเปิดใช้งานได้ทันที (ไม่ต้องติดตั้ง Python หรือโปรแกรมอื่นเพิ่มเติม)

### วิธีที่ 2: รันจาก Source Code (สำหรับนักพัฒนา)
```powershell
# 1. Clone repository นี้ลงเครื่อง
git clone https://github.com/ZXD44/UnfollowX.git
cd UnfollowX

# 2. ติดตั้งไลบรารีที่จำเป็น
pip install -r source_code/python_engine/requirements.txt

# 3. ติดตั้งเบราว์เซอร์ Playwright Chromium
playwright install chromium

# 4. เริ่มรันแอปพลิเคชัน
python source_code/python_engine/gui_app.py
```

---

## ⚡ ระบบจัดการเวอร์ชัน (Version Manager CLI)

โปรเจกต์นี้มาพร้อมเครื่องมือ Single Source of Truth `scripts/set_version.py` ที่ช่วยซิงค์เวอร์ชันทุกจุด (โค้ด, UI, Metadata, เอกสาร) พร้อมคอมไพล์ EXE ใหม่ในคำสั่งเดียว:

```powershell
# ตรวจสอบเวอร์ชันปัจจุบัน
python scripts/set_version.py

# อัปเดตเวอร์ชันใหม่ทุกไฟล์อัตโนมัติ
python scripts/set_version.py 1.0.2

# อัปเดตเวอร์ชันพร้อมคอมไพล์เป็น UnfollowX.exe ใหม่ทันที
python scripts/set_version.py 1.0.2 --build
```

---

## ⚙️ ตารางเปรียบเทียบโหมดความเร็ว (Speed Modes)

| โหมดความเร็ว (ค่าใน UI) | ระยะเวลาหน่วงต่อบัญชี | ความปลอดภัย | คำแนะนำในการใช้งาน |
| :---: | :---: | :---: | :--- |
| ⚡ **Turbo** (`turbo_fast`) | 3.5 - 7.5 วินาที | ⚠️ เสี่ยงสูงสุด | เป็นค่าเริ่มต้นใน UI — ใช้เฉพาะกรณีจำเป็นจริง ๆ ไม่มี micro-break และไม่จำลองการเลื่อนฟีด |
| 🚀 **Fast** (`fast`) | 8 - 16 วินาที | ⚠️ เสี่ยงสูง | รอบเร่งด่วน ข้าม micro-break และการจำลองฟีดเช่นเดียวกับ Turbo |
| ⚖️ **Balanced** (`stealth_balanced`) | 18 - 32 วินาที | สูง | พักสายตา 20–45 วินาทีทุก 4–6 คน + จำลองการเลื่อนฟีดสร้าง Telemetry |
| 🛡️ **Ultimate Safe** (`ultimate_safe`) | 30 - 50 วินาที | ปลอดภัยสูงสุด | แนะนำสำหรับการใช้งานปกติ ดีเลย์จะยืดอัตโนมัติเมื่อ Trust Score ลดลง ร่วมกับ micro-break และการจำลองฟีด |

> ℹ️ ดีเลย์ทุกโหมดสุ่มแบบ Gaussian และปรับตาม Trust Score (Trust ต่ำ = ช้าลงสูงสุด 2 เท่า) ระบบยังบังคับเพดาน 15 คน/รอบ และ 50 คน/24 ชั่วโมงทุกโหมด

---

## 📂 โครงสร้างแฟ้มไฟล์โปรเจกต์ (Project Tree)

```
UnfollowX/
├── LICENSE                            # 📜 สัญญาอนุญาต MIT License สากล
├── README.md                          # 📖 เอกสารแนะนำโปรเจกต์หลัก (ไทย & อังกฤษ รวมในไฟล์เดียว)
├── HOW_TO_USE.txt                     # 📖 คู่มือการใช้งานสำหรับผู้ใช้ทั่วไป
├── UnfollowX.exe                      # 🚀 ไบนารีแอปพลิเคชัน GUI พร้อมใช้งานทันที
├── .gitignore                         # กำหนดไฟล์ที่ไม่ต้อง push ขึ้น Git
├── scripts/                           # 🛠️ โฟลเดอร์สคริปต์เสริมและเครื่องมืออัตโนมัติ
│   ├── README.md                      # คำอธิบายสคริปต์ในโฟลเดอร์
│   ├── watch_cooldown.py              # 🛰️ สคริปต์เฝ้าระวัง Cooldown อัตโนมัติ (ทุก 90s)
│   ├── instant_diff.py                # ⚡ สคริปต์เทียบไฟล์ Instagram Data Export ใน 0.01s
│   ├── check_candidates.py            # ตรวจสอบสถานะการฟอลโลว์ของบัญชีเป้าหมาย
│   ├── set_version.py                 # เครื่องมือจัดการเวอร์ชันและคอมไพล์
│   └── ...                            # เครื่องมือทดสอบ GraphQL และ Database
├── .agent/                            # 🤖 กฎเกณฑ์เชิงลึกสำหรับ AI Agent & Developers
│   ├── README.md                      # สารบัญคู่มือ
│   ├── RULES.md                       # กฎเหล็กความปลอดภัย JS Bridge, Win32, Rate Limits
│   ├── ARCHITECTURE.md                # แผนผังสถาปัตยกรรมระบบ, Workflows, Schemas
│   └── GUIDE.md                       # คู่มือการทดสอบ, การดีบั๊ก, และการแก้ปัญหา
└── source_code/                       # 💻 ซอร์สโค้ดโปรเจกต์ทั้งหมด
    ├── README.md                      # เอกสารซอร์สโค้ด
    └── python_engine/
        ├── gui_app.py                 # Core Controller (Playwright + PyWebView)
        ├── gui_template.html          # Obsidian Dark Minimalist Interface (i18n engine)
        ├── storage_manager.py         # SQLite Persistent Queue & Snapshot Manager
        ├── safety_engine.py           # Adaptive Trust Score & Rate Limiting Engine
        ├── notifier.py                # Native Windows Toast Notification Helper
        ├── version.py                 # Single Source of Truth สำหรับเวอร์ชัน
        ├── version_info.txt           # Windows Executable File Metadata
        ├── set_version.py             # Script ซิงค์เวอร์ชันของ Engine
        ├── build_gui_exe.spec         # PyInstaller Spec Configuration
        └── requirements.txt           # Python Dependencies
```

---

## 🛡️ ข้อควรระวังและความปลอดภัย (Safety Rules)

* **ไม่เก็บรหัสผ่าน**: โปรแกรมไม่เคยถามหรือบันทึกรหัสผ่าน Instagram ใดๆ การล็อกอินกระทำผ่านเบราว์เซอร์จริงโดยตรง
* **ขีดจำกัดความปลอดภัยรายวัน**: ระบบจำกัดการเลิกติดตามไม่เกิน **15 บัญชีต่อรอบ** และล็อกอัตโนมัติเมื่อครบ **50 บัญชีในรอบ 24 ชั่วโมง** เพื่อรักษาความปลอดภัยของบัญชีเด็ดขาด
* **การเว้นระยะ**: ควรพักการทำงานอย่างน้อย 1-2 ชั่วโมงหลังจากการเลิกติดตามแต่ละชุด

---
---

# 🇬🇧 English (Complete Guide)

> Intelligent, high-performance desktop utility engineered to audit Instagram relationships, identify non-followers with live percentage telemetry, and safely automate unfollow batches through real browser sessions with human emulation.

## 📖 Table of Contents
* [Pro Highlights & Features](#-pro-highlights--features-1)
* [Quick Start Guide](#-quick-start-guide-1)
* [Speed Modes & Safety Thresholds](#-speed-modes--safety-thresholds)
* [Security & Responsible Automation](#-security--responsible-automation)
* [License & Author](#-license--author)

---

## ✨ Pro Highlights & Features

| Category | Feature | Technical Explanation |
| :--- | :--- | :--- |
| 🌐 **Bilingual System** | Built-in Dual Language | Toggle between **Thai (Default) / English** on-the-fly with persistent `localStorage` memory. |
| 🎨 **Impeccable UI** | Obsidian Dark Interface | Compact mini dashboard adhering to [impeccable.style](https://impeccable.style/) principles. 60FPS smooth rendering. |
| 📝 **Manual Target Mode** | Direct Username & Profile Jump | Add targets manually, click **"🌐 View Profile"** to open Chrome and unfollow manually 1-Click even during scan cooldowns. |
| 🛰️ **Cooldown Watcher** | Background Cooldown Monitor | Runs `watch_cooldown.py` in the background to automatically detect cooldown expiration, scan non-followers, and alert on Desktop. |
| 💾 **SQLite Queue & State** | Persistent Local Storage | SQLite-backed database (`storage_manager.py`) preserving unfollow queues, execution history, and diff snapshots across restarts. |
| 🔔 **Desktop Toast** | Native Windows Notifications | Fires native Windows toast/balloon notifications upon scan and batch completion (`notifier.py`). |
| 🛡️ **Human Emulation** | 100% Indistinguishable Timing | 35–65s Gaussian jitter delays, automated feed scrolling telemetry, and 1.5–2.5 minute micro-breaks. |
| 🚨 **Circuit Breaker** | Real-Time Emergency Stop | URL & Response watchdog halts instantly upon 4xx, checkpoint, or action block triggers. |
| 🔒 **Rolling 24h Cap** | Daily Safety Quota | Maximum 15 unfollows per batch session and hard 50 unfollows per 24 hours lock. |
| 📋 **Audit Logging** | Persistent Rotating Logs | Live second-by-second execution logging at `%LOCALAPPDATA%\ZXD44-IG-Cleaner\unfollowx_audit.log`. |
| ⚡ **Live Telemetry** | Real-Time Scan Progress `0-100%` | Progress percentage streamed directly from browser execution context to the UI. |
| 🛡️ **Anti-Freeze Tech** | 100% Freeze Prevention | Resolves WinForms `.NET` Deadlocks via pull-based asynchronous state polling & Win32 API isolation. |
| 📌 **Always-on-Top** | Window Pinning | Float the application above all other windows to monitor background progress effortlessly. |
| 🔊 **Audio Synthesizer** | Pure Web Audio Chimes | Generates pleasant sine-wave notifications with zero external MP3/audio file dependencies. |
| 🛡️ **Smart Whitelist** | VIP & Friend Protection | Click the shield `🛡️` to permanently protect specific accounts from automated unfollowing. |
| 📜 **Audit History** | Historical Action Logging | Built-in immutable audit log to review past unfollow operations with CSV export support. |

---

## 🚀 Quick Start Guide

### Option 1: Standalone Windows Executable (.exe) — Recommended
1. Head to the [**Releases**](https://github.com/ZXD44/UnfollowX/releases) section.
2. Download the latest `UnfollowX.exe` asset.
3. Double-click to run (zero installation or Python dependencies needed).

### Option 2: Run from Source (For Developers)
```powershell
# 1. Clone this repository
git clone https://github.com/ZXD44/UnfollowX.git
cd UnfollowX

# 2. Install required Python packages
pip install -r source_code/python_engine/requirements.txt

# 3. Install Playwright Chromium browser
playwright install chromium

# 4. Launch the application
python source_code/python_engine/gui_app.py
```

---

## ⚙️ Speed Modes & Safety Thresholds

| Speed Mode (UI value) | Delay Per Target | Safety Level | Recommended Usage |
| :---: | :---: | :---: | :--- |
| ⚡ **Turbo** (`turbo_fast`) | 3.5 - 7.5 s | ⚠️ Highest risk | Preselected in the UI — only for unavoidable quick runs; no micro-breaks and no feed simulation. |
| 🚀 **Fast** (`fast`) | 8 - 16 s | ⚠️ High risk | Quick batches; skips micro-breaks and feed simulation like Turbo. |
| ⚖️ **Balanced** (`stealth_balanced`) | 18 - 32 s | High | 20–45 s micro-breaks every 4–6 accounts plus feed-scrolling telemetry. |
| 🛡️ **Ultimate Safe** (`ultimate_safe`) | 30 - 50 s | Maximum | Recommended for normal use; delays stretch automatically as Trust Score drops, with micro-breaks and feed simulation. |

> ℹ️ Every mode uses Gaussian jitter and scales with Trust Score (low trust = up to 2× slower). The 15-per-batch and 50-per-24h caps apply to all modes.

---

## 🛡️ Security & Responsible Automation

* **Zero Password Collection**: UnfollowX never prompts for or stores your credentials. Authentication is handled directly inside the real Chromium browser session.
* **Daily Action Guardrails**: Strictly limits operations to **15 accounts per batch** and locks automatically at **50 accounts per 24-hour cycle** to prevent heuristic spam flags.
* **Cooldown Periods**: Always allow 1-2 hours of cooldown between multiple batches.

---

## 📄 License & Author

Distributed under the [MIT License](LICENSE).

Crafted and maintained with ❤️ by **[ZXD44](https://github.com/ZXD44)** — If you find this project helpful, please consider leaving a **⭐ Star**!
