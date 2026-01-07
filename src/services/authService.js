const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError } = require('../utils/errorHandler');

class AuthService {
  static generateToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    });
  }

  static async signup(userData) {
    const { name, email, password } = userData;

    if (!name || !email || !password) {
      throw new AppError('Please provide name, email and password', 400);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new AppError('Please provide a valid email address', 400);
    }

    if (password.length < 6) {
      throw new AppError('Password must be at least 6 characters long', 400);
    }

    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      throw new AppError('Email already in use', 400);
    }

    const userId = await User.create({ name, email, password });
    const user = await User.findById(userId);
    const token = this.generateToken(userId);

    return { user, token };
  }

  static async login(credentials) {
    const { email, password } = credentials;

    if (!email || !password) {
      throw new AppError('Please provide email and password', 400);
    }

    const user = await User.findByEmail(email);
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordValid = await User.comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = this.generateToken(user.id);
    delete user.password;

    return { user, token };
  }

  static async getCurrentUser(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  }
}

module.exports = AuthService;