import status from 'http-status';
import AppError from '../../errors/AppError';
import { IUser } from './user.interface';
import { User } from './user.model';
import QueryBuilder from '../../builder/QueryBuilder';
import { userSearchableField } from './user.constant';

const createUserIntoDB = async (payload: IUser) => {
  const isExists = await User.findOne({ email: payload.email });
  if (isExists) {
    throw new AppError(status.NOT_FOUND, 'User already exists with this email');
  }
  const result = await User.create(payload);
  return result;
};

const updateUserIntoDB = async (id: string, payload: Partial<IUser>) => {
  const isExists = await User.findById(id);
  if (!isExists) {
    throw new AppError(status.NOT_FOUND, 'User not found');
  }
  const result = await User.findOneAndUpdate({ _id: id }, payload, {
    new: true,
    runValidators: true,
  });
  return result;
};

const deleteUserFromDB = async (id: string) => {
  const isExists = await User.findById(id);
  if (!isExists) {
    throw new AppError(status.NOT_FOUND, 'User not found');
  }
  const result = await User.findOneAndUpdate(
    { _id: id },
    { isDeleted: true },
    { new: true, runValidators: true },
  );
  return result;
};

const getSingleUserBySlugFromDB = async (slug: string) => {
  const isExists = await User.findOne({ slug });
  if (!isExists) {
    throw new AppError(status.NOT_FOUND, 'User not found');
  }
  return isExists;
};

const getSingleFromDB = async (id: string) => {
  const isExists = await User.findById(id);
  if (!isExists) {
    throw new AppError(status.NOT_FOUND, 'User not found');
  }
  return isExists;
};

const getAllUsersFromDB = async (query: Record<string, unknown>) => {
  const userQuery = new QueryBuilder(User.find(), query)
    .search(userSearchableField)
    .filter()
    .sort()
    .paginate();
  const meta = await userQuery.countTotal();
  const result = await userQuery.modelQuery;
  return { meta, result };
};

const getUserDashboardStats = async () => {
  const stats = await User.aggregate([
    {
      $facet: {
        // total users
        totalUsers: [{ $count: 'count' }],

        // users by role
        usersByRole: [{ $group: { _id: '$role', count: { $sum: 1 } } }],

        // users by status
        usersByStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],

        // users by gender
        usersByGender: [{ $group: { _id: '$gender', count: { $sum: 1 } } }],

        // recently registered users
        recentUsers: [
          { $sort: { createdAt: -1 } },
          { $limit: 5 },
          {
            $project: {
              name: 1,
              email: 1,
              role: 1,
              status: 1,
              createdAt: 1,
              profileImage: 1,
            },
          },
        ],

        // user growth over time (monthly)
        userGrowth: [
          {
            $group: {
              _id: {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { '_id.year': 1, '_id.month': 1 } },
        ],
      },
    },
  ]);

  return stats[0];
};

export const userService = {
  createUserIntoDB,
  updateUserIntoDB,
  deleteUserFromDB,
  getSingleFromDB,
  getSingleUserBySlugFromDB,
  getUserDashboardStats,
  getAllUsersFromDB,
};
