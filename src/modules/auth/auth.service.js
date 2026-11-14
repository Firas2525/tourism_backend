import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { query } from '../../config/db.js';
import { ApiError } from '../../utils/apiError.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';
import { ENV } from '../../config/env.js';

const signToken = (id) => {
  return jwt.sign({ id }, ENV.JWT_SECRET, {
    expiresIn: ENV.JWT_EXPIRES_IN,
  });
};

export const register = async ({ name, email, password, phone, role }) => {
  const { rows: existing } = await query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.length > 0) {
    throw new ApiError('Email already registered', HTTP_STATUS.CONFLICT);
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const { rows } = await query(
    `INSERT INTO users (name, email, password, phone, role) 
     VALUES ($1, $2, $3, $4, $5) 
     RETURNING id, name, email, phone, role, latitude, longitude`,
    [name, email, hashedPassword, phone || '', role || 'user']
  );

  const user = rows[0];
  const token = signToken(user.id);

  return { user, token };
};

export const login = async ({ email, password }) => {
  const { rows } = await query('SELECT * FROM users WHERE email = $1', [email]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError('Incorrect email or password', HTTP_STATUS.UNAUTHORIZED);
  }

  const token = signToken(user.id);
  delete user.password;

  return { user, token };
};
