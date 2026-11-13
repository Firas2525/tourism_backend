import jwt from 'jsonwebtoken';
import { User } from '../users/users.model.js';
import { ApiError } from '../../utils/apiError.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';
import { ENV } from '../../config/env.js';

const signToken = (id) => {
  return jwt.sign({ id }, ENV.JWT_SECRET, {
    expiresIn: ENV.JWT_EXPIRES_IN,
  });
};

export const register = async ({ name, email, password, phone, role }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError('Email already registered', HTTP_STATUS.CONFLICT);
  }

  const user = await User.create({
    name,
    email,
    password,
    phone: phone || '',
    role: role || 'user',
  });

  const token = signToken(user._id);

  const userObject = user.toObject();
  delete userObject.password;

  return { user: userObject, token };
};

export const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError('Incorrect email or password', HTTP_STATUS.UNAUTHORIZED);
  }

  const token = signToken(user._id);

  const userObject = user.toObject();
  delete userObject.password;

  return { user: userObject, token };
};

