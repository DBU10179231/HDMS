const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  console.log('Protect middleware triggered');
  console.log('Type of next:', typeof next);
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      console.log('TOKEN RECEIVED:', token.slice(0, 10) + '...');
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('TOKEN DECODED:', decoded.id);
      req.user = await User.findById(decoded.id).select('-password');
      console.log('USER FROM DB:', req.user ? req.user.name : 'NOT FOUND');
      
      if (!req.user) {
        return res.status(401).json({ message: 'User not found. Please log in again.' });
      }
      next();
    } catch (error) {
      console.error('AUTH MIDDLEWARE CRITICAL ERROR:', error);
      return res.status(401).json({ message: 'Not authorized' });
    }
  } else {
    console.log('NO AUTHORIZATION HEADER FOUND');
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Grant access to specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `User role ${req.user.role} is not authorized to access this route`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
