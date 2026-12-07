// src/schemas/book-schema.js
import { z } from 'zod';
import {
  idSchema,
  text,
  priceSchema,
  dateSchema,
  paginationFields,
  nonEmptyPatch,
} from './common-schema.js';

const CATEGORIES = ['PROGRAMMING', 'DATABASE', 'NETWORK', 'AI', 'DESIGN'];
const STATUSES = ['AVAILABLE', 'OUT_OF_STOCK', 'DISCONTINUED'];

export const bookCreateSchema = z.strictObject({
  isbn: text(30, 10).regex(/^[A-Z0-9-]+$/, 'Invalid ISBN format'),
  title: text(150),
  authorId: idSchema,
  category: z.enum(CATEGORIES),
  price: priceSchema,
  pages: z.number().int().min(1).max(10000),
  stock: z.number().int().min(0).max(100000).optional(),
  status: z.enum(STATUSES).optional(),
  publishedDate: dateSchema.nullable().optional(),
});

export const bookPatchSchema = nonEmptyPatch(bookCreateSchema);

export const bookQuerySchema = z
  .strictObject({
    authorId: idSchema.optional(),
    title: text(100, 2).optional(),
    category: z.enum(CATEGORIES).optional(),
    minPrice: priceSchema.optional(),
    maxPrice: priceSchema.optional(),
    sortBy: z.enum(['id', 'price', 'title']).default('id'),
    order: z.enum(['asc', 'desc']).default('asc'),
    ...paginationFields,
  })
  .refine(
    (query) => (query.minPrice !== undefined) === (query.maxPrice !== undefined),
    {
      message: 'Provide both minPrice and maxPrice, or neither',
      path: ['minPrice'],
    }
  )
  .transform((query) => {
    const { minPrice, maxPrice } = query;
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      return { ...query, minPrice: maxPrice, maxPrice: minPrice };
    }
    return query;
  });
