// src/routes/api-response.js
import httpStatus from 'http-status';

export async function apiResponse(
  res,
  data,
  pagination = null,
  status = httpStatus.OK
) {
  return await (pagination
    ? paginate(res, data, pagination, status.valueOf())
    : success(res, data, status.valueOf()));
}

/**
 * ส่ง Success Response ทั่วไป
 */
async function success(res, data, statusCode) {
  return res.status(statusCode).json({
    success: true,
    data: data,
  });
}

/**
 * ส่ง Success Response สำหรับข้อมูลแบบ Paginated
 * (รองรับทั้ง size และ limit และใช้สูตร hasNextPage: page < totalPages)
 */
async function paginate(res, data, pagination, statusCode) {
  const { page, totalItems } = pagination;
  const pageSize = pagination.size ?? pagination.limit;
  const totalPages = Math.ceil(totalItems / pageSize);
  return res.status(statusCode).json({
    success: true,
    data,
    pagination: {
      page: page,
      size: pageSize,
      total: totalItems,
      totalPages: totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
    timestamp: new Date().toISOString(),
  });
}
