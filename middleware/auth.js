const jwt = require('jsonwebtoken');
require('dotenv').config();

const requestCounts = Object.create(null);
const jwtSecret = process.env.JWT_SECRET;

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : header;
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  if (!jwtSecret) {
    return res.status(500).json({ error: 'Authentication is not configured' });
  }
  
  try {
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

function isAdmin(req, res, next) {
  if (req.user && req.user.isAdmin) return next();
  res.status(403).json({ error: 'Not authorized' });
}

function rateLimit(req, res, next) {
  const ip = req.ip;
  requestCounts[ip] = (requestCounts[ip] || 0) + 1;
  
  next();
}

function validateUser(req, res, next) {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  
  next();
}

module.exports = {
  authenticate,
  isAdmin,
  rateLimit,
  validateUser
};
