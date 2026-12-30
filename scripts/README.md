# UnfollowX - Utility & Automation Scripts (`scripts/`)

โฟลเดอร์สำหรับจัดเก็บสคริปต์เสริม ระบบเฝ้าระวังอัตโนมัติ และเครื่องมือทดสอบของ UnfollowX

---

## 🛠️ สคริปต์ใช้งานหลัก (`scripts/`)

| ชื่อไฟล์ | วัตถุประสงค์การใช้งาน |
|---|---|
| `watch_cooldown.py` | สคริปต์เฝ้าระวัง Action Cooldown ของ Instagram อัตโนมัติ เมื่อปลดล็อกจะสแกนและดึงรายชื่อที่ไม่ฟอลกลับบันทึกลง Desktop ทันที |
| `instant_diff.py` | เปรียบเทียบไฟล์ ZIP หรือ JSON หลายส่วนผ่าน `reports.py` บันทึกรายงานและเพิ่มชื่อในคิวของแอป ถ้าต้องการดูผลโดยไม่เพิ่มคิว ให้ใช้ปุ่มนำเข้าไฟล์ในแอป |
| `check_candidates.py` | สคริปต์ตรวจสอบสถานะการฟอลโลว์ของรายชื่อผู้ใช้ที่ระบุ |
| `set_version.py` | สคริปต์อัปเดตเวอร์ชันโปรเจกต์แบบ Single Source of Truth |

---

## 🚀 ตัวอย่างคำสั่งใช้งาน

### 1. รันระบบเฝ้าระวัง Cooldown:
```powershell
python scripts/watch_cooldown.py
```

### 2. นำเข้าและเทียบข้อมูลจาก Instagram Data Export:
```powershell
python scripts/instant_diff.py "พาธไฟล์.zip"
```

### 3. ตรวจสอบสถานะบัญชีเป้าหมาย:
```powershell
python scripts/check_candidates.py
```
