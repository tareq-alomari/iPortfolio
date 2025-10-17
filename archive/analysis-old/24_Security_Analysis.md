# 24 - Security Analysis

## Executive Summary

Security analysis for the Tareq Al-Omari Full-Stack Portfolio System. The system handles admin credentials and contact form submissions, making authentication security and data validation the primary concerns.

## Threat Model

| Threat | Severity | Likelihood | Risk Level |
|--------|----------|------------|------------|
| Brute force login attack | High | Medium | **High** |
| SQL injection | Critical | Low | **High** |
| XSS (cross-site scripting) | High | Medium | **High** |
| JWT token theft | High | Medium | **High** |
| CSRF (cross-site request forgery) | Medium | Low | **Low** |
| File upload vulnerability | High | Low | **Medium** |
| Data exposure (API) | Medium | Low | **Medium** |
| Session hijacking | High | Low | **Medium** |

## Authentication Security

### Current Implementation
| Measure | Status | Detail |
|---------|--------|--------|
| Password hashing | ✅ bcrypt (10 rounds) | Industry standard |
| JWT tokens | ✅ HS256, 7d expiry | Standard JSON Web Token |
| Token in header | ✅ Bearer token | No cookies (avoids CSRF) |
| Token storage | ⚠️ localStorage | Vulnerable to XSS |

### Recommendations to Strengthen

1. **Rate limiting on login**:
```javascript
const rateLimit = require('express-rate-limit');
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 5, // 5 attempts
  message: { error: 'محاولات كثيرة. حاول بعد 15 دقيقة.' }
});
app.use('/api/auth/login', loginLimiter);
```

2. **Strong password policy**:
   - Minimum 8 characters
   - At least one uppercase letter
   - At least one number
   - Admin must change default password on first login

3. **Token refresh mechanism** (optional):
   - Short-lived access token (15 min)
   - Long-lived refresh token (7 days)
   - Refresh token rotation

## Database Security

### SQL Injection Prevention

**Current**: All queries use parameterized queries via `pg` library:
```javascript
// SAFE - parameterized query
await db.query('SELECT * FROM users WHERE email = $1', [email]);

// UNSAFE - string concatenation (NEVER DO THIS)
await db.query(`SELECT * FROM users WHERE email = '${email}'`);
```

**Verification**: All controller queries must be audited for parameterization.

### Data Protection
| Concern | Measure |
|---------|---------|
| Password storage | bcrypt hash, never plaintext |
| Contact form emails | No PII exposed in API responses |
| Database credentials | Stored in .env, not in code |
| PostgreSQL port | Change from default 5432 (optional) |
| Database user | Minimal privileges (not superuser) |

## API Security

### Input Validation
| Layer | Tool | What It Checks |
|-------|------|----------------|
| Express | express-validator | Request body, params, query validation |
| Database | Parameterized queries | SQL injection prevention |
| Frontend | Zod schemas | Client-side validation before API call |

**Example validation chain**:
```javascript
router.post('/', [
  body('title_en').notEmpty().withMessage('العنوان بالإنجليزية مطلوب'),
  body('title_ar').notEmpty().withMessage('العنوان بالعربية مطلوب'),
  body('slug').notEmpty().matches(/^[a-z0-9-]+$/).withMessage('Slug غير صالح'),
  body('email').isEmail().normalizeEmail(),
  body('message').isLength({ min: 10 }).withMessage('الرسالة قصيرة جداً'),
], validate, controller.create);
```

### CORS Configuration
```javascript
const cors = require('cors');
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false, // No cookies needed for JWT
}));
```

### Request Size Limits
```javascript
app.use(express.json({ limit: '1mb' })); // Limit JSON body size
app.use('/api/upload', upload.single('file')); // 5MB limit in multer config
```

## Frontend Security

### XSS Prevention
| Measure | Implementation |
|---------|---------------|
| React's built-in XSS protection | React escapes JSX by default |
| No `dangerouslySetInnerHTML` | Avoided unless absolutely necessary |
| Content Security Policy | Recommended HTTP header |
| Input sanitization | For any user-rendered content |

### Content Security Policy (Recommended)
```javascript
// Next.js middleware or server config
const helmet = require('helmet');
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"], // Next.js needs inline scripts
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", process.env.API_URL],
    },
  },
}));
```

### localStorage Security
```javascript
// Token storage
localStorage.setItem('token', jwtToken);

// On logout
localStorage.removeItem('token');

// Note: localStorage is accessible via XSS
// For higher security, use httpOnly cookies instead
```

## File Upload Security

### Current Protections
| Protection | Implementation |
|------------|---------------|
| File type whitelist | Only jpg, jpeg, png, gif, webp, svg, pdf |
| File size limit | 5MB max |
| UUID filenames | Prevents overwriting and guessing |
| Upload directory | Outside web root (served via express.static) |

### Additional Recommendations
1. **Scan uploaded files** for malware (optional, ClamAV)
2. **Limit image dimensions** (max 1920px width)
3. **Remove EXIF data** from images (privacy)
4. **CDN for production** (Cloudinary, AWS S3) — reduces server load
5. **Serve uploaded files via separate subdomain** (optional, security isolation)

## Environment Variables Security

### .env File
```
# NEVER commit .env to version control
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/tareq_portfolio
JWT_SECRET=your-strong-random-secret-here
FRONTEND_URL=http://localhost:3000
```

### Production Secrets
| Secret | Generation Method |
|--------|------------------|
| JWT_SECRET | `openssl rand -base64 64` |
| Database password | Random 32-char string |
| Admin password | Minimum 12 chars, mixed case + numbers |

## HTTPS & SSL

### Frontend (Vercel)
- ✅ Automatic HTTPS (Vercel provides SSL)
- ✅ Automatic HTTP → HTTPS redirect
- ✅ HSTS headers

### Backend (Production)
- ✅ Use HTTPS via reverse proxy (Nginx/Caddy)
- ✅ Or use Railway/Render's built-in SSL
- ✅ Auto-renew SSL certificates (Let's Encrypt)

## Security Checklist

### Pre-Launch
- [ ] Change default admin password (admin123)
- [ ] Generate strong JWT_SECRET
- [ ] Enable rate limiting on login
- [ ] Add Content Security Policy headers
- [ ] Verify all SQL queries are parameterized
- [ ] Remove console.log from production code
- [ ] Set NODE_ENV=production

### Post-Launch
- [ ] Monitor API logs for suspicious activity
- [ ] Regular dependency updates (`npm audit`)
- [ ] Periodic security review (quarterly)
- [ ] Backup database regularly

## Incident Response Plan

| Incident | Response |
|----------|----------|
| **Suspected breach** | Change all passwords immediately, revoke all JWT tokens, review logs |
| **Rate limit trigger** | Review IP, unblock if legitimate, block if malicious |
| **File upload abuse** | Review uploaded files, delete malicious, add stricter validation |
| **DDoS** | Enable CloudFlare protection, rate limit all endpoints |
| **Data exposure** | Identify scope, notify affected parties, fix vulnerability |

## Recommendations Summary

1. **Change default credentials** immediately after first login
2. **Generate secure random secrets** for JWT and database
3. **Enable rate limiting** before deploying to production
4. **Add helmet middleware** for security headers
5. **Regular npm audit** — Fix vulnerabilities promptly
6. **Use environment-specific secrets** — Never same secrets for dev/prod
7. **Monitor API logs** — Set up alerts for unusual patterns
8. **Keep dependencies updated** — Especially express, pg, bcryptjs, jsonwebtoken
