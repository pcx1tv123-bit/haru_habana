# Figura Hub — แยกไฟล์

## โครงสร้าง
- `login.html` + `login.css` + `login.js`
- `general.html` + `general.css` + `general.js`
- `admin.html` + `admin.css` + `admin.js`
- `security.js` ใช้ร่วมกันทุกหน้า (จำกัดการส่งฟอร์มถี่และบันทึกคำเตือนคีย์ลัด DevTools)

## เปิดใช้งาน
วางไฟล์ทั้งหมดไว้ในโฟลเดอร์เดียวกัน แล้วเปิดผ่านเว็บเซิร์ฟเวอร์ (แนะนำ HTTPS) โดยเริ่มที่ `login.html`
ไม่แนะนำให้เปิดด้วย `file://` เพราะการทำงานข้ามหน้า/ข้ามโดเมนและบริการออนไลน์มีข้อจำกัด

## ข้อจำกัดด้านความปลอดภัยที่ต้องทราบ
1. F12 / DevTools / View Source ปิดกั้นไม่ได้อย่างน่าเชื่อถือบนทุกเบราว์เซอร์และทุกแพลตฟอร์ม ผู้ใช้ยังสามารถดู JavaScript/CSS ที่ส่งไปยังเครื่องได้เสมอ ไฟล์ `security.js` ทำได้เพียงตรวจคีย์ลัดบางแบบและเขียนคำเตือนใน Console ไม่ได้แจ้งเตือนแอดมินจากระยะไกล
2. การกรอกอีเมลอย่างเดียวไม่ใช่การยืนยันตัวตน และข้อมูลใน `localStorage` ไม่ใช่ฐานข้อมูลกลาง ไม่ปลอดภัยสำหรับรหัสผ่าน/อีเมลแอดมิน/สิทธิ์ Admin
3. การแชร์ข้อมูลระหว่างอีเมล คนละเครื่อง หรือคนละเบราว์เซอร์ ต้องมี backend กลาง เช่น Firebase Authentication + Cloud Firestore (หรือ API) พร้อม Security Rules ที่ตรวจ `request.auth.uid` และ custom claims สำหรับ Admin การเก็บ Admin email/รหัสผ่านไว้ใน HTML/JS หรือ Firebase config แบบลับไม่ปลอดภัย
4. ไฟล์ที่ส่งมารอบนี้ไม่มี Firebase project config, Authentication setup, Firestore rules หรือ backend endpoint จึงยังเชื่อมฐานข้อมูลออนไลน์จริงและรับประกันการซิงก์ทุกบัญชีไม่ได้ การใส่ค่าเดาสุ่มจะทำให้ข้อมูลสูญหายหรือเปิดช่องโหว่
5. ก่อนเผยแพร่จริง ต้องย้ายการตรวจสิทธิ์ Admin, rate limit, การเขียนข้อมูล และการตรวจข้อมูลไปไว้ฝั่ง server/Cloud Functions; เปิด App Check และตั้งค่า Firestore Rules แบบ deny-by-default

ไฟล์ HTML/ CSS/ JS ถูกแยกออกจากกันโดยคงตรรกะเดิมเป็นหลัก ยังไม่ได้เปลี่ยนระบบ login เป็น Google OAuth เพราะต้องตั้งค่า Firebase Authentication และ authorized domains ก่อน
