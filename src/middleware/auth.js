const jwt = require('jsonwebtoken');
const { AppError } = require('../utils/errorHandler');
const { pool } = require('../config/database');

const authenticate = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new AppError('You are not logged in. Please log in to get access.', 401));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        return next(new AppError('Invalid token. Please log in again.', 401));
      }
      if (error.name === 'TokenExpiredError') {
        return next(new AppError('Your token has expired. Please log in again.', 401));
      }
      throw error;
    }

    const [users] = await pool.query(
      'SELECT id, name, email, created_at FROM users WHERE id = ?',
      [decoded.id]
    );

    if (users.length === 0) {
      return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    req.user = users[0];
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { authenticate };