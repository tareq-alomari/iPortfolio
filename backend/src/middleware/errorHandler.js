class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

const errorHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  if (err.code === '23505') {
    return res.status(409).json({ error: 'Duplicate value. This resource already exists.' });
  }

  if (err.name === 'MulterError' || err.message?.toLowerCase().includes('only images')) {
    return res.status(400).json({ error: err.message });
  }

  const logger = require('../config/logger');
  logger.error('Unhandled error:', { message: err.message, stack: err.stack });
  res.status(500).json({ error: 'Internal server error' });
};

module.exports = { AppError, errorHandler };
