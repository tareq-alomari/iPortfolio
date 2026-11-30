// Single source of truth for the JWT signing secret.
// Production MUST have JWT_SECRET set — falling back to a hardcoded default
// would let anyone forge admin tokens. Fail fast instead of failing open.
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('FATAL: JWT_SECRET is not set in production');
    }
    return 'dev-only-insecure-secret';
  }
  return secret;
}

module.exports = { getJwtSecret };
