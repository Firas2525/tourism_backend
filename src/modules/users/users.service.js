import { User } from './users.model.js';
import { ApiError } from '../../utils/apiError.js';
import { HTTP_STATUS } from '../../constants/httpStatusCodes.js';

export const getUserById = async (id) => {
  const user = await User.findById(id).select('-password');
  if (!user) {
    throw new ApiError('User not found', HTTP_STATUS.NOT_FOUND);
  }
  return user;
};

export const updateLocation = async (userId, latitude, longitude) => {
  return await User.findByIdAndUpdate(
    userId,
    { latitude, longitude },
    { new: true, runValidators: true }
  ).select('-password');
};

export const getAllUsers = async () => {
  return await User.find().select('-password').sort({ createdAt: -1 });
};

