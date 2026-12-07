// src/middlewares/error-handler.js
import httpStatus from 'http-status';

// Error.stackTraceLimit = 1; // เปิดใช้ได้ถ้าต้องการตัด stack trace เหลือบรรทัดเดียว
export class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = httpStatus[statusCode]
      .toUpperCase()
      .replaceAll(' ', '_');
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (err, req, res, next) => {
  console.log(err);

  // ดัก Malformed JSON (400)
  if (err.type === 'entity.parse.failed') {
    err.statusCode = 400;
    err.errorCode = 'INVALID_JSON';
    err.message = 'Malformed JSON payload';
  }

  // ดัก Prisma Error Codes
  const mapped = {
    P2002: [409, 'UNIQUE_CONFLICT'],
    P2003: [409, 'RELATION_CONFLICT'],
    P2025: [404, 'NOT_FOUND'],
  }[err.code];

  if (mapped) {
    err.statusCode = mapped[0];
    err.errorCode = mapped[1];
    err.message = err.message.trim().split('\n').pop().trim();
  }

  const statusCode = err.statusCode || 500;
  const errorCode = err.errorCode || 'INTERNAL_SERVER_ERROR';
  let message = err.message || 'An unexpected error occurred';

  // ซ่อนรายละเอียดเมื่อเป็น Error 500 (ป้องกันข้อมูลระบบ/DB รั่วไหล)
  if (statusCode === 500) {
    message = 'An unexpected error occurred';
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message: message,
    },
    timestamp: new Date().toISOString(),
  });
};
