import process from 'node:process';

// Success response
export const successResponse = (res, statusCode, message, data = null) => {
  const response = {
    success: true,
    message,
  };

  if (data) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

// Error response
export const errorResponse = (res, statusCode, message, errors = null) => {
  const safeMessage =
    statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : message;
  const response = {
    success: false,
    message: safeMessage,
  };

  if (errors && (statusCode < 500 || process.env.NODE_ENV !== 'production')) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

// Pagination helper
export const paginate = (page = 1, limit = 10) => {
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  return {
    skip,
    limit: limitNum,
    page: pageNum,
  };
};

// Generate pagination metadata
export const paginationMeta = (total, page, limit) => {
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const totalPages = Math.ceil(total / limitNum);

  return {
    total,
    page: pageNum,
    limit: limitNum,
    totalPages,
    hasNextPage: pageNum < totalPages,
    hasPrevPage: pageNum > 1,
  };
};
