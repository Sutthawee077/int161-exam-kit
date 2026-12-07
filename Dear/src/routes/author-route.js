// src/routes/author-route.js
import express from 'express';
import * as service from '../services/author-service.js';
import { validate } from '../middlewares/validate.js';
import { idParamsSchema } from '../schemas/common-schema.js';
import { authorQuerySchema } from '../schemas/author-schema.js';
import { apiResponse } from './api-response.js';

const router = express.Router();

router.get('/', validate({ query: authorQuerySchema }), async (req, res) => {
  const authors = await service.getAllAuthors(res.locals.input.query);
  return apiResponse(res, authors);
});

router.get('/:id', validate({ params: idParamsSchema }), async (req, res) => {
  const { id } = res.locals.input.params;
  const author = await service.getAuthorById(id);
  return apiResponse(res, author);
});

router.delete('/:id', validate({ params: idParamsSchema }), async (req, res) => {
  const { id } = res.locals.input.params;
  await service.deleteAuthor(id);
  return res.status(204).end();
});

export default router;
