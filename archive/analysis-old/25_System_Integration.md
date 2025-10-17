# 25 - System Integration & Deployment

## Executive Summary

Complete system integration and deployment strategy for the Tareq Al-Omari Full-Stack Portfolio System. Covers development workflow, CI/CD pipeline, hosting architecture, monitoring, and maintenance.

## System Architecture (Production)

```
                           Internet
                              │
                    ┌─────────▼─────────┐
                    │   CloudFlare DNS   │
                    │   tareqalomari.dev │
                    └─────────┬─────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
     ┌────────▼────────┐ ┌───▼────┐  ┌───────▼───────┐
     │   Vercel EDGE   │ │ Static │  │   API Proxy   │
     │ (Frontend CDN)  │ │ Assets │  │ /api/* → API  │
     └────────┬────────┘ └────────┘  └───────┬───────┘
              │                               │
     ┌────────▼────────┐           ┌──────────▼─────────┐
     │   Next.js SSR   │           │   Express API      │
     │  (Vercel Lambda)│           │   (Railway/Render) │
     └────────┬────────┘           └──────────┬─────────┘
              │                               │
              └───────────┬───────────────────┘
                          │
                  ┌───────▼───────┐
                  │  PostgreSQL   │
                  │ (Neon/Supabase│
                  │  /Railway)   │
                  └───────────────┘
```

## Hosting Options

### Option A: All-in-One (Recommended for MVP)

| Component | Provider | Cost | Rationale |
|-----------|----------|------|-----------|
| Frontend | Vercel (Hobby) | Free | Best Next.js support, auto SSL, CI/CD |
| Backend | Railway (Starter) | $5/mo | Simple deploy, PostgreSQL addon, auto SSL |
| Database | Railway PostgreSQL | Included | Same platform as backend, easy setup |
| Domain | Namecheap / Cloudflare | ~$10/yr | .dev domains |

**Total Monthly**: ~$5/mo

### Option B: Serverless & Managed

| Component | Provider | Cost | Rationale |
|-----------|----------|------|-----------|
| Frontend | Vercel (Hobby) | Free | Best Next.js hosting |
| Backend | Vercel Serverless Functions | Free | No separate API server needed (Next.js API routes) |
| Database | Neon.tech (Free tier) | Free | Serverless PostgreSQL, 500MB storage |
| File Storage | Cloudinary (Free) | Free | Image hosting + transformations |
| Domain | Cloudflare | ~$10/yr | DNS + SSL |

**Total Monthly**: ~$0-1/mo

### Option C: Traditional VPS

| Component | Provider | Cost | Rationale |
|-----------|----------|------|-----------|
| All-in-one | Hetzner CX22 | ~$5/mo | 2 vCPU, 4GB RAM, 40GB SSD |
| Domain | Cloudflare | ~$10/yr | DNS + DDoS protection |
| SSL | Let's Encrypt (Certbot) | Free | Auto-renewing |

**Total Monthly**: ~$5/mo

**Recommendation**: **Option A** (Railway for backend) for ease of deployment. Option B if budget is minimal.

## Deployment Workflow

### Development
```
Local Machine
├── Frontend: http://localhost:3000
├── Backend: http://localhost:5000
└── Database: local PostgreSQL
```

### Staging (Optional)
```
Vercel Preview Deployments (auto per PR)
└── https://portfolio-git-feature-tareq.vercel.app
API: Railway Staging Environment
└── https://api-staging.up.railway.app
```

### Production
```
Frontend: https://tareqalomari.dev (Vercel)
Backend: https://api.tareqalomari.dev (Railway)
Database: Railway PostgreSQL (production)
```

## CI/CD Pipeline (GitHub Actions)

### Backend CI/CD
```yaml
# .github/workflows/backend.yml
name: Backend CI/CD
on:
  push:
    branches: [main]
    paths: ['backend/**']

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm install
        working-directory: ./backend
      - run: npm test
        working-directory: ./backend
      - run: npx railway up
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

### Frontend CI/CD
Vercel auto-deploys from GitHub on push to main branch. No separate workflow needed.

```yaml
# .github/workflows/frontend.yml
name: Frontend CI
on:
  pull_request:
    branches: [main]
    paths: ['frontend/**']

jobs:
  lint-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
        working-directory: ./frontend
      - run: npm run lint
        working-directory: ./frontend
      - run: npm test
        working-directory: ./frontend
```

## Environment Configuration

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=https://api.tareqalomari.dev/api
NEXT_PUBLIC_SITE_URL=https://tareqalomari.dev
```

### Backend (.env)
```
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/tareq_portfolio
JWT_SECRET=your-production-secret
FRONTEND_URL=https://tareqalomari.dev
UPLOAD_DIR=uploads
```

### Production Backend (Railway)
Railway automatically injects environment variables from their dashboard.

## File Storage Strategy

### Development
- Local filesystem (`./uploads/`)
- Served via `express.static('uploads')`

### Production (Recommended)
| Option | Pros | Cons | Cost |
|--------|------|------|------|
| Railway Volumes | Simple, same server | Data loss if redeployed | Free |
| AWS S3 | Reliable, scalable | Complex setup | ~$0.023/GB |
| Cloudinary | Image optimization, CDN | Vendor lock-in | Free tier (25GB) |
| Supabase Storage | Integrated with DB | Limited free tier | Free (1GB) |

**Recommendation**: Start with Railway Volumes for simplicity. Migrate to Cloudinary or S3 if storage needs grow.

## Database Migration Strategy

### Local Development
```bash
# Step 1: Create database
psql -d postgres -c "CREATE DATABASE tareq_portfolio;"

# Step 2: Run migrations
node backend/src/config/migrate.js

# Step 3: Seed data
node backend/src/config/seed.js
```

### Production Migration
Railway provides a web terminal. Connect and run:
```bash
cd backend
npm run migrate
npm run seed  # Only for initial setup
```

### Migration Safety
- Always backup before migration: `pg_dump DATABASE_URL > backup.sql`
- Test migration on staging first
- Run migration during low-traffic times

## Monitoring & Alerting

### Backend Health
| Tool | What It Monitors | Setup |
|------|------------------|-------|
| /api/health endpoint | Server reachability | Built-in |
| Uptime Kuma (self-hosted) | Uptime monitoring | Optional |
| Better Stack (free) | Uptime + alerts | Free tier available |

### Error Tracking
| Tool | What It Tracks | Setup |
|------|----------------|-------|
| Sentry (free tier) | Frontend + backend errors | npm install @sentry/nextjs |
| Railway logs | Backend logs | Built-in |

### Analytics
| Tool | Purpose | Setup |
|------|---------|-------|
| Plausible / Umami | Privacy-friendly analytics | Dashboard embed code |

## Maintenance Schedule

### Daily
- Check messages in dashboard (if any)
- Review error logs if issues reported

### Weekly
- Review API logs for errors
- Check database size
- Update blog (if planned)

### Monthly
- Apply security updates: `npm audit fix`
- Review and update project content
- Backup database

### Quarterly
- Full security review
- Dependency updates
- Performance audit
- Content refresh

## Backup Strategy

### Database
```bash
# Manual backup
pg_dump tareq_portfolio > backup_$(date +%Y%m%d).sql

# Automated (cron job)
0 3 * * 0 pg_dump tareq_portfolio > /backups/weekly_$(date +\%Y\%m\%d).sql
```

### Storage
- Uploads directory backed up with database
- Or use cloud storage (S3/Cloudinary) for automatic redundancy

### Files to Backup
| Item | Backup Method | Frequency |
|------|---------------|-----------|
| PostgreSQL database | pg_dump | Weekly |
| Uploaded files | tar/zip | Monthly |
| .env files | Password manager | On change |
| Source code | GitHub | Every commit |

## Rollback Strategy

### Frontend Rollback
Vercel: Deploy → "Instant Rollback" to previous deployment

### Backend Rollback
Railway: Deploy → "Redeploy" previous version

### Database Rollback
```bash
# Restore from backup
psql tareq_portfolio < backup_20260101.sql
```

## DNS Configuration

### Cloudflare (Recommended)
```
Type: A
Name: @
Content: 76.76.21.21 (Vercel)
Proxy: Proxied (orange cloud)

Type: CNAME
Name: api
Content: railway-app.up.railway.app
Proxy: Proxied
```

### Vercel Domain Configuration
```
Custom Domain: tareqalomari.dev
Redirect: www.tareqalomari.dev → tareqalomari.dev
```

## Scale Considerations

### Current Scale (Expected)
- Visitors: 500-3000/month
- API requests: 500-5000/day
- Database size: <100MB
- File storage: <1GB

### Scale Triggers
| Trigger | Action |
|---------|--------|
| >5000 visitors/month | Add caching layer (Redis) |
| >10000 API requests/day | Enable API pagination |
| >1GB database | Archive old messages, optimize queries |
| >5GB file storage | Migrate to S3/Cloudinary |

## Recommendations

1. **Start simple** — Vercel + Railway + Neon.tech is sufficient for MVP
2. **Monitor from day one** — Set up uptime monitoring before launch
3. **Document the setup** — Save deployment steps for future reference
4. **Test rollback procedure** — Know how to revert a bad deployment
5. **Use separate environments** — Never develop directly on production
6. **Automate backups** — Don't rely on manual backup
7. **Keep secrets secret** — Use environment variables, never hardcode
8. **Budget for hosting** — ~$5-15/month for full production setup
