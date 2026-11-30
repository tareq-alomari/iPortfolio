require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const logger = require('./config/logger');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Cloudflare + IIS ARR add two proxy hops to X-Forwarded-For. Trusting too few
// hops makes all visitors share one proxy IP -> global rate-limit 429 for everyone.
const configuredTrustProxy = Number(process.env.TRUST_PROXY);
app.set('trust proxy', Number.isInteger(configuredTrustProxy) && configuredTrustProxy >= 0
  ? configuredTrustProxy
  : 1);

// Migrate/seed BEFORE listening: never serve requests against a half-ready schema.
async function boot() {
  if (process.env.NODE_ENV === 'production') {
    const migrate = require('./config/migrate');
    const seed = require('./config/seed');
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

// Global rate limiter — read-heavy portfolio pages fire many API calls.
// Health probes and CORS preflights must never consume the shared budget.
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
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
// UPLOAD_DIR may be an absolute Windows path (e.g. C:/inetpub/.../data/uploads).
const uploadsDir = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

// Serve static frontend files from public/
const publicPath = path.join(__dirname, '..', '..', 'public');
app.use(express.static(publicPath));

// Swagger API docs: dev-only. The spec exposes credentials example data and
// expands the public attack surface — no reason to publish it in production.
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

// Health check with a real DB probe: a shallow {ok} would keep IIS routing
// traffic while every query fails (missing/corrupt/full database).
app.get('/api/health', async (req, res) => {
  try {
    await require('./config/database').query('SELECT 1');
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'unhealthy', error: 'Database unreachable' });
  }
});

// SPA catch-all: serve index.html for non-API routes
app.use((req, res, next) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/api-docs') || req.path.startsWith('/uploads')) {
    return res.status(404).json({ error: 'Route not found' });
  }
  res.sendFile(path.join(publicPath, 'index.html'));
});

// Error handler
app.use(errorHandler);

boot();
