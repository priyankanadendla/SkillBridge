function positiveInteger(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.trunc(number) : fallback;
}
function paginationMeta({ page = 1, limit = 10, total = 0 } = {}) {
  const currentPage = positiveInteger(page, 1);
  const pageSize = Math.min(100, positiveInteger(limit, 10));
  const recordCount = Number.isFinite(Number(total)) ? Math.max(0, Math.trunc(Number(total))) : 0;
  const totalPages = Math.ceil(recordCount / pageSize);
  const safePage = totalPages ? Math.min(currentPage, totalPages) : currentPage;
  return { page: safePage, limit: pageSize, total: recordCount, totalPages,
    hasPreviousPage: safePage > 1, hasNextPage: safePage < totalPages,
    startIndex: recordCount ? (safePage - 1) * pageSize + 1 : 0,
    endIndex: Math.min(safePage * pageSize, recordCount) };
}
module.exports = { paginationMeta };
