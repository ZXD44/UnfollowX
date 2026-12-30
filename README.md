# UnfollowX PRO

แอป Windows สำหรับเปรียบเทียบรายชื่อผู้ติดตาม Instagram และตรวจบัญชีที่ไม่ติดตามกลับ รองรับภาษาไทยและอังกฤษ

![หน้าหลักของ UnfollowX](docs/preview.png)

## เริ่มใช้งาน

เปิด **UnfollowX.exe** ในโฟลเดอร์หลัก ใช้ Windows ที่มี Microsoft Edge WebView2 สำหรับหน้าจอ เลือกวิธีเริ่มได้ทันที

| วิธี | ใช้เมื่อ |
| --- | --- |
| เชื่อมต่อ Instagram | ต้องการสแกนบัญชีปัจจุบัน แอปจะเปิด Chrome หรือ Edge เมื่อกดเชื่อมต่อ ให้เข้าสู่ระบบแล้วกลับมากดสแกน |
| นำเข้าไฟล์ | ตรวจในเครื่องด้วย ZIP ที่มีข้อมูล JSON หรือเลือก `following.json` พร้อม `followers_*.json` ทุกส่วน รวมไฟล์ข้อมูลที่อ่านไม่เกิน 64 MB |
| เพิ่มรายชื่อเอง | วางชื่อบัญชีเพื่อตรวจโปรไฟล์หรือป้องกันไว้ รายชื่อที่วางจะหายเมื่อปิดแอป |

### จัดการรายชื่อ

- กดโล่เพื่อกันบัญชีออกจากการเลิกติดตาม ตรวจทั้งหมดได้ในแท็บ **ป้องกันไว้**
- ค้นหาชื่อหรือกรองบัญชี ปุ่มดาวน์โหลดส่งออกผลที่กรองทั้งหมดเป็น CSV หรือ JSON ไปยัง Desktop ถ้าไม่มีโฟลเดอร์นี้ แอปจะบันทึกข้างตัวโปรแกรม
- เลือกเลิกติดตามได้เมื่อข้อมูลตรงกับผลสแกนสดของบัญชีที่เชื่อมต่อเท่านั้น ตรวจชื่อในกล่องยืนยันก่อนเริ่ม การเปลี่ยนแท็บหรือค้นหาใหม่จะล้างรายการที่เลือก
- แท็บ **คิว** แสดงรายการที่ค้างหรือเคยทำไม่สำเร็จ เลือกเฉพาะชื่อที่ต้องการลองอีกครั้งหลังสแกน
- **เลิกติดตามคุณ** ใช้ข้อมูลจากการสแกนสำเร็จสองครั้งล่าสุดของบัญชีเดียวกัน ข้อมูลจากไฟล์ใช้ตรวจสอบแยกและไม่ทับผลสแกน
- ตั้งค่าเริ่มต้นรอบละ 10 บัญชี ปรับได้ที่รูปเฟือง สูงสุดรอบละ 15 และไม่เกินโควตาที่เหลือ การทำงานอัตโนมัติอาจทำให้ Instagram จำกัดบัญชีได้ทุกระดับความเร็ว

ข้อมูลอยู่ใน `%LOCALAPPDATA%\ZXD44-IG-Cleaner` ฐานข้อมูล `unfollowx.db` เก็บประวัติ รายชื่อที่ป้องกัน คิว และผลสแกนล่าสุด การล้างประวัติยังเก็บเวลาใช้โควตา 24 ชั่วโมงโดยไม่เก็บชื่อในตัวนับ ควรเก็บโฟลเดอร์นี้และไฟล์ที่ส่งออกไว้เป็นส่วนตัว

อ่าน [คู่มือไทยและอังกฤษ](HOW_TO_USE.txt) · [ซอร์สและการบิลด์](source_code/README.md) · [สคริปต์เสริม](scripts/README.md)

## English

Open **UnfollowX.exe** on Windows with WebView2. Choose **Connect Instagram** to sign in using Chrome or Edge and scan, **Import file** to compare local JSON or ZIP exports, or **Add manually** to review profiles. Select all numbered follower files together with `following.json`. The combined size of the relationship JSON files is limited to 64 MB.

The shield protects accounts across restarts. Search and filter before exporting CSV or JSON. A fresh scan of the connected account must match the names and IDs before any unfollow action. Review selected accounts in the confirmation dialog. The default batch is 10 and the maximum is 15, subject to the remaining 24-hour quota. Automated actions can lead to account restrictions. Keep local data and exported reports private.

## Development

See the [Windows build and test instructions](source_code/README.md). The UI uses local SVG artwork and vanilla JavaScript. The default executable uses a system browser. The build can also include Chromium.

[MIT License](LICENSE) · ZXD44
