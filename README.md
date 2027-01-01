# Figura Hub — ชุดไฟล์รวม 3 ไฟล์

ไฟล์สำหรับอัปโหลดขึ้นโฮสต์:
- `index.html` — รวมหน้าเข้าสู่ระบบ หน้าเว็บไซต์ผู้ใช้ และหน้า Admin โดยเปลี่ยนหน้าผ่าน URL hash
- `login.css` — รวม CSS ของทั้ง 3 หน้า
- `login.js` — รวม Firebase bridge, security, login, general และ admin scripts

## การใช้งาน
1. อัปโหลดทั้ง 3 ไฟล์ไว้ในโฟลเดอร์เดียวกันบน GitHub Pages/เว็บโฮสต์
2. ตั้ง `index.html` เป็นหน้าเริ่มต้น
3. ใช้ URL เดิม; หน้า Admin เปิดผ่าน `index.html#/admin` และหน้าผู้ใช้ผ่าน `index.html#/home`
4. Firebase Authentication ต้องอนุญาตโดเมนเว็บ และ Firestore Rules ต้องตรงกับระบบเดิม

หมายเหตุ: การรวมไฟล์ไม่ได้เปลี่ยน Firebase project/config หรือสิทธิ์ฐานข้อมูลเดิม
