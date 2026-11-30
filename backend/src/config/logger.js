const { createLogger, format, transports } = require('winston');

const logger = createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.errors({ stack: true }),
    format.json()
  ),
  defaultMeta: { service: 'tareq-portfolio-api' },
  transports: [
    new transports.File({ filename: 'logs/error.log', level: 'error' }),
    new transports.File({ filename: 'logs/combined.log' }),
  ],
});

// Console in ALL envs: Render captures stdout, not logs/*.log on ephemeral disk.
// Without this, production logs are invisible in the Render dashboard.
if (process.env.NODE_ENV === 'production') {
  logger.add(new transports.Console());
} else {
  logger.add(new transports.Console({
    format: format.combine(format.colorize(), format.simple()),
  }));
}

// Stream for Morgan
logger.stream = {
  write: (message) => logger.http(message.trim()),
};

module.exports = logger;
