# คู่มือรวม Built-in Validations & Modifiers ของ Zod (ฉบับสมบูรณ์)

เอกสารนี้รวบรวม **Data Types**, **Built-in Validations** และ **Modifiers** ทั้งหมดของ **Zod** พร้อมคำอธิบายภาษาไทยและจุดที่ควรระวังเมื่อใช้งานร่วมกับ **Express.js + Prisma**

---

## 1. Primitive Types (ชนิดข้อมูลพื้นฐาน)

การประกาศชนิดข้อมูลพื้นฐานก่อนใส่เงื่อนไข (Validation) ต่อท้าย:

| คำสั่ง Zod | TypeScript Type | คำอธิบาย |
| :--- | :--- | :--- |
| `z.string()` | `string` | ข้อความตัวอักษร |
| `z.number()` | `number` | ตัวเลข (ทั้งจำนวนเต็มและทศนิยม ไม่รวม `NaN`) |
| `z.bigint()` | `bigint` | ตัวเลขขนาดใหญ่ (`BigInt` ใน Prisma) |
| `z.boolean()` | `boolean` | ค่าความจริง (`true` / `false`) |
| `z.date()` | `Date` | อ็อบเจกต์ `Date` ของ JavaScript |
| `z.symbol()` | `symbol` | ค่า `Symbol` |
| `z.undefined()` | `undefined` | ค่า `undefined` เท่านั้น |
| `z.null()` | `null` | ค่า `null` เท่านั้น |
| `z.void()` | `void` | ยอมรับ `undefined` (มักใช้เช็ค Return type ของฟังก์ชัน) |
| `z.any()` | `any` | ยอมรับทุกค่า (ปิดการเช็ค Type) |
| `z.unknown()` | `unknown` | ยอมรับทุกค่า แต่บังคับให้เช็ค Type ก่อนนำไปใช้ต่อ |
| `z.never()` | `never` | ไม่ยอมรับค่าใดๆ เลย |

---

## 2. Type Coercion (`z.coerce`) — ตัวแปลงชนิดข้อมูลอัตโนมัติ

> [!TIP]
> สำคัญมากสำหรับ **Express.js** เพราะค่าจาก `req.params` และ `req.query` จะเป็น `string` เสมอ การใช้ `z.coerce` จะช่วยแปลงค่าก่อนตรวจเช็คเงื่อนไข

| คำสั่ง Zod | การทำงานเบื้องหลัง | ตัวอย่างการใช้งานจริงใน Express + Prisma |
| :--- | :--- | :--- |
| `z.coerce.string()` | `String(input)` | แปลงค่าทุกชนิดให้เป็นข้อความ |
| `z.coerce.number()` | `Number(input)` | แปลง `req.params.id` (`"12"`) หรือ `req.query.page` (`"1"`) เป็น `number` เพื่อส่งเข้า Prisma |
| `z.coerce.boolean()` | `Boolean(input)` | แปลงค่าเป็น `boolean` (ระวัง: `"false"` จะกลายเป็น `true` เพราะเป็น non-empty string) |
| `z.coerce.bigint()` | `BigInt(input)` | แปลงข้อความตัวเลขเป็น `BigInt` |
| `z.coerce.date()` | `new Date(input)` | แปลง ISO String เช่น `"2026-11-14T00:00:00Z"` จาก JSON body ให้กลายเป็น `Date` object สำหรับ Prisma `DateTime` |

---

## 3. String Validations & Transformations (`z.string()`)

### 3.1 การตรวจสอบความยาวและข้อความ (Length & Content Checks)

| Method | คำอธิบาย | ตัวอย่าง |
| :--- | :--- | :--- |
| `.min(n, msg?)` | ความยาวตัวอักษร **อย่างน้อย** `n` ตัว (ถ้าเช็คห้ามว่างให้ใช้ `.min(1)`) | `z.string().min(1, "กรุณากรอกข้อมูล")` |
| `.max(n, msg?)` | ความยาวตัวอักษร **ไม่เกิน** `n` ตัว (ควรตั้งให้ตรงกับ `@db.VarChar(n)` ใน Prisma) | `z.string().max(255)` |
| `.length(n, msg?)` | ความยาวตัวอักษร **เท่ากับ** `n` ตัวเป๊ะๆ | `z.string().length(13)` (เช่น เลขบัตรประชาชน) |
| `.regex(re, msg?)` | ต้องตรงกับรูปแบบ Regular Expression ที่กำหนด | `z.string().regex(/^[0-9]+$/)` |
| `.includes(str, msg?)` | ต้องมีคำว่า `str` อยู่ในข้อความ | `z.string().includes("@")` |
| `.startsWith(str, msg?)` | ต้องขึ้นต้นด้วยคำว่า `str` | `z.string().startsWith("https://")` |
| `.endsWith(str, msg?)` | ต้องลงท้ายด้วยคำว่า `str` | `z.string().endsWith(".com")` |

### 3.2 การตรวจสอบรูปแบบมาตรฐาน (Built-in Format Validators)

| Method | คำอธิบาย |
| :--- | :--- |
| `.email()` | ตรวจสอบรูปแบบอีเมล |
| `.url()` | ตรวจสอบรูปแบบ URL (เช่น `https://example.com`) |
| `.uuid()` | ตรวจสอบรูปแบบ UUID (ตรงกับ `@default(uuid())` ใน Prisma) |
| `.cuid()` | ตรวจสอบรูปแบบ CUID (ตรงกับ `@default(cuid())` ใน Prisma) |
| `.cuid2()` | ตรวจสอบรูปแบบ CUID2 |
| `.ulid()` | ตรวจสอบรูปแบบ ULID |
| `.nanoid()` | ตรวจสอบรูปแบบ Nano ID |
| `.ip()` | ตรวจสอบ IP Address (ทั้ง IPv4 และ IPv6 หรือกำหนด `{ version: "v4" }`) |
| `.cidr()` | ตรวจสอบรูปแบบ IP Range (CIDR notation เช่น `192.168.0.0/24`) |
| `.datetime()` | ตรวจสอบข้อความวันเวลาแบบ ISO 8601 (เช่น `2026-11-14T08:00:00Z`) |
| `.date()` | ตรวจสอบข้อความวันที่แบบ ISO (`YYYY-MM-DD`) |
| `.time()` | ตรวจสอบข้อความเวลาแบบ ISO (`HH:MM:SS`) |
| `.duration()` | ตรวจสอบระยะเวลาตามมาตรฐาน ISO 8601 (เช่น `P3Y6M4DT12H30M5S`) |
| `.base64()` | ตรวจสอบข้อความที่เข้ารหัสแบบ Base64 |
| `.base64url()` | ตรวจสอบข้อความที่เข้ารหัสแบบ Base64URL |
| `.jwt()` | ตรวจสอบว่าเป็นรูปแบบ JSON Web Token (JWT) ที่ถูกต้อง |
| `.emoji()` | ตรวจสอบว่าเป็นตัวอักษร Emoji เท่านั้น |

### 3.3 การจัดรูปแบบข้อความอัตโนมัติ (String Modifiers / Transforms)

| Method | คำอธิบาย |
| :--- | :--- |
| `.trim()` | ตัดช่องว่าง (Whitespace) ด้านหน้าและด้านหลังออกอัตโนมัติ |
| `.toLowerCase()` | แปลงตัวอักษรทั้งหมดเป็นตัวพิมพ์เล็กอัตโนมัติ (นิยมใช้กับ `email` ก่อนบันทึกเข้า Prisma) |
| `.toUpperCase()` | แปลงตัวอักษรทั้งหมดเป็นตัวพิมพ์ใหญ่อัตโนมัติ (นิยมใช้กับรหัสคูปอง/รหัสสินค้า) |

---

## 4. Number Validations (`z.number()`)

| Method | คำอธิบาย | ความหมายทางคณิตศาสตร์ |
| :--- | :--- | :--- |
| `.gt(n)` | ต้อง **มากกว่า** `n` | `> n` |
| `.gte(n)` หรือ `.min(n)` | ต้อง **มากกว่าหรือเท่ากับ** `n` | `>= n` |
| `.lt(n)` | ต้อง **น้อยกว่า** `n` | `< n` |
| `.lte(n)` หรือ `.max(n)` | ต้อง **น้อยกว่าหรือเท่ากับ** `n` | `<= n` |
| `.int()` | ต้องเป็น **จำนวนเต็ม** เท่านั้น (ตรงกับ `Int` ใน Prisma) | ไม่มีทศนิยม |
| `.positive()` | ต้องเป็นจำนวนบวก | `> 0` |
| `.nonnegative()` | ต้องไม่เป็นจำนวนลบ (เป็น 0 หรือบวกได้) | `>= 0` |
| `.negative()` | ต้องเป็นจำนวนลบ | `< 0` |
| `.nonpositive()` | ต้องเป็น 0 หรือจำนวนลบ | `<= 0` |
| `.multipleOf(n)` หรือ `.step(n)` | ต้องหารด้วย `n` ลงตัว | เช่น `.multipleOf(5)` รับค่า 5, 10, 15 |
| `.finite()` | ต้องไม่ใช่ `Infinity` หรือ `-Infinity` | ค่าตัวเลขปกติ |
| `.safe()` | ต้องอยู่ในช่วง `Number.MIN_SAFE_INTEGER` ถึง `Number.MAX_SAFE_INTEGER` | ป้องกันเลขล้นใน JS |

---

## 5. Date Validations (`z.date()`)

| Method | คำอธิบาย | ตัวอย่าง |
| :--- | :--- | :--- |
| `.min(minDate, msg?)` | วันที่ต้อง **เกิดหลังหรือตรงกับ** `minDate` | `z.coerce.date().min(new Date("1900-01-01"))` |
| `.max(maxDate, msg?)` | วันที่ต้อง **เกิดก่อนหรือตรงกับ** `maxDate` | `z.coerce.date().max(new Date(), "วันเกิดต้องไม่อยู่ในอนาคต")` |

---

## 6. Literal, Enum & NativeEnum

ใช้สำหรับจำกัดค่าให้ตรงกับตัวเลือกที่กำหนด (เข้าคู่กับ `enum` ใน `schema.prisma`):

| คำสั่ง Zod | คำอธิบาย | ตัวอย่าง |
| :--- | :--- | :--- |
| `z.literal(value)` | ต้องมีค่าตรงกับ `value` เป๊ะๆ เท่านั้น | `z.literal(true)`, `z.literal("ACTIVE")` |
| `z.enum([...])` | ต้องเป็นหนึ่งในค่า String ที่อยู่ใน Array | `z.enum(["USER", "ADMIN", "MODERATOR"])` |
| `z.nativeEnum(EnumObj)` | ใช้คู่กับ TypeScript `enum` หรือ **Enum ที่ import มาจาก `@prisma/client`** | `import { Role } from '@prisma/client';`<br>`z.nativeEnum(Role)` |

---

## 7. Object Schemas & Modifiers (`z.object({...})`)

เมื่อใช้ `z.object()` เพื่อตรวจ `req.body` จะมี Modifiers สำหรับจัดการโครงสร้างและฟิลด์ของ Object ดังนี้:

| Method | คำอธิบาย |
| :--- | :--- |
| `.strip()` *(ค่าเริ่มต้น)* | **ตัดฟิลด์ที่ไม่ได้ประกาศใน Schema ทิ้งอัตโนมัติ** (ป้องกัน Mass-Assignment เวลาส่งเข้า Prisma) |
| `.strict()` | หากมีฟิลด์แปลกปลอมส่งเข้ามา (ไม่ได้อยู่ใน Schema) จะ **Throw Error ทันที** |
| `.passthrough()` | ยอมให้ฟิลด์แปลกปลอมที่ไม่ได้อยู่ใน Schema ผ่านต่อไปได้โดยไม่ตัดทิ้ง |
| `.catchall(schema)` | บังคับให้ฟิลด์อื่นๆ ที่ไม่ได้ระบุชื่อ ต้องผ่าน `schema` ที่กำหนด |
| `.partial()` | เปลี่ยนทุกฟิลด์ใน Object ให้เป็น `.optional()` (เหมาะมากเวลาทำ `PATCH` / Update ใน Prisma!) |
| `.partial({ key: true })` | เปลี่ยนเฉพาะฟิลด์ที่ระบุให้เป็น `.optional()` |
| `.deepPartial()` | เปลี่ยนทุกฟิลด์รวมถึง Object ซ้อนด้านในให้เป็น `.optional()` ทั้งหมด |
| `.required()` | บังคับให้ทุกฟิลด์ที่เคยเป็น `.optional()` กลับมาเป็นฟิลด์บังคับกรอก |
| `.pick({ key: true })` | เลือกมาเฉพาะฟิลด์ที่ต้องการจาก Schema เดิม (คล้าย `Pick<T, K>` ใน TS) |
| `.omit({ key: true })` | ตัดฟิลด์ที่ไม่ต้องการออกจาก Schema เดิม เช่น ตัด `id`, `createdAt` ออก (คล้าย `Omit<T, K>` ใน TS) |
| `.extend({ ... })` | เพิ่มฟิลด์ใหม่ หรือเขียนทับฟิลด์เดิมใน Object Schema |
| `.merge(otherObject)` | รวม 2 Object Schema เข้าด้วยกัน |
| `.keyof()` | ดึงรายชื่อ Key ทั้งหมดใน Object ออกมาเป็น `ZodEnum` |

---

## 8. Array, Tuple, Set, Map & Record

### 8.1 Array (`z.array(schema)` หรือ `schema.array()`)

| Method | คำอธิบาย | ตัวอย่าง |
| :--- | :--- | :--- |
| `.min(n)` | ต้องมีสมาชิกใน Array **อย่างน้อย** `n` ตัว | `z.string().array().min(1)` |
| `.max(n)` | ต้องมีสมาชิกใน Array **ไม่เกิน** `n` ตัว | `z.string().array().max(10)` |
| `.length(n)` | ต้องมีสมาชิกใน Array **เท่ากับ** `n` ตัวพอดี | `z.number().array().length(2)` |
| `.nonempty()` | ห้ามเป็น Array ว่าง `[]` (มีอย่างน้อย 1 ตัว พร้อมการันตี Type `[T, ...T[]]`) | `z.string().array().nonempty()` |

### 8.2 โครงสร้างข้อมูลอื่นๆ (Collections)

| คำสั่ง Zod | คำอธิบาย | ตัวอย่าง |
| :--- | :--- | :--- |
| `z.tuple([s1, s2])` | Array ที่มีจำนวนสมาชิกและชนิดข้อมูลในแต่ละลำดับตายตัว | `z.tuple([z.number(), z.string()])` (เช่น พิกัด `[lat, lng]`) |
| `z.record(keySchema, valSchema)` | Object ที่ไม่ระบุชื่อฟิลด์ตายตัว (เหมือน `Record<K, V>` เหมาะกับฟิลด์ `Json` ใน Prisma) | `z.record(z.string(), z.any())` |
| `z.map(keySchema, valSchema)` | ตรวจสอบ JavaScript `Map` | `z.map(z.string(), z.number())` |
| `z.set(valSchema)` | ตรวจสอบ JavaScript `Set` (ใช้ `.min()`, `.max()`, `.nonempty()`, `.size()` ได้) | `z.set(z.number()).min(1)` |

---

## 9. Union, Intersection & Discriminated Union

ใช้สำหรับการทำเงื่อนไขแบบ **"หรือ (OR)"** และ **"และ (AND)"**:

| คำสั่ง Zod | คำอธิบาย | ตัวอย่าง |
| :--- | :--- | :--- |
| `z.union([s1, s2])` หรือ `s1.or(s2)` | ข้อมูลต้องตรงกับ Schema ตัวใดตัวหนึ่ง (`A \| B`) | `z.string().or(z.number())` |
| `z.discriminatedUnion(key, [...])` | Union ของ Object ที่แยกประเภทด้วยฟิลด์ `key` (ทำงานเร็วกว่า `z.union` มากและแสดง Error ชัดเจน) | `z.discriminatedUnion("type", [ emailLoginSchema, phoneLoginSchema ])` |
| `z.intersection(s1, s2)` หรือ `s1.and(s2)` | ข้อมูลต้องผ่านทั้ง 2 Schema (`A & B`) | `baseUser.and(adminPermissions)` |

---

## 10. Global Modifiers & Chaining Methods (ใช้ต่อท้าย Schema ได้ทุกชนิด!)

Modifiers เหล่านี้สามารถนำไปต่อท้าย Schema ชนิดใดก็ได้ (`z.string()`, `z.number()`, `z.object()`, ฯลฯ):

### 10.1 การจัดการค่าว่างและค่าเริ่มต้น (Nullability & Defaults)

> [!IMPORTANT]
> ใน **Prisma** ฟิลด์ที่มีเครื่องหมาย `?` (เช่น `bio String?`) จะรับและคืนค่าเป็น `string | null` (ส่วนเวลาสร้างข้อมูลสามารถละไว้เป็น `undefined` ได้) ดังนั้นการเข้าใจความต่างของ `.optional()`, `.nullable()` และ `.nullish()` จึงสำคัญมาก

| Modifier | Type ที่ได้ | คำอธิบาย |
| :--- | :--- | :--- |
| `.optional()` | `T \| undefined` | ยอมให้ไม่ต้องส่งฟิลด์นี้มา (ค่าเป็น `undefined` ได้ แต่ถ้าส่ง `null` มาจะ Error) |
| `.nullable()` | `T \| null` | ยอมให้ส่งค่า `null` มาได้ (แต่ต้องมีฟิลด์นี้ หากเป็น `undefined` จะ Error) |
| `.nullish()` | `T \| null \| undefined` | ยอมรับทั้ง `null` และ `undefined` (**แนะนำให้ใช้กับฟิลด์ `?` ของ Prisma เวลาทำ Update/Create**) |
| `.default(val)` | `T` | หากส่ง `undefined` เข้ามา จะใส่ค่าเริ่มต้น `val` ให้อัตโนมัติ (สามารถใส่เป็นฟังก์ชันเช่น `.default(() => new Date())` ได้) |
| `.catch(val)` | `T` | หากข้อมูล **Validate ไม่ผ่าน** แทนที่จะโยน Error จะคืนค่าสำรอง `val` แทน |

### 10.2 การดัดแปลงค่าและเขียนเงื่อนไขกำหนดเอง (Custom Validation & Transformation)

| Modifier | คำอธิบาย | ตัวอย่างการใช้งาน |
| :--- | :--- | :--- |
| `.refine(fn, options)` | เขียนเงื่อนไขตรวจสอบเองด้วยฟังก์ชันที่คืนค่า `boolean` (รองรับ `async/await` เช่น เช็คใน Prisma ว่ามีข้อมูลอยู่จริงไหม) | `z.string().refine((val) => val !== "admin", { message: "ห้ามใช้ชื่อนี้" })` |
| `.superRefine((val, ctx) => ...)` | เหมือน `.refine()` แต่ขั้นสูงกว่า สามารถโยน Error ได้หลายจุดพร้อมกัน และกำหนดรหัส Error เองได้ | ใช้ตรวจฟอร์มที่มีความสัมพันธ์กันหลายฟิลด์ซับซ้อน |
| `.transform(fn)` | แปลงค่าหลังจากที่ Validate ผ่านแล้ว ให้กลายเป็นค่าใหม่หรือชนิดข้อมูลใหม่ | `z.string().transform((val) => val.split(","))` (แปลง `"a,b,c"` เป็น `["a", "b", "c"]`) |
| `.pipe(targetSchema)` | ส่งผลลัพธ์ที่ได้จาก `.transform()` ไปตรวจเช็คต่อในอีก Schema หนึ่ง | `z.string().transform((v) => v.length).pipe(z.number().min(5))` |
| `z.preprocess(fn, schema)` | แปลงค่า **ก่อน** ส่งเข้า Schema หลัก (ปัจจุบันนิยมใช้ `z.coerce` หรือ `.pipe()` แทน) | `z.preprocess((v) => String(v).trim(), z.string())` |

### 10.3 อื่นๆ (Metadata & Type Modifiers)

| Modifier | คำอธิบาย |
| :--- | :--- |
| `.readonly()` | ล็อกผลลัพธ์ที่ได้จากการ Parse ด้วย `Object.freeze()` และได้ Type เป็น `Readonly<T>` |
| `.brand<"Name">()` | สร้าง Nominal/Branded Type ใน TypeScript เพื่อป้องกันการนำ Type ที่มีโครงสร้างเหมือนกันมาปนกัน (เช่น `UserId` กับ `PostId`) |
| `.describe("text")` | แนบคำอธิบายกำกับไว้ใน Schema (มีประโยชน์มากเมื่อใช้ร่วมกับไลบรารีแปลง Zod เป็น OpenAPI/Swagger หรือ AI Structured Outputs) |
| `z.lazy(() => schema)` | ใช้สำหรับสร้าง Recursive Schema (เช่น โครงสร้าง Category ที่มี `subcategories` ซ้อนตัวเองใน Prisma) |  
   
   
---
end.