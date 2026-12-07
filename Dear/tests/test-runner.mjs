// tests/test-runner.mjs
// Run with: npm run test:exam
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000/api/6812346789';

let earned = 0;
let totalPoints = 0;
const failures = [];

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const defaultHeaders =
    options.omitContentType
      ? {}
      : options.rawBody === undefined && options.body !== undefined
        ? { 'Content-Type': 'application/json' }
        : {};

  const res = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
    body:
      options.rawBody !== undefined
        ? options.rawBody
        : options.body !== undefined
          ? JSON.stringify(options.body)
          : undefined,
  });

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: res.status, text, json, headers: res.headers };
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function isValidationFailed(r) {
  return (
    r.status === 400 &&
    r.json?.success === false &&
    r.json?.code === 'VALIDATION_FAILED' &&
    Array.isArray(r.json?.errors)
  );
}

async function test(name, points, fn) {
  totalPoints += points;
  try {
    await fn();
    earned += points;
    console.log(`  [PASS] (+${points}/${points}) ${name}`);
  } catch (err) {
    failures.push({ name, points, reason: err.message });
    console.log(`  [FAIL] (0/${points}) ${name}`);
    console.log(`         -> ${err.message}`);
  }
}

async function run() {
  console.log(`\n============================================================`);
  console.log(`  INT161 Mock Final Exam (Template 6812346789) — Test Runner`);
  console.log(`  Target: ${BASE_URL}`);
  console.log(`============================================================\n`);

  try {
    const health = await request('/health');
    if (health.status !== 200) {
      throw new Error(`Health check returned status ${health.status}`);
    }
  } catch (err) {
    console.error(`Cannot reach server at ${BASE_URL}/health`);
    console.error(`Run "npm run dev" first. Error: ${err.message}`);
    process.exit(1);
  }

  console.log('--- Section A: Authors API (20 pts) ---');

  await test('GET /authors returns 6 authors ordered by id ASC', 3, async () => {
    const r = await request('/authors');
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.json?.success === true, 'Expected success: true');
    assert(Array.isArray(r.json.data) && r.json.data.length === 6, `Expected 6 authors, got ${r.json?.data?.length}`);
    assert(String(r.json.data[0].id) === '1' && r.json.data[0].name === 'Robert C. Martin', 'First author should be id 1');
    assert(r.json.data[0].isActive !== undefined, 'Expected camelCase field isActive');
  });

  await test('GET /authors?isActive=false filters boolean properly', 2, async () => {
    const r = await request('/authors?isActive=false');
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.json?.data?.length === 1, `Expected 1 inactive author (Don Norman), got ${r.json?.data?.length}`);
    assert(r.json.data[0].name === 'Don Norman', `Expected Don Norman, got ${r.json.data[0]?.name}`);
  });

  await test('GET /authors?name=Martin filters by contains', 2, async () => {
    const r = await request('/authors?name=Martin');
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.json?.data?.length === 2, `Expected 2 matching authors, got ${r.json?.data?.length}`);
  });

  await test('GET /authors?unknownKey=1 rejects unknown query param (400 VALIDATION_FAILED)', 1, async () => {
    const r = await request('/authors?unknownKey=1');
    assert(isValidationFailed(r), `Expected 400 VALIDATION_FAILED, got ${r.status} ${JSON.stringify(r.json)}`);
  });

  await test('GET /authors/1 returns author with nested books relation (Summary fields)', 4, async () => {
    const r = await request('/authors/1');
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.json?.data?.name === 'Robert C. Martin', 'Author name mismatch');
    const books = r.json?.data?.books;
    assert(Array.isArray(books) && books.length === 6, `Expected 6 books for author 1, got ${books?.length}`);
    const keys = Object.keys(books[0]).sort();
    assert(
      keys.join(',') === ['id', 'isbn', 'price', 'status', 'title'].join(','),
      `Book relation should select only id,isbn,title,price,status; got ${keys.join(',')}`
    );
  });

  await test('GET /authors/99999 -> 404 NOT_FOUND & GET /authors/abc -> 400 VALIDATION_FAILED', 2, async () => {
    const r404 = await request('/authors/99999');
    assert(r404.status === 404 && r404.json?.error?.code === 'NOT_FOUND', `Expected 404 NOT_FOUND, got ${r404.status} ${JSON.stringify(r404.json)}`);
    const r400 = await request('/authors/abc');
    assert(isValidationFailed(r400), `Expected 400 VALIDATION_FAILED, got ${r400.status} ${JSON.stringify(r400.json)}`);
  });

  await test('DELETE /authors/1 (referenced by books, P2003) -> 409 RELATION_CONFLICT', 3, async () => {
    const r = await request('/authors/1', { method: 'DELETE' });
    assert(r.status === 409, `Expected 409, got ${r.status}`);
    assert(r.json?.error?.code === 'RELATION_CONFLICT', `Expected RELATION_CONFLICT, got ${JSON.stringify(r.json)}`);
  });

  console.log('\n--- Section B: Books Pagination, Filtering, Sorting & Relations (45 pts) ---');

  await test('GET /books default pagination (page=1, size=10, total=25, hasNextPage=true) + Summary DTO', 8, async () => {
    const r = await request('/books');
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.json?.success === true, 'Expected success: true');
    assert(Array.isArray(r.json.data) && r.json.data.length === 10, `Expected 10 items, got ${r.json?.data?.length}`);
    const p = r.json.pagination;
    const pageSize = p?.size ?? p?.limit;
    assert(
      p?.page === 1 &&
        pageSize === 10 &&
        p?.total === 25 &&
        p?.totalPages === 3 &&
        p?.hasNextPage === true &&
        p?.hasPrevPage === false,
      `Pagination mismatch (did you fix size/limit & hasNextPage bug in api-response.js?): ${JSON.stringify(p)}`
    );
    const first = r.json.data[0];
    assert(first.isbn && first.title && first.category && first.price !== undefined && first.status, 'Missing summary fields');
    assert(first.pages === undefined && first.stock === undefined, 'Summary DTO should not include pages/stock');
    assert(first.author && String(first.author.id) === '1' && first.author.name === 'Robert C. Martin', `Expected nested author {id, name}, got ${JSON.stringify(first.author)}`);
  });

  await test('GET /books?page=3&limit=10 returns last 5 items with hasNextPage=false, hasPrevPage=true', 4, async () => {
    const r = await request('/books?page=3&limit=10');
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.json?.data?.length === 5, `Expected 5 items on page 3, got ${r.json?.data?.length}`);
    assert(
      r.json?.pagination?.hasNextPage === false && r.json?.pagination?.hasPrevPage === true,
      `Flags wrong (check hasNextPage formula!): ${JSON.stringify(r.json?.pagination)}`
    );
  });

  await test('GET /books?authorId=2 filters by authorId and updates total', 4, async () => {
    const r = await request('/books?authorId=2');
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.json?.data?.length === 5 && r.json?.pagination?.total === 5, `Expected 5 items & total=5, got len=${r.json?.data?.length}, total=${r.json?.pagination?.total}`);
  });

  await test('GET /books?title=Clean filters by title contains (5 books)', 4, async () => {
    const r = await request('/books?title=Clean');
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(r.json?.data?.length === 5 && r.json?.pagination?.total === 5, `Expected 5 Clean books, got len=${r.json?.data?.length}, total=${r.json?.pagination?.total}`);
  });

  await test('GET /books?category=AI&minPrice=2000&maxPrice=1500 auto-swaps price range & filters (3 books)', 5, async () => {
    const r = await request('/books?category=AI&minPrice=2000&maxPrice=1500');
    assert(r.status === 200, `Expected 200 (auto-swap min/max like sample-zod-schema.js), got ${r.status} ${JSON.stringify(r.json)}`);
    assert(r.json?.data?.length === 3 && r.json?.pagination?.total === 3, `Expected 3 books & total=3, got len=${r.json?.data?.length}, total=${r.json?.pagination?.total}`);
    for (const b of r.json.data) {
      const price = Number(b.price);
      assert(b.category === 'AI' && price >= 1500 && price <= 2000, `Item out of range: ${JSON.stringify(b)}`);
    }
  });

  await test('GET /books?sortBy=price&order=desc&limit=3 sorts descending by price', 4, async () => {
    const r = await request('/books?sortBy=price&order=desc&limit=3');
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    const prices = r.json.data.map((b) => Number(b.price));
    assert(prices[0] === 2490 && prices[1] === 2250 && prices[2] === 2100, `Expected [2490, 2250, 2100], got ${JSON.stringify(prices)}`);
  });

  await test('GET /books?authorId=6 (author with no books) returns [] and total=0', 3, async () => {
    const r = await request('/books?authorId=6');
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    assert(Array.isArray(r.json.data) && r.json.data.length === 0, 'Expected empty array []');
    assert(r.json.pagination?.total === 0 && r.json.pagination?.totalPages === 0, `Expected total=0, totalPages=0, got ${JSON.stringify(r.json.pagination)}`);
  });

  await test('GET /books rejects minPrice alone, limit > 50, and unknown query key (400)', 3, async () => {
    const r1 = await request('/books?minPrice=500');
    assert(isValidationFailed(r1), `Expected 400 VALIDATION_FAILED for minPrice without maxPrice, got ${r1.status}`);
    const r2 = await request('/books?limit=51');
    assert(isValidationFailed(r2), `Expected 400 VALIDATION_FAILED for limit > 50, got ${r2.status}`);
    const r3 = await request('/books?foo=bar');
    assert(isValidationFailed(r3), `Expected 400 VALIDATION_FAILED for unknown query param, got ${r3.status}`);
  });

  await test('GET /books/1 returns Detail DTO with nested author { id, name, country }', 6, async () => {
    const r = await request('/books/1');
    assert(r.status === 200, `Expected 200, got ${r.status}`);
    const d = r.json?.data;
    assert(d?.title === 'Clean Code' && d?.pages === 464 && d?.stock === 15, `Detail fields mismatch: ${JSON.stringify(d)}`);
    assert(d?.author?.name === 'Robert C. Martin' && d?.author?.country === 'United States', `Author relation mismatch: ${JSON.stringify(d?.author)}`);
  });

  await test('GET /books/99999 -> 404 NOT_FOUND & GET /books/0 -> 400 VALIDATION_FAILED', 4, async () => {
    const r404 = await request('/books/99999');
    assert(r404.status === 404 && r404.json?.error?.code === 'NOT_FOUND', `Expected 404 NOT_FOUND, got ${r404.status}`);
    const r400 = await request('/books/0');
    assert(isValidationFailed(r400), `Expected 400 VALIDATION_FAILED, got ${r400.status}`);
  });

  console.log('\n--- Section C: Books CRUD, Validation & Exception Handling (35 pts) ---');

  let createdBookId = null;
  const testIsbn = '978-9999999991';

  await test('POST /books valid payload -> 201 Created & persisted', 6, async () => {
    const r = await request('/books', {
      method: 'POST',
      body: {
        isbn: `  ${testIsbn}  `,
        title: '  Exam Testing Handbook  ',
        authorId: 1,
        category: 'PROGRAMMING',
        price: '590.50',
        pages: 320,
        stock: 12,
        status: 'AVAILABLE',
        publishedDate: '2025-05-01',
      },
    });
    assert(r.status === 201, `Expected 201, got ${r.status} ${JSON.stringify(r.json)}`);
    createdBookId = r.json?.data?.id;
    assert(createdBookId, 'Expected created book id in response');
    assert(r.json.data.isbn === testIsbn, `Expected trimmed isbn "${testIsbn}", got "${r.json.data.isbn}"`);
    assert(r.json.data.title === 'Exam Testing Handbook', `Expected trimmed title, got "${r.json.data.title}"`);

    const check = await request(`/books/${createdBookId}`);
    assert(check.status === 200 && check.json?.data?.isbn === testIsbn, 'Created book should be retrievable via GET');
  });

  await test('POST /books validation errors: missing field, unknown field, bad price, bad ISBN (400) & non-JSON (415)', 6, async () => {
    const validBase = {
      isbn: '978-8888888881',
      title: 'Valid Title',
      authorId: 1,
      category: 'AI',
      price: '500.00',
      pages: 100,
    };

    const rMissing = await request('/books', { method: 'POST', body: { title: 'Only Title' } });
    assert(isValidationFailed(rMissing), `Missing field should be 400 VALIDATION_FAILED, got ${rMissing.status}`);

    const rUnknown = await request('/books', { method: 'POST', body: { ...validBase, id: 999 } });
    assert(isValidationFailed(rUnknown), `Unknown field (id) should be 400 VALIDATION_FAILED, got ${rUnknown.status}`);

    const rBadPrice = await request('/books', { method: 'POST', body: { ...validBase, price: '500.999' } });
    assert(isValidationFailed(rBadPrice), `Price with 3 decimals should be 400, got ${rBadPrice.status}`);

    const rBadIsbn = await request('/books', { method: 'POST', body: { ...validBase, isbn: 'bad_isbn!' } });
    assert(isValidationFailed(rBadIsbn), `Invalid ISBN regex should be 400, got ${rBadIsbn.status}`);

    const r415 = await request('/books', {
      method: 'POST',
      omitContentType: true,
      headers: { 'Content-Type': 'text/plain' },
      rawBody: 'hello',
    });
    assert(r415.status === 415, `Non-JSON Content-Type should be 415 UNSUPPORTED_MEDIA_TYPE (use requireJson!), got ${r415.status}`);
  });

  await test('POST /books duplicate ISBN (P2002) -> 409 UNIQUE_CONFLICT', 4, async () => {
    const r = await request('/books', {
      method: 'POST',
      body: {
        isbn: '978-0132350884',
        title: 'Duplicate ISBN Book',
        authorId: 1,
        category: 'PROGRAMMING',
        price: '100.00',
        pages: 100,
      },
    });
    assert(r.status === 409 && r.json?.error?.code === 'UNIQUE_CONFLICT', `Expected 409 UNIQUE_CONFLICT, got ${r.status} ${JSON.stringify(r.json)}`);
  });

  await test('POST /books non-existent authorId (P2003) -> 409 RELATION_CONFLICT', 3, async () => {
    const r = await request('/books', {
      method: 'POST',
      body: {
        isbn: '978-7777777771',
        title: 'Ghost Author Book',
        authorId: 99999,
        category: 'AI',
        price: '300.00',
        pages: 200,
      },
    });
    assert(r.status === 409 && r.json?.error?.code === 'RELATION_CONFLICT', `Expected 409 RELATION_CONFLICT, got ${r.status} ${JSON.stringify(r.json)}`);
  });

  await test('PUT /books/:id updates book (200) & PUT /books/99999 (P2025) -> 404 NOT_FOUND', 5, async () => {
    assert(createdBookId, 'Skipped because POST /books did not create a book');
    const r = await request(`/books/${createdBookId}`, {
      method: 'PUT',
      body: {
        isbn: testIsbn,
        title: 'Exam Testing Handbook 2nd Ed',
        authorId: 2,
        category: 'DATABASE',
        price: '750.25',
        pages: 400,
        stock: 5,
        status: 'AVAILABLE',
        publishedDate: null,
      },
    });
    assert(r.status === 200, `Expected 200, got ${r.status} ${JSON.stringify(r.json)}`);
    assert(r.json?.data?.title === 'Exam Testing Handbook 2nd Ed' && Number(r.json?.data?.price) === 750.25, 'Updated values mismatch');

    const r404 = await request('/books/99999', {
      method: 'PUT',
      body: {
        isbn: '978-6666666661',
        title: 'No Such Book',
        authorId: 1,
        category: 'AI',
        price: '100.00',
        pages: 50,
      },
    });
    assert(r404.status === 404 && r404.json?.error?.code === 'NOT_FOUND', `Expected 404 NOT_FOUND, got ${r404.status}`);
  });

  await test('PATCH /books/:id partial update (200) & empty {} -> 400 VALIDATION_FAILED', 5, async () => {
    assert(createdBookId, 'Skipped because POST /books did not create a book');
    const rPatch = await request(`/books/${createdBookId}`, {
      method: 'PATCH',
      body: { price: '555.50' },
    });
    assert(rPatch.status === 200 && Number(rPatch.json?.data?.price) === 555.5, `Expected 200 with price 555.5, got ${rPatch.status} ${JSON.stringify(rPatch.json)}`);

    const rEmpty = await request(`/books/${createdBookId}`, {
      method: 'PATCH',
      body: {},
    });
    assert(isValidationFailed(rEmpty), `Empty PATCH should be 400 VALIDATION_FAILED, got ${rEmpty.status}`);
  });

  await test('DELETE /books/:id -> 204 No Content & repeat DELETE -> 404 NOT_FOUND', 4, async () => {
    assert(createdBookId, 'Skipped because POST /books did not create a book');
    const rDel = await request(`/books/${createdBookId}`, { method: 'DELETE' });
    assert(rDel.status === 204 && rDel.text === '', `Expected 204 with empty body, got ${rDel.status} "${rDel.text}"`);

    const rAgain = await request(`/books/${createdBookId}`, { method: 'DELETE' });
    assert(rAgain.status === 404 && rAgain.json?.error?.code === 'NOT_FOUND', `Expected 404 on second delete, got ${rAgain.status}`);
  });

  await test('Malformed JSON -> 400 INVALID_JSON (not 500 HTML / SyntaxError)', 2, async () => {
    const r = await request('/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      rawBody: '{ "title": "broken json',
    });
    assert(r.status === 400, `Expected 400, got ${r.status}`);
    assert(r.json?.success === false && r.json?.error?.code === 'INVALID_JSON', `Expected INVALID_JSON, got ${JSON.stringify(r.json)}`);
    assert(!r.text.includes('<!DOCTYPE') && !r.text.includes('SyntaxError:'), 'Should not leak HTML or raw SyntaxError');
  });

  console.log('\n--- Section A (Cleanup): Delete Author With No Books (3 pts) ---');

  await test('DELETE /authors/6 (no books) -> 204 No Content & repeat -> 404', 3, async () => {
    const rDel = await request('/authors/6', { method: 'DELETE' });
    assert(rDel.status === 204 && rDel.text === '', `Expected 204 empty body, got ${rDel.status}`);
    const rAgain = await request('/authors/6', { method: 'DELETE' });
    assert(rAgain.status === 404 && rAgain.json?.error?.code === 'NOT_FOUND', `Expected 404, got ${rAgain.status}`);
  });

  console.log(`\n============================================================`);
  console.log(`  SCORE: ${earned} / ${totalPoints}`);
  console.log(`============================================================`);
  if (failures.length > 0) {
    console.log(`\nFailed Tests (${failures.length}):`);
    for (const f of failures) {
      console.log(` - ${f.name} (-${f.points}): ${f.reason}`);
    }
    process.exit(1);
  } else {
    console.log('\nALL TESTS PASSED! Ready for the exam!');
  }
}

run();
