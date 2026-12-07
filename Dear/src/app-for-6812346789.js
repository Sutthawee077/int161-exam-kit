import 'dotenv/config';
import express from 'express';
import authorRoute from './routes/author-route.js';
import bookRoute from './routes/book-route.js';
import { errorHandler } from './middlewares/error-handler.js';

const STUDENT_ID = '6812346789';
const PORT = Number(process.env.PORT) || 3000;

const app = express();

// JSON body parser
app.use(express.json());

// แปลง BigInt เป็น string อัตโนมัติเวลาส่ง JSON (กัน Error: Do not know how to serialize a BigInt)
app.set('json replacer', (key, value) =>
  typeof value === 'bigint' ? value.toString() : value
);

// Request logger
app.use((req, res, next) => {
  res.on('close', () => {
    console.log('REQUEST METHOD:', req.method);
    console.log('REQUEST PATH:', req.path);
  });
  next();
});

// Health check สำหรับตรวจสอบสถานะเซิร์ฟเวอร์
app.get(`/api/${STUDENT_ID}/health`, (req, res) => {
  res.json({
    success: true,
    data: { status: 'ok', studentId: STUDENT_ID },
  });
});

// Mount routes ใต้ Static Student ID Base Path
app.use(`/api/${STUDENT_ID}/authors`, authorRoute);
app.use(`/api/${STUDENT_ID}/books`, bookRoute);

// Global Error Handler (ต้องวางไว้ท้ายสุดหลังทุก route)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Final Exam API for ${STUDENT_ID} listening on port ${PORT}`);
  console.log('----------------------------------------------');
});
