const jwt = require('jsonwebtoken');
const { User } = require('../models/User');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'fixit_dev_secret_change_in_prod';
}

async function protect(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized: missing token' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'Not authorized: user no longer exists' });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Not authorized: invalid or expired token' });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden: requires ${allowedRoles.join(' or ')} role`,
      });
    }
    return next();
  };
}

module.exports = { protect, authorizeRoles, getJwtSecret };
