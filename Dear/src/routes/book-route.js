// src/routes/book-route.js
import express from 'express';
import * as service from '../services/book-service.js';
import { validate, requireJson } from '../middlewares/validate.js';
import { idParamsSchema } from '../schemas/common-schema.js';
import {
  bookQuerySchema,
  bookCreateSchema,
  bookPatchSchema,
} from '../schemas/book-schema.js';
import { apiResponse } from './api-response.js';

const router = express.Router();

router.get('/', validate({ query: bookQuerySchema }), async (req, res) => {
  const query = res.locals.input.query;
  const [books, totalItems] = await service.getAllBooks(query);
  return apiResponse(res, books, {
    page: query.page,
    size: query.limit,
    totalItems,
  });
});

router.get('/:id', validate({ params: idParamsSchema }), async (req, res) => {
  const { id } = res.locals.input.params;
  const book = await service.getBookById(id);
  return apiResponse(res, book);
});

router.post(
  '/',
  requireJson,
  validate({ body: bookCreateSchema }),
  async (req, res) => {
    const created = await service.createBook(res.locals.input.body);
    return apiResponse(res, created, null, 201);
  }
);

router.put(
  '/:id',
  requireJson,
  validate({ params: idParamsSchema, body: bookCreateSchema }),
  async (req, res) => {
    const { id } = res.locals.input.params;
    const updated = await service.updateBook(id, res.locals.input.body);
    return apiResponse(res, updated);
  }
);

router.patch(
  '/:id',
  requireJson,
  validate({ params: idParamsSchema, body: bookPatchSchema }),
  async (req, res) => {
    const { id } = res.locals.input.params;
    const updated = await service.updateBook(id, res.locals.input.body);
    return apiResponse(res, updated);
  }
);

router.delete('/:id', validate({ params: idParamsSchema }), async (req, res) => {
  const { id } = res.locals.input.params;
  await service.deleteBook(id);
  return res.status(204).end();
});

export default router;