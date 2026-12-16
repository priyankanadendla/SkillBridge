const test = require('node:test');
const assert = require('node:assert/strict');
const { parsePagination, paginate } = require('../src/utils/pagination');

test('parsePagination applies safe defaults and calculates offsets', () => {
  assert.deepEqual(parsePagination({}), { page: 1, limit: 10, offset: 0 });
  assert.deepEqual(parsePagination({ page: '3', limit: '20' }), { page: 3, limit: 20, offset: 40 });
});

test('parsePagination clamps invalid and excessive values', () => {
  assert.deepEqual(parsePagination({ page: '-2', limit: '999' }), { page: 1, limit: 50, offset: 0 });
  assert.deepEqual(parsePagination({ page: 'abc', limit: '0' }), { page: 1, limit: 10, offset: 0 });
});

test('paginate returns consistent navigation metadata', () => {
  assert.deepEqual(paginate([{ id: 1 }], 21, 2, 10), {
    items: [{ id: 1 }],
    pagination: { page: 2, limit: 10, total: 21, totalPages: 3, hasNextPage: true, hasPreviousPage: true }
  });
});
