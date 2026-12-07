# INT161 Basic Backend — Final Exam Kit

รวมไฟล์เตรียมสอบปฏิบัติและโพยเข้าห้องสอบวิชา **INT161 Basic Backend Development** สำหรับทีม (Express 5 + Prisma 7 + Zod 4 + MySQL)

---

## 1. สารบัญโฟลเดอร์สมาชิก (Team Folders)

| โฟลเดอร์ | รายละเอียด | ลิงก์เปิดดูเร็ว |
| :--- | :--- | :--- |
| **[Dear/](./Dear)** | โปรเจกต์จำลองสอบปฏิบัติ (Express 5 + Prisma 7 + Zod 4, ผ่านเทส 100/100) พร้อมโพยและตัวอย่างโค้ดครบทุกไฟล์ | [โพยเข้าห้องสอบ (Dear/README.md)](./Dear/README.md) · [คู่มือ Zod](./Dear/zod-built-in-validation.md) |
| **[Saku/](./Saku)** | ชุด `int161-exam-kit 1.zip` และ `int161-mock-exam-pack 1.zip` (3 โจทย์จำลอง: Products/Brands, Sakila Films, Orders Validation) | [เปิดโฟลเดอร์ Saku/](./Saku) |
| **[Boss/](./Boss)** | โฟลเดอร์ของ Boss (เตรียมไว้พร้อมอัปโหลดไฟล์) | [เปิดโฟลเดอร์ Boss/](./Boss) |
| **[Kan/](./Kan)** | โฟลเดอร์ของ Kan (เตรียมไว้พร้อมอัปโหลดไฟล์) | [เปิดโฟลเดอร์ Kan/](./Kan) |
| **[Show/](./Show)** | โฟลเดอร์ของ Show (เตรียมไว้พร้อมอัปโหลดไฟล์) | [เปิดโฟลเดอร์ Show/](./Show) |
| **[Tan/](./Tan)** | โฟลเดอร์ของ Tan (เตรียมไว้พร้อมอัปโหลดไฟล์) | [เปิดโฟลเดอร์ Tan/](./Tan) |

---

## 2. คำสั่งด่วนตอนเข้าห้องสอบ (Quick Start)

### ตั้งค่า `.env` (ใส่ให้ครบทั้ง 2 ชุด!)
> Prisma CLI ใช้ `DATABASE_URL` ส่วน `src/configs/prisma-client.js` อ่าน `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME`

```env
DATABASE_URL="mysql://root:YOUR_PASSWORD@localhost:3306/YOUR_DB_NAME"

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_PASSWORD
DB_NAME=YOUR_DB_NAME
PORT=3000
```

### คำสั่ง Prisma 7 & รันเซิร์ฟเวอร์
```powershell
# 1) ติดตั้ง dependencies (ถ้ายังไม่มี node_modules)
npm install

# 2) ดูดโครงสร้างตารางจาก MySQL เข้า prisma/schema.prisma
npx prisma db pull
# หมายเหตุ: ถ้าใน Template ชื่อไฟล์ config เป็น prisma7.config.ts ให้ต่อท้าย:
# npx prisma db pull --config prisma7.config.ts

# 3) สร้าง Prisma Client (ต้องรันซ้ำทุกครั้งหลังแก้ schema.prisma!)
npx prisma generate
# หรือ: npx prisma generate --config prisma7.config.ts

# 4) รันเซิร์ฟเวอร์แบบ auto-reload (ไม่ต้องลง nodemon เพิ่ม)
node --watch src/app-for-xxxx.js
```

### ตั้งค่าให้ใช้ `npm run dev` ได้ (ไม่ต้องติดตั้งอะไรเพิ่ม)
ใน Template อาจารย์จะมีแค่ `"test"` ใน `package.json` ถ้ารัน `npm run dev` เลยจะขึ้น `Missing script: "dev"` ให้เติม 2 บรรทัดนี้ลงใน `"scripts"` ของ `package.json`:

```json
"scripts": {
  "start": "node src/app-for-xxxx.js",
  "dev": "node --watch src/app-for-xxxx.js"
}
```
*(Node.js v18+ รองรับ `--watch` ในตัวอยู่แล้ว ไม่ต้องติดตั้ง `nodemon` เพิ่ม)*

---

## 3. เช็คลิสต์ 5 กับดักใน Template อาจารย์

1. **`app-for-xxxx.js`:** ต้องวาง `app.use(errorHandler)` ไว้**ท้ายสุดหลังทุก route** และต้องมี `app.set('json replacer', (k, v) => typeof v === 'bigint' ? v.toString() : v)` กัน `BigInt` พัง 500
2. **`api-response.js`:** เช็คบั๊ก `hasNextPage` ต้องเป็น **`page < totalPages`** (ใน Template เดิมเขียนกลับด้านเป็น `>=`) และรองรับทั้ง `size` / `limit` (`pagination.size ?? pagination.limit`)
3. **`error-handler.js`:** ดัก `err.type === 'entity.parse.failed'` ให้คืน `400 INVALID_JSON` และ**ซ่อน `err.message` ดิบตอน `statusCode === 500`**
4. **`QuerySchema` (`z.strictObject`):** ถ้าเปิดแบ่งหน้า อย่าลืมใส่ `...paginationFields` เข้าไปใน object ไม่งั้นส่ง `?page=1&limit=10` จะโดนดีด 400
5. **ESM (`"type": "module"`):** Relative `import` ต้องใส่ **`.js`** ต่อท้ายทุกไฟล์ (เช่น `'./common-schema.js'`) และตอน Zip ส่งงาน **ห้ามเอา `node_modules/` ใส่ไปด้วย**

---

## 4. กติกาการใช้งาน Repo กลุ่ม

* **ห้าม Push `.env` หรือ `node_modules/` ขึ้น GitHub เด็ดขาด** (และระวังอย่าบีบไฟล์ `.env` เข้าไปในไฟล์ `.zip` ด้วย!)
* อัปโหลดไฟล์ของตัวเองไว้ในโฟลเดอร์ชื่อตัวเองเท่านั้น (อย่าไปลบหรือทับของเพื่อน)
* ก่อน `git push` ให้รัน `git pull --rebase` ก่อนเสมอ เพื่อป้องกัน conflict กับเพื่อนที่เพิ่ง push ไปก่อนหน้า:
  ```powershell
  git pull --rebase origin main
  git add .
  git commit -m "Update <YourName> exam kit"
  git push origin main
  ```
