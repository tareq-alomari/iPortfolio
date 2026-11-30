const crypto = require('crypto');
const db = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

const RETENTION_DAYS = 90;

function clientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) return fwd.split(',')[0].trim();
  return (req.ip || '').toString();
}

/** Daily-rotating anonymous visitor id: unique counting without storing IPs. */
function visitorHash(ip, ua) {
  const day = new Date().toISOString().slice(0, 10);
  return crypto.createHash('sha256').update(`${ip}|${day}|${ua || ''}`).digest('hex').slice(0, 32);
}

function parseUA(ua) {
  const s = String(ua || '');
  const browser = /Edg\/[\d.]+/.test(s) ? 'Edge'
    : /OPR\/|Opera/.test(s) ? 'Opera'
    : /Chrome\/[\d.]+/.test(s) ? 'Chrome'
    : /Firefox\/[\d.]+/.test(s) ? 'Firefox'
    : /Version\/[\d.]+.*Safari/.test(s) ? 'Safari'
    : /Mobile/.test(s) ? 'Mobile browser'
    : 'Other';
  const os = /Windows/.test(s) ? 'Windows'
    : /Android/.test(s) ? 'Android'
    : /iPhone|iPad/.test(s) ? 'iOS'
    : /Mac OS/.test(s) ? 'macOS'
    : /Linux/.test(s) ? 'Linux'
    : 'Other';
  const device = /Mobile|Android|iPhone|iPad/.test(s) ? 'mobile' : 'desktop';
  return { browser, os, device };
}

function referrerHost(ref) {
  if (!ref || typeof ref !== 'string') return '';
  try {
    return new URL(ref).hostname.replace(/^www\./, '').slice(0, 120);
  } catch {
    return '';
  }
}

exports.track = async (req, res, next) => {
  try {
    const { path, referrer, lang } = req.body || {};
    if (typeof path !== 'string' || !path.startsWith('/') || path.length > 500) {
      return next(new AppError('Valid path is required', 400));
    }
    // Never track the admin area itself (keeps stats about visitors, not us).
    if (path === '/admin' || path.startsWith('/admin/')) {
      return res.status(201).json({ status: 'success', data: { tracked: false } });
    }
    const ua = req.headers['user-agent'] || '';
    const { browser, os, device } = parseUA(ua);
    await db.query(
      `INSERT INTO analytics_events (path, referrer_host, browser, os, device, lang, visitor_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        path.slice(0, 500),
        referrerHost(referrer),
        browser, os, device,
        String(lang || '').slice(0, 12),
        visitorHash(clientIp(req), ua),
      ]
    );
    // Lazy retention: prune on ~2% of writes instead of every pageview —
    // per-request DELETE was the main writer-contention source under burst.
    if (Math.random() < 0.02) {
      await db.query(`DELETE FROM analytics_events WHERE created_at < NOW() - INTERVAL '${RETENTION_DAYS} days'`);
    }
    res.status(201).json({ status: 'success', data: { tracked: true } });
  } catch (err) {
    next(err);
  }
};

// Dashboard charts are daily-granularity: 5-minute cache turns the heaviest
// endpoint (7 aggregate scans) into 0-1 queries on repeat views.
let summaryCache = { key: '', time: 0, data: null };
const SUMMARY_TTL_MS = 5 * 60 * 1000;

exports.summary = async (req, res, next) => {
  try {
    let days = parseInt(req.query.days || '14', 10);
    if (!Number.isFinite(days) || days < 1) days = 14;
    if (days > 90) days = 90;

    const cacheKey = `days:${days}`;
    if (summaryCache.key === cacheKey && Date.now() - summaryCache.time < SUMMARY_TTL_MS) {
      return res.json({ status: 'success', data: summaryCache.data });
    }

    const range = `created_at >= NOW() - INTERVAL '${days} days'`;

    const [totals, today, byDay, topPages, topRefs, browsers, devices] = await Promise.all([
      db.query(
        `SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS uniques
         FROM analytics_events WHERE ${range}`
      ),
      db.query(
        `SELECT COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS uniques
         FROM analytics_events WHERE date(created_at) = CURRENT_DATE`
      ),
      db.query(
        `SELECT date(created_at) AS day, COUNT(*) AS views, COUNT(DISTINCT visitor_hash) AS uniques
         FROM analytics_events WHERE ${range} GROUP BY date(created_at) ORDER BY day ASC`
      ),
      db.query(
        `SELECT path, COUNT(*) AS views FROM analytics_events
         WHERE ${range} GROUP BY path ORDER BY views DESC LIMIT 8`
      ),
      db.query(
        `SELECT COALESCE(NULLIF(referrer_host, ''), '(direct)') AS ref, COUNT(*) AS views
         FROM analytics_events WHERE ${range} GROUP BY ref ORDER BY views DESC LIMIT 8`
      ),
      db.query(
        `SELECT browser, COUNT(*) AS views FROM analytics_events
         WHERE ${range} GROUP BY browser ORDER BY views DESC LIMIT 6`
      ),
      db.query(
        `SELECT device, COUNT(*) AS views FROM analytics_events
         WHERE ${range} GROUP BY device ORDER BY views DESC`
      ),
    ]);

    // Fill missing days so charts have no gaps.
    const byDayMap = new Map(byDay.rows.map((r) => [r.day, r]));
    const series = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - i);
      const key = d.toISOString().slice(0, 10);
      const row = byDayMap.get(key);
      series.push({
        day: key,
        views: row ? Number(row.views) : 0,
        uniques: row ? Number(row.uniques) : 0,
      });
    }

    const data = {
      days,
      totals: {
        views: Number(totals.rows[0]?.views || 0),
        uniques: Number(totals.rows[0]?.uniques || 0),
      },
      today: {
        views: Number(today.rows[0]?.views || 0),
        uniques: Number(today.rows[0]?.uniques || 0),
      },
      series,
      topPages: topPages.rows.map((r) => ({ path: r.path, views: Number(r.views) })),
      topReferrers: topRefs.rows.map((r) => ({ ref: r.ref, views: Number(r.views) })),
      browsers: browsers.rows.map((r) => ({ name: r.browser || 'Other', views: Number(r.views) })),
      devices: devices.rows.map((r) => ({ name: r.device || 'desktop', views: Number(r.views) })),
    };
    summaryCache = { key: cacheKey, time: Date.now(), data };
    res.json({ status: 'success', data });
  } catch (err) {
    next(err);
  }
};
