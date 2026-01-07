const AuthService = require('../services/authService');
const { asyncHandler } = require('../utils/errorHandler');

const signup = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;
  const { user, token } = await AuthService.signup({ name, email, password });

  res.status(201).json({
    status: 'success',
    message: 'User registered successfully',
    data: {
      user,
      token
    }
  });
});

const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const { user, token } = await AuthService.login({ email, password });

  res.status(200).json({
    status: 'success',
    message: 'Login successful',
    data: {
      user,
      token
    }
  });
});

const getCurrentUser = asyncHandler(async (req, res, next) => {
  const user = await AuthService.getCurrentUser(req.user.id);

  res.status(200).json({
    status: 'success',
    data: {
      user
    }
  });
});

module.exports = {
  signup,
  login,
  getCurrentUser
};