const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../config/jwt');

const auth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Optional auth for public read routes: identifies admin callers (draft access)
// without rejecting anonymous visitors.
const authOptional = (req, res, next) => {
  req.user = null;
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(header.split(' ')[1], getJwtSecret());
    } catch {
      // Invalid/expired token on a public route: treat as anonymous.
    }
  }
  next();
};

module.exports = { auth, authOptional };
