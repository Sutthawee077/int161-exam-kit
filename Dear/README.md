# INT161 Final Exam — Practical Reference & Mock Project

โปรเจกต์ต้นแบบและโพยเข้าห้องสอบปฏิบัติวิชา **INT161 Basic Backend Development**  
**Stack:** Express 5 (ESM) + Prisma 7 (`@prisma/adapter-mariadb`) + Zod 4 + MySQL

---

## 1. คำสั่งด่วนตอนเข้าห้องสอบ (Copy-Paste)

### ตั้งค่า `.env` (ใส่ให้ครบทั้ง 2 ชุด!)
> Prisma CLI ใช้ `DATABASE_URL` ส่วน `prisma-client.js` อ่าน `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME`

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

# 4) สตาร์ทเซิร์ฟเวอร์ (เปลี่ยนชื่อไฟล์ให้ตรงกับในโปรเจกต์สอบ)
npm run dev
# หรือ: node --watch src/app-for-xxxx.js
```

### ตั้งค่าให้ใช้ `npm run dev` / `npm start` ได้ (ไม่ต้องลงแพ็กเกจเพิ่ม!)
> Node.js เวอร์ชันใหม่ (v18+/v24) มี `--watch` ในตัวอยู่แล้ว **ไม่ต้องติดตั้ง `nodemon` เพิ่ม** แต่ใน Template ที่อาจารย์แจกจะมีแค่ `"test"` ใน `package.json` ถ้ารัน `npm run dev` เลยจะขึ้น `Missing script: "dev"` — ให้เติม 2 บรรทัดนี้ลงใน `"scripts"` ของ `package.json` (หรือรัน `node --watch src/app-for-xxxx.js` ตรงๆ ได้เลย):

```json
"scripts": {
  "start": "node src/app-for-xxxx.js",
  "dev": "node --watch src/app-for-xxxx.js"
}
```
*(กรณีเครื่องเก่ากว่า Node 18 และไม่รองรับ `--watch` ค่อยรัน `npm install -D nodemon` แล้วเปลี่ยน `"dev"` เป็น `"nodemon src/app-for-xxxx.js"`)*

---

## 2. เช็คลิสต์ 5 กับดักใน Template อาจารย์ (เช็คทันทีหลังแตกไฟล์)

1. **`app-for-xxxx.js`:** ต้องวาง `app.use(errorHandler)` ไว้**ท้ายสุดหลังทุก route** และต้องมี `app.set('json replacer', (k, v) => typeof v === 'bigint' ? v.toString() : v)` กัน `BigInt` พัง 500
2. **`api-response.js`:** เช็คบั๊ก `hasNextPage` ต้องเป็น **`page < totalPages`** (ใน Template เคยเขียนกลับด้านเป็น `>=`) และรองรับทั้ง `size` / `limit` (`pagination.size ?? pagination.limit`)
3. **`error-handler.js`:** ดัก `err.type === 'entity.parse.failed'` ให้คืน `400 INVALID_JSON` และ**ซ่อน `err.message` ดิบตอน `statusCode === 500`**
4. **`QuerySchema` (`z.strictObject`):** ถ้าเปิดรับแบ่งหน้า อย่าลืมใส่ `...paginationFields` เข้าไปใน object ด้วย ไม่งั้นส่ง `?page=1&limit=10` จะโดนดีด 400
5. **ESM (`"type": "module"`):** Relative `import` ต้องใส่ **`.js`** ต่อท้ายทุกไฟล์ (เช่น `'./common-schema.js'`) และตอน Zip ส่งงาน **ห้ามเอา `node_modules/` ใส่ไปด้วย**

---

## 3. สารบัญไฟล์ใน Repo (คลิกเปิดก๊อปโค้ดได้เลย)

| ไฟล์ | ใช้ดูอะไรในห้องสอบ |
| :--- | :--- |
| [src/app-for-6812346789.js](./src/app-for-6812346789.js) | `express.json()`, `BigInt` json replacer, mount route แบบ Static Student ID, วาง `errorHandler` ท้ายสุด |
| [src/configs/prisma-client.js](./src/configs/prisma-client.js) | การต่อ Prisma 7 ด้วย `PrismaMariaDb` Adapter |
| [prisma/schema.prisma](./prisma/schema.prisma) | ตัวอย่าง Model `1:N`, `@map(...)` แปลง `snake_case` → `camelCase`, `@relation`, `@@index` |
| [src/middlewares/error-handler.js](./src/middlewares/error-handler.js) | `AppError` + ดัก `INVALID_JSON` (400), `P2002` (409), `P2003` (409), `P2025` (404), ซ่อน 500 |
| [src/middlewares/validate.js](./src/middlewares/validate.js) | `validate({ body, params, query })` เก็บค่าใน `res.locals.input` + `requireJson` (415) |
| [src/routes/api-response.js](./src/routes/api-response.js) | Helper จัดรูปแบบ JSON ทั่วไป และ JSON แบบ Pagination (`hasNextPage` แก้แล้ว) |
| [src/schemas/common-schema.js](./src/schemas/common-schema.js) | Helper Zod ส่วนกลาง: `idSchema`, `idParamsSchema`, `text`, `priceSchema`, `dateSchema`, `paginationFields`, `booleanQuery`, `nonEmptyPatch` |
| [src/schemas/author-schema.js](./src/schemas/author-schema.js) | ตัวอย่าง `QuerySchema` ด้วย `z.strictObject` + `booleanQuery` |
| [src/services/author-service.js](./src/services/author-service.js) | `where` filter (`contains`, boolean) + **Relations** `include` ซ้อน `select` + `AppError(404)` |
| [src/routes/author-route.js](./src/routes/author-route.js) | `GET /`, `GET /:id`, `DELETE /:id` (`204.end()`) |
| [src/schemas/book-schema.js](./src/schemas/book-schema.js) | `CreateSchema` + `PatchSchema` + `QuerySchema` (`.refine()` เช็คคู่ราคา & `.transform()` สลับค่า) |
| [src/services/book-service.js](./src/services/book-service.js) | **Pagination + Filtering + Sorting** ด้วย `prisma.$transaction([findMany, count])` + Summary/Detail DTO + CRUD |
| [src/routes/book-route.js](./src/routes/book-route.js) | ครบทุก Method (`GET`, `POST` 201, `PUT`, `PATCH`, `DELETE` 204) พร้อม `requireJson` และ `validate` |
| [zod-built-in-validation.md](./zod-built-in-validation.md) | คู่มือ Built-in Validations & Modifiers ของ Zod (กด `Ctrl+F` ค้นได้เลย) |

---

## 4. โพยสั้นพร้อมก๊อป (Quick Reference)

### Prisma Error Codes (`err.code`)
| Code | สาเหตุ | HTTP Status แนะนำ |
| :--- | :--- | :---: |
| `P2002` | Unique constraint ซ้ำ (เช่น `isbn`, `sku`, `email`) | `409` |
| `P2003` | Foreign key constraint (FK ไม่มีจริง หรือลบแม่ที่มีลูกผูกอยู่) | `409` *(หรือ `400` ตามสเปก)* |
| `P2025` | ไม่พบ record ตอน `update()` หรือ `delete()` | `404` |

### Prisma Query & Filter Operators ที่ใช้บ่อย
* **String:** `{ contains: text }`, `{ startsWith: text }`, `{ endsWith: text }`
* **Number / Date:** `{ gte: min, lte: max }`, `{ gt: x }`, `{ lt: x }`, `{ in: [...] }`, `{ notIn: [...] }`
* **ตรรกะผสม:** `where: { OR: [...], AND: [...], NOT: {...} }`
* **`include` vs `select`:** ห้ามใช้คู่กันในระดับเดียวกัน — ถ้าจะทำ Summary DTO ให้ใช้ `select` แล้วซ้อน `relation: { select: {...} }` ข้างใน
* **Pagination (`$transaction`):** ต้องส่ง **`where` ตัวเดียวกัน** ให้ทั้ง `findMany({ where, skip, take, orderBy })` และ `count({ where })`

### จุดระวังของ Zod
* **ปฏิเสธฟิลด์เกิน:** ใช้ `z.strictObject({...})` (แทน `z.object` ซึ่งจะตัดทิ้งเงียบๆ)
* **Boolean ใน Query String:** ใช้ `z.enum(['true', 'false']).transform((v) => v === 'true')` *(ห้ามใช้ `z.coerce.boolean()` เพราะ `"false"` จะกลายเป็น `true`)*
* **`priceSchema` (ดูตามโจทย์วันสอบ!):**
  * แบบรับ **String** (ตาม `common-schema.js` ในโปรเจกต์นี้): `priceSchema` (`"590.50"` → `Number`)
  * แบบรับ **JSON Number** (ทศนิยมไม่เกิน 2 ตำแหน่ง):
    ```js
    z.number().min(0.01).max(99999999.99).refine((v) => Number.isInteger(Math.round(v * 100)), 'At most 2 decimal places')
    ```
* **`PATCH` ห้ามส่ง `{}` ว่าง:** ใช้ `nonEmptyPatch(createSchema)` (`schema.partial().refine(...)`)

---

## 5. วิธีรันซ้อมและเทสในเครื่องตัวเอง

1. Import ฐานข้อมูล [database/init-bookstore.sql](./database/init-bookstore.sql) เข้า MySQL
2. คัดลอก [.env.example](./.env.example) เป็น `.env` แล้วแก้รหัสผ่าน MySQL
3. รันคำสั่ง:
   ```powershell
   npm install
   npx prisma generate
   npm run dev
   ```
4. เปิดอีก Terminal แล้วรันสคริปต์ตรวจคะแนน (100 คะแนน):
   ```powershell
   npm run test:exam
   ```
   *(หมายเหตุ: ถ้าต้องการรัน `npm run test:exam` ซ้ำ ให้ import `database/init-bookstore.sql` ใหม่ก่อนทุกครั้ง เพราะชุดเทสจะลบ Author #6 ด้วย)*
