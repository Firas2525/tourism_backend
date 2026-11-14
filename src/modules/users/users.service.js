import { query } from '../../config/db.js';
import { ApiError } from '../../utils/apiError.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';

export const getUserById = async (id) => {
  const { rows } = await query(
    'SELECT id, name, email, phone, role, latitude, longitude, created_at FROM users WHERE id = $1',
    [id]
  );
  if (rows.length === 0) {
    throw new ApiError('User not found', HTTP_STATUS.NOT_FOUND);
  }
  return rows[0];
};

export const updateLocation = async (userId, latitude, longitude) => {
  const { rows } = await query(
    `UPDATE users 
     SET latitude = $1, longitude = $2 
     WHERE id = $3 
     RETURNING id, name, email, phone, role, latitude, longitude`,
    [latitude, longitude, userId]
  );
  return rows[0];
};

export const getAllUsers = async () => {
  const { rows } = await query(
    'SELECT id, name, email, phone, role, latitude, longitude, created_at FROM users ORDER BY created_at DESC'
  );
  return rows;
};
