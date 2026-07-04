import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role = 'user' } = req.body;
  const requestedRole = typeof role === 'string' ? role.trim().toLowerCase() : 'user';

  if (!name || !email || !phone || !password) {
    res.status(400);
    throw new Error('Name, email, phone, and password are required');
  }

  if (!['user', 'partner'].includes(requestedRole)) {
    res.status(400);
    throw new Error('Only user and partner accounts can register here');
  }

  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });

  if (existingUser) {
    res.status(409);
    throw new Error('Email is already registered');
  }

  const user = await User.create({
    name,
    email,
    phone,
    password,
    role: requestedRole,
  });

  res.status(201).json({
    user: publicUser(user),
    token: generateToken(user._id),
  });
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('Account is inactive');
  }

  res.status(200).json({
    user: publicUser(user),
    token: generateToken(user._id),
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    user: publicUser(req.user),
  });
});

export { getMe, loginUser, registerUser };
