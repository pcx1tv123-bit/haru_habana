# Figura Hub — Firebase Cloud Sync

โปรเจกต์นี้เชื่อมหน้า Admin และหน้าเว็บไซต์ทั่วไปเข้ากับ Firebase Authentication (Google) และ Cloud Firestore เพื่อให้การตั้งค่าจาก Admin แสดงตรงกันทุกเครื่อง/ทุก Browser Profile

## ไฟล์ที่เพิ่ม
- `firebase-bridge.js` — ตั้งค่า Firebase, Google Authentication และฟังก์ชันอ่าน/เขียน/ติดตามข้อมูล Cloud Firestore
- `firestore.rules` — กฎความปลอดภัย: ทุกคนอ่านข้อมูลเว็บไซต์ได้ แต่เขียนได้เฉพาะบัญชี Admin ที่ระบุ

## ตั้งค่า Firebase (ทำครั้งเดียว)

### 1. เปิด Google Authentication
1. เข้า https://console.firebase.google.com/ แล้วเลือกโปรเจกต์ `figura-hub`
2. เปิด **Build → Authentication → Get started**
3. เข้า **Sign-in method** (หรือ **Sign-in providers**) แล้วเปิด **Google**
4. เลือกอีเมล Support ของโปรเจกต์ แล้วบันทึก
5. เข้า **Authentication → Settings → Authorized domains** แล้วเพิ่มโดเมนเว็บไซต์ที่ใช้จริง เช่น `pcx1tv123-bit.github.io` (ใส่เฉพาะ hostname ไม่ต้องใส่ https หรือ path) และเพิ่ม `localhost` หากทดสอบในเครื่อง

### 2. เปิด Cloud Firestore
1. เข้า **Build → Firestore Database**
2. กด **Create database**
3. เลือก Production mode
4. เลือก Region ที่ต้องการ (แนะนำเลือกใกล้ผู้ใช้ เช่น Singapore หากมีให้เลือก)
5. เมื่อสร้างเสร็จ เปิดแท็บ **Rules**
6. คัดลอกเนื้อหาไฟล์ `firestore.rules` ไปแทนที่ Rules เดิม แล้วกด **Publish**

กฎนี้อนุญาตให้อ่านเอกสารเว็บไซต์ `siteData/public` ได้ แต่อนุญาตให้เขียนได้เฉพาะ Google Account `pcx1tv@gmail.com` ที่ผ่านการยืนยันอีเมลแล้ว หากต้องการเปลี่ยน Admin ให้แก้อีเมลในทั้ง `firestore.rules` และ `firebase-bridge.js` ให้ตรงกัน

## วิธีใช้งาน
1. อัปโหลดไฟล์ทั้งหมดใน ZIP ไปไว้ในโฟลเดอร์เดียวกันบน GitHub Pages/เว็บโฮสต์เดิม
2. เปิดหน้า `index.html`
3. กด **เข้าสู่ระบบด้วย Google**
4. บัญชี `pcx1tv@gmail.com` (ตามรายการ Admin ใน `firebase-bridge.js`) จะเข้า `admin.html`; Google Account อื่นทุกบัญชีจะเข้า `general.html` ได้ทันที ไม่ต้องเป็นอีเมล Admin และไม่ต้องให้ Admin อนุมัติ
5. ตั้งค่าจากหน้า Admin แล้วกดบันทึก หน้าเว็บไซต์ทั่วไปจะรับค่าจาก Firestore แบบเรียลไทม์ ไม่ต้องใช้ Google Account เดียวกันและไม่ต้องเปิด Browser Profile เดียวกัน

## ข้อมูลที่ซิงก์
- ชื่อเว็บ, tagline, โลโก้/favicon, แบนเนอร์
- ธีมและสี
- ข้อความหน้าแรก/ท้ายเว็บ
- หมวดหมู่
- รายการดาวน์โหลดและข้อมูลประกอบ
- ประกาศ
- ข้อมูลคีย์และสถิติที่อยู่ในฐานข้อมูลเว็บเดิม

ข้อมูลโปรไฟล์ส่วนบุคคลและรายการโปรดของผู้ใช้ยังคงแยกตามผู้ใช้/เบราว์เซอร์ ไม่ได้ถูกนำไปรวมเป็นข้อมูลสาธารณะของเว็บไซต์

## ข้อควรทราบ
- Firebase Web Config และ API Key เป็นค่าระบุโปรเจกต์ฝั่งเว็บ ไม่ใช่รหัสผ่าน Admin; ความปลอดภัยของข้อมูลบังคับใช้ด้วย Firestore Rules
- Firestore จำกัดขนาดเอกสาร 1 MiB; โค้ดนี้กำหนดเพดาน payload ประมาณ 900 KB เพื่อเหลือพื้นที่ metadata หากรูปภาพทำให้ข้อมูลเกิน จะมีข้อความแจ้งให้ลดขนาดรูป
- ต้องเปิดใช้งาน Google Authentication และ Firestore ก่อน เว็บจึงจะซิงก์ได้จริง
- หากเห็น `permission-denied` ให้ตรวจสอบว่าเผยแพร่ Rules แล้ว และเข้าสู่ระบบด้วยบัญชี Admin ที่ระบุ
- หากเห็น `auth/unauthorized-domain` ให้เพิ่ม hostname เว็บไซต์ใน Authorized domains
- ใช้งานผ่าน HTTPS/เว็บโฮสต์ ไม่ควรเปิดไฟล์ด้วย `file://`


## สิทธิ์ผู้ใช้ทั่วไปและ Admin
- ผู้ใช้ทั่วไปกดเข้าสู่ระบบด้วย Google ด้วยบัญชีของตัวเองได้เลย ระบบจะส่งไปหน้า `general.html` โดยอัตโนมัติ
- ไม่ต้องใช้อีเมลเดียวกับ Admin และไม่ต้องเพิ่มอีเมลผู้ใช้ทั่วไปไว้ในรายการ Admin
- เฉพาะอีเมลที่ระบุใน `ADMIN_EMAILS` ภายใน `firebase-bridge.js` เท่านั้นที่เข้า `admin.html` และเขียนข้อมูลเว็บไซต์ได้
- Firestore Rules อนุญาตให้อ่าน `siteData/public` ได้ แต่จำกัดการเขียนไว้เฉพาะ Admin ที่กำหนด
