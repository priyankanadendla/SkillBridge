function parsePagination(query = {}, defaults = {}) {
  const defaultLimit = defaults.limit || 10;
  const maxLimit = defaults.maxLimit || 50;
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const requestedLimit = Number.parseInt(query.limit, 10);
  const limit = Math.min(maxLimit, Math.max(1, requestedLimit || defaultLimit));
  return { page, limit, offset: (page - 1) * limit };
}

function paginate(items, total, page, limit) {
  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1
    }
  };
}

module.exports = { parsePagination, paginate };
