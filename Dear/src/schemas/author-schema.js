// src/schemas/author-schema.js
import { z } from 'zod';
import { text, booleanQuery } from './common-schema.js';

export const authorQuerySchema = z.strictObject({
  name: text(100).optional(),
  isActive: booleanQuery.optional(),
});
