require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const fs = require('fs');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const logger = require('./config/logger');
const { uploadDir } = require('./config/paths');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Reverse proxies add hops to X-Forwarded-For. Render terminates TLS once (1 hop);
// IIS ARR behind Cloudflare adds two (2). Trusting too few hops makes every
// visitor share one proxy IP -> global rate-limit 429 for everyone.
const configuredTrustProxy = Number(process.env.TRUST_PROXY);
app.set('trust proxy', Number.isInteger(configuredTrustProxy) && configuredTrustProxy >= 0
  ? configuredTrustProxy
  : 1);

// Fail fast: running production auth without a signing secret would either
// crash logins or (worse) accept forged tokens. Never boot half-secured.
if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
  logger.error('FATAL: JWT_SECRET is not set in production');
  process.exit(1);
}

// Crash loudly on async failures instead of limping on in an undefined state.
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled rejection:', err);
  process.exit(1);
});
process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception:', err);
  process.exit(1);
});

// Auto-run migrations in production BEFORE accepting traffic: serving requests
// against a half-migrated schema is worse than a slightly slower boot.
const migrate = require('./config/migrate');
const seed = require('./config/seed');

async function boot() {
  if (process.env.NODE_ENV === 'production') {
    try {
      await migrate();
      await seed();
      logger.info('Migrations & seeding complete');
    } catch (err) {
      logger.error('Migration error:', err.message);
      process.exit(1);
    }
  }
  app.listen(PORT, () => {
    logger.info(`Server running on http://localhost:${PORT}`);
  });
}

// Security
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

// CORS
app.use(cors({
  origin: [
    'http://localhost:3000', 
    'https://tareq-frontend.onrender.com', 
    'https://tareqalomari.dev', 
    process.env.FRONTEND_URL
  ].filter(Boolean),
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Global rate limiter — generous for public read-heavy portfolio traffic.
// Homepage alone fires ~8 requests (projects, skills, settings, blog,
// testimonials, footer settings, analytics). Strict per-route limiters below
// still protect write endpoints (login 5/15m, contact 10/h, lead 10/h).
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  // Health checks (Render) and CORS preflights must never consume the budget.
  skip: (req) =>
    req.method === 'OPTIONS' ||
    req.path === '/health' ||
    req.originalUrl === '/api/health' ||
    req.originalUrl?.startsWith('/api/health?'),
  message: { error: 'Too many requests, try again later' },
});
app.use('/api/', globalLimiter);

// Ensure log directory exists
fs.mkdirSync('logs', { recursive: true });

// Logging
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev', { stream: logger.stream }));

// Body parsing
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(uploadDir));

// Swagger API docs: dev-only. The spec exposes the full schema + example
// credentials — no reason to publish that attack surface in production.
if (process.env.NODE_ENV !== 'production') {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customSiteTitle: 'Tareq Al-Omari Portfolio API',
    customCss: '.swagger-ui .topbar { display: none }',
  }));
  app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));
}

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/blog', require('./routes/blog'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/skills', require('./routes/skills'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/upload', require('./routes/upload'));
app.use('/api/contact-log', require('./routes/contactLog'));
app.use('/api/resume', require('./routes/resume'));
app.use('/api/testimonials', require('./routes/testimonials'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/analytics', require('./routes/analytics'));

// Health check with a real DB probe: a shallow `{ok}` would keep Render
// routing traffic while every query 500s (missing/corrupt/full DB).
app.get('/api/health', async (req, res) => {
  try {
    const db = require('./config/database');
    await db.query('SELECT 1');
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'unhealthy', error: 'Database unreachable' });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use(errorHandler);

boot();
