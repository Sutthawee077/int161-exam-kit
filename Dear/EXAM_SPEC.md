# 📝 ข้อสอบปฏิบัติการปลายภาค (จำลองตาม Template อาจารย์ `final-exam-for-6812346789`)

## ข้อมูลทั่วไป
* **Stack:** Express 5 (ESM) + Prisma 7 (`@prisma/adapter-mariadb`) + Zod 4
* **ไฟล์เริ่มต้น (Entry File):** `src/app-for-6812346789.js` *(รันด้วย `npm run dev`)*
* **Base URL:** `http://localhost:3000/api/6812346789` *(Static Path ห้ามใช้ `/:studentId`)*
* **ฐานข้อมูล:** `bookstore_exam` (`database/init-bookstore.sql` — 6 authors, 25 books)

---

## ⚠️ ภารกิจแก้บั๊ก/เก็บงานใน Template อาจารย์ (Phase 1 — ห้ามข้าม!)
เหมือนในห้องสอบจริง Template ที่แจกมาจะมีของพร้อมใช้เกือบหมด แต่ซ่อนจุดที่ต้องแก้ไว้ 4 จุด:
1. **`src/app-for-6812346789.js`**: Import และ mount `authorRoute`, `bookRoute` ใต้ `/api/6812346789/...` และ **วาง `app.use(errorHandler)` ไว้ท้ายสุด**
2. **`src/routes/api-response.js`**:
   * เช็คบั๊ก `hasNextPage: page >= totalPages` (มันกลับด้าน! ต้องเป็น `page < totalPages`)
   * เช็คชื่อตัวแปร `size` vs `limit` ให้สอดคล้องกับ `paginationFields` ใน `common-schema.js`
3. **`src/middlewares/error-handler.js`**:
   * ดัก Malformed JSON (`err.type === 'entity.parse.failed'`) → คืน `400` พร้อม `code: 'INVALID_JSON'`
   * กรณี Error `500` ห้ามส่ง `err.message` ดิบออกไป
4. **`prisma/schema.prisma`**: ใช้ไฟล์ที่คุณแก้เป็น `camelCase` + `@map(...)` ไว้แล้วได้เลย และรัน `npx prisma generate`

---

## 1. มาตรฐาน JSON Response (ตรงกับไฟล์ Template อาจารย์)

### สำเร็จ (ทั่วไป — จาก `api-response.js`)
```json
{
  "success": true,
  "data": { ... }
}
```

### สำเร็จ (แบบ Pagination — จาก `api-response.js`)
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "size": 10,
    "total": 25,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "timestamp": "2026-12-07T06:00:00.000Z"
}
```

### Validation Error (`400` — จาก `validate.js` ของอาจารย์)
```json
{
  "success": false,
  "code": "VALIDATION_FAILED",
  "errors": [
    { "field": "body.price", "message": "..." }
  ]
}
```

### Error ทั่วไป (`400`, `404`, `409`, `500` — จาก `error-handler.js` ของอาจารย์)
```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Book with id 9999 was not found"
  },
  "timestamp": "2026-12-07T06:00:00.000Z"
}
```

---

## 2. รายการ Endpoints ที่ต้องพัฒนา (100 คะแนน)

### A. Authors API (20 คะแนน)

#### 1) `GET /api/6812346789/authors` (8 คะแนน)
* **Query Params (`z.strictObject` — ห้ามมี key แปลกปลอม):**
  * `name`: `text(100).optional()` (`contains`)
  * `isActive`: `booleanQuery.optional()` (`'true'` | `'false'`)
* เรียงตาม `id ASC`, คืน `200 OK`

#### 2) `GET /api/6812346789/authors/:id` (6 คะแนน)
* `validate({ params: idParamsSchema })`
* ดึงผู้แต่ง **พร้อม Relation `books`** (เรียง `id ASC`) โดยเลือกเฉพาะ `{ id, isbn, title, price, status }`
* ไม่พบคืน `404 NOT_FOUND` (`throw new AppError(404, ...)`)

#### 3) `DELETE /api/6812346789/authors/:id` (6 คะแนน)
* `validate({ params: idParamsSchema })`
* สำเร็จคืน `204 No Content` (ไม่มี body)
* ไม่พบ → `404 NOT_FOUND` (`P2025`), มีหนังสือผูกอยู่ → `409 RELATION_CONFLICT` (`P2003`)

---

### B. Books API — Pagination, Filtering, Sorting & Relations (45 คะแนน)

#### 4) `GET /api/6812346789/books` (35 คะแนน)
* **Query Params (`z.strictObject` + `...paginationFields`):**
  * `page`: default `1` (จาก `paginationFields`)
  * `limit`: default `10`, max `50` (จาก `paginationFields`)
  * `authorId`: `idSchema.optional()` (exact match)
  * `title`: `text(100, 2).optional()` (`contains`)
  * `category`: `z.enum(['PROGRAMMING', 'DATABASE', 'NETWORK', 'AI', 'DESIGN']).optional()`
  * `minPrice` & `maxPrice`: `priceSchema.optional()`
    * **`.refine()`:** ต้องส่งมา **คู่กันทั้ง 2 ตัว** หรือ **ไม่ส่งเลย** (ส่งแค่ตัวเดียวคืน `400`)
    * **`.transform()`:** ถ้า `minPrice > maxPrice` ให้ **สลับค่ากันอัตโนมัติ** (เหมือน `sample-zod-schema.js` ของอาจารย์!)
  * `sortBy`: `z.enum(['id', 'price', 'title']).default('id')`
  * `order`: `z.enum(['asc', 'desc']).default('asc')`
* **Summary DTO (Prisma `select`):**
  ```json
  {
    "id": "1",
    "isbn": "978-0132350884",
    "title": "Clean Code",
    "category": "PROGRAMMING",
    "price": "1250",
    "status": "AVAILABLE",
    "author": {
      "id": "1",
      "name": "Robert C. Martin"
    }
  }
  ```
* ใช้ `prisma.$transaction([findMany, count])` โดยส่ง `where` ตัวเดียวกันทั้งคู่

#### 5) `GET /api/6812346789/books/:id` (10 คะแนน)
* `validate({ params: idParamsSchema })`
* **Detail DTO:** ข้อมูลหนังสือครบทุกฟิลด์ + `include: { author: { select: { id: true, name: true, country: true } } }`
* ไม่พบคืน `404 NOT_FOUND`

---

### C. Books API — CRUD, Validation & Exception Handling (35 คะแนน)

*(ทุกเส้น Write: `POST`, `PUT`, `PATCH` ให้ใส่ `requireJson` middleware ก่อน `validate` เพื่อคืน `415 UNSUPPORTED_MEDIA_TYPE` เมื่อไม่ส่ง `Content-Type: application/json`)*

#### 6) `POST /api/6812346789/books` (15 คะแนน)
* **Request Body (`z.strictObject` — ใช้ helper จาก `common-schema.js`):**
  | Field | Schema | Required | เงื่อนไข |
  | :--- | :--- | :---: | :--- |
  | `isbn` | `text(30, 10).regex(/^[A-Z0-9-]+$/)` | ใช่ | trim, ยาว 10–30 |
  | `title` | `text(150)` | ใช่ | trim, ยาว 1–150 |
  | `authorId` | `idSchema` | ใช่ | จำนวนเต็มบวก (string หรือ number) |
  | `category` | `z.enum([...])` | ใช่ | `PROGRAMMING` \| `DATABASE` \| `NETWORK` \| `AI` \| `DESIGN` |
  | `price` | `priceSchema` | ใช่ | string decimal ตาม `common-schema.js` เช่น `"590.50"` |
  | `pages` | `z.number().int().min(1).max(10000)` | ใช่ | integer `1`–`10000` |
  | `stock` | `z.number().int().min(0).max(100000).optional()` | ไม่ | integer `>= 0` |
  | `status` | `z.enum(['AVAILABLE','OUT_OF_STOCK','DISCONTINUED']).optional()` | ไม่ | enum |
  | `publishedDate` | `dateSchema.nullable().optional()` | ไม่ | `YYYY-MM-DD` (ปี 2000–ปัจจุบัน) |
* สำเร็จคืน `201 Created` (`apiResponse(res, created, null, 201)`)
* `isbn` ซ้ำ → `409 UNIQUE_CONFLICT` (`P2002`)
* `authorId` ไม่มีใน `authors` → `409 RELATION_CONFLICT` (`P2003`)

#### 7) `PUT /api/6812346789/books/:id` (8 คะแนน)
* `requireJson`, `validate({ params: idParamsSchema, body: bookCreateSchema })`
* สำเร็จคืน `200 OK`, ไม่พบ → `404 NOT_FOUND` (`P2025`)

#### 8) `PATCH /api/6812346789/books/:id` (6 คะแนน)
* `requireJson`, `validate({ params: idParamsSchema, body: nonEmptyPatch(bookCreateSchema) })`
* ส่ง `{}` ว่าง → `400 VALIDATION_FAILED`, สำเร็จคืน `200 OK`

#### 9) `DELETE /api/6812346789/books/:id` (6 คะแนน)
* `validate({ params: idParamsSchema })`
* สำเร็จคืน `204 No Content` (ไม่มี body), ไม่พบ → `404 NOT_FOUND` (`P2025`)

---

## 3. วิธีรันตรวจคะแนนอัตโนมัติ
```powershell
# Terminal 1: สตาร์ทเซิร์ฟเวอร์
npm run dev

# Terminal 2: รันตรวจ 100 คะแนน
npm run test:exam
```
*(หากต้องการรันเทสซ้ำหลายรอบ ให้ import `database/init-bookstore.sql` ใหม่ก่อนทุกครั้ง)*
