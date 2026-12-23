const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Reads the JWT from the Authorization header or from the httpOnly cookie.
function getToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
  return null;
}

// Verifies the token and attaches the matching user to the request.
async function protect(req, res, next) {
  const token = getToken(req);

  if (!token) {
    return res.status(401).json({ message: 'Not authorized. Please log in first.', code: 'NO_TOKEN' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: 'This account no longer exists.', code: 'USER_NOT_FOUND' });
    }

    req.user = user;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Your session has expired. Please log in again.', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ message: 'Invalid token. Please log in again.', code: 'INVALID_TOKEN' });
  }
}

// Role based authorization. Use after protect().
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission to access this resource.', code: 'FORBIDDEN' });
    }
    return next();
  };
}

module.exports = { protect, authorize };
