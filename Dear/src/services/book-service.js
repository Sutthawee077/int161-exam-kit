// src/services/book-service.js
import { prisma } from '../configs/prisma-client.js';
import { AppError } from '../middlewares/error-handler.js';

const authorDetailInclude = {
  author: {
    select: { id: true, name: true, country: true },
  },
};

export async function getAllBooks(query) {
  const {
    page,
    limit,
    authorId,
    title,
    category,
    minPrice,
    maxPrice,
    sortBy,
    order,
  } = query;

  const where = {};
  if (authorId !== undefined) where.authorId = authorId;
  if (category !== undefined) where.category = category;
  if (title !== undefined) where.title = { contains: title };
  if (minPrice !== undefined && maxPrice !== undefined) {
    where.price = { gte: minPrice, lte: maxPrice };
  }

  const skip = (page - 1) * limit;

  const [books, totalItems] = await prisma.$transaction([
    prisma.books.findMany({
      select: {
        id: true,
        isbn: true,
        title: true,
        category: true,
        price: true,
        status: true,
        author: {
          select: { id: true, name: true },
        },
      },
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: order },
    }),
    prisma.books.count({ where }),
  ]);

  return [books, totalItems];
}

export async function getBookById(id) {
  const row = await prisma.books.findUnique({
    where: { id },
    include: authorDetailInclude,
  });

  if (!row) {
    throw new AppError(404, `Book with id ${id} was not found`);
  }

  return row;
}

export async function createBook(data) {
  return await prisma.books.create({
    data,
    include: authorDetailInclude,
  });
}

export async function updateBook(id, data) {
  return await prisma.books.update({
    where: { id },
    data,
    include: authorDetailInclude,
  });
}

export async function deleteBook(id) {
  return await prisma.books.delete({
    where: { id },
  });
}
