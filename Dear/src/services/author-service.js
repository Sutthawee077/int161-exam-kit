// src/services/author-service.js
import { prisma } from '../configs/prisma-client.js';
import { AppError } from '../middlewares/error-handler.js';

export async function getAllAuthors(query) {
  const { name, isActive } = query;
  const where = {};

  if (name !== undefined) {
    where.name = { contains: name };
  }
  if (isActive !== undefined) {
    where.isActive = isActive;
  }

  return await prisma.authors.findMany({
    where,
    orderBy: { id: 'asc' },
  });
}

export async function getAuthorById(id) {
  const row = await prisma.authors.findUnique({
    where: { id },
    include: {
      books: {
        select: {
          id: true,
          isbn: true,
          title: true,
          price: true,
          status: true,
        },
        orderBy: { id: 'asc' },
      },
    },
  });

  if (!row) {
    throw new AppError(404, `Author with id ${id} was not found`);
  }

  return row;
}

export async function deleteAuthor(id) {
  return await prisma.authors.delete({
    where: { id },
  });
}
