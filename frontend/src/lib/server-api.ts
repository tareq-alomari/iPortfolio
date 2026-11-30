// Server-only API base URL (RSC / sitemap).
//
// On a self-hosted IIS + Cloudflare install the browser uses the public
// domain, but the Next.js server should reach the API over loopback. Calling
// the public domain from the server can fail behind NAT (no hairpin) and adds
// a Cloudflare round-trip to every render.
//
// Render needs no change: without API_URL_SERVER we fall back to the existing
// NEXT_PUBLIC_API_URL, so this is backwards compatible.
export const SERVER_API_URL = (
  process.env.API_URL_SERVER ||
  process.env.NEXT_PUBLIC_API_URL ||
  'https://tareq-api.onrender.com/api'
).replace(/\/$/, '')

// Public site URL used for canonical / sitemap / Open Graph tags.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://tareq-frontend.onrender.com'
).replace(/\/$/, '')
