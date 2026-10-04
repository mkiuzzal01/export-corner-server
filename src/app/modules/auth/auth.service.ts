/* eslint-disable @typescript-eslint/no-explicit-any */
import status from 'http-status';
import AppError from '../../errors/AppError';
import { IUser } from '../user/user.interface';
import { User } from '../user/user.model';
import config from '../../config';
import { TAuth, TChangePassword, TResetPassword } from './auth.interface';
import bcrypt from 'bcrypt';
import { sendMail } from '../../utils/sendMail';
import { createToken, verifyToken } from './auth.utils';

const loginUser = async (payload: TAuth) => {
  const isUserExist = await User.findOne({
    $or: [{ email: payload.emailOrPhone }, { phone: payload.emailOrPhone }],
  });
  if (!isUserExist) {
    throw new AppError(status.NOT_FOUND, 'User not found');
  }

  const isDeleted = isUserExist?.isDeleted;
  if (isDeleted === true) {
    throw new AppError(status.FORBIDDEN, 'User is deleted');
  }
  const userStatus = isUserExist?.status;

  if (userStatus === 'blocked') {
    throw new AppError(status.FORBIDDEN, 'User is blocked');
  }

  //check the provided password is exist:
  const isPasswordMatch = await User.isPasswordMatch(
    payload?.password,
    isUserExist?.password,
  );
  if (!isPasswordMatch) {
    throw new AppError(status.UNAUTHORIZED, 'Invalid credentials');
  }

  // generate data:
  const jwtPayload = {
    id: isUserExist?._id,
    email_or_phone: isUserExist?.email || isUserExist?.phone,
    role: isUserExist?.role,
  };

  //generate access token:
  const accessToken = createToken(
    jwtPayload,
    config.jwt_secret as string,
    config.jwt_expiration as string,
  );

  //generate refresh token:
  const refreshToken = createToken(
    jwtPayload,
    config.jwt_refresh_secret as string,
    config.jwt_refresh_expiration as string,
  );

  //then finally login  user:
  return {
    accessToken,
    refreshToken,
  };
};

const registerUser = async (payload: IUser) => {
  const isUserExist = await User.findOne({
    $or: [{ email: payload.email }, { phone: payload.phone }],
  });

  if (isUserExist) {
    if (isUserExist.email === payload.email) {
      throw new AppError(status.CONFLICT, 'Email already exists');
    }
    if (isUserExist.phone === payload.phone) {
      throw new AppError(status.CONFLICT, 'Phone already exists');
    }
  }

  const result = await User.create(payload);

  // generate data:
  const jwtPayload = {
    id: result?._id,
    email_or_phone: result?.email || result?.phone,
    role: result?.role,
  };

  //generate access token:
  const accessToken = createToken(
    jwtPayload,
    config.jwt_secret as string,
    config.jwt_expiration as string,
  );

  //generate refresh token:
  const refreshToken = createToken(
    jwtPayload,
    config.jwt_refresh_secret as string,
    config.jwt_refresh_expiration as string,
  );

  return {
    accessToken,
    refreshToken,
  };
};

const refreshToken = async (token: string) => {
  if (!token) {
    throw new AppError(status.UNAUTHORIZED, 'you are not authorized');
  }

  //verified token with decode:
  const decoded = verifyToken(token, config.jwt_refresh_secret as string);

  //verification of role and authorization:
  const { email_or_phone, iat } = decoded;

  const isUserExist = await User.findOne({
    $or: [{ email: email_or_phone }, { phone: email_or_phone }],
  });

  if (!isUserExist) {
    throw new AppError(status.NOT_FOUND, 'user not found');
  }

  const isDeleted = isUserExist?.isDeleted;
  if (isDeleted === true) {
    throw new AppError(status.FORBIDDEN, 'user is deleted');
  }
  const userStatus = isUserExist?.status;

  if (userStatus === 'blocked') {
    throw new AppError(status.FORBIDDEN, 'user is blocked');
  }

  //check password change time and token issue time:
  const checkTime = await User.isJwtIssuedBeforePasswordChange(
    isUserExist?.passwordChangeAt as Date,
    iat as number,
  );

  if (checkTime) {
    throw new AppError(status.FORBIDDEN, 'Token has expired or is invalid');
  }

  //create jwt payload:
  const jwtPayload = {
    userId: isUserExist?.id,
    role: isUserExist?.role,
  };

  const accessToken = createToken(
    jwtPayload,
    config.jwt_secret as string,
    config.jwt_refresh_expiration as string,
  );

  return {
    accessToken,
  };
};

const changePassword = async (payload: TAuth, userPass: TChangePassword) => {
  const isUserExist = await User.findOne({
    $or: [{ email: payload.emailOrPhone }, { phone: payload.emailOrPhone }],
  });

  if (!isUserExist) {
    throw new AppError(status.NOT_FOUND, 'User not found');
  }

  const isDeleted = isUserExist?.isDeleted;
  if (isDeleted === true) {
    throw new AppError(status.FORBIDDEN, 'User is deleted');
  }
  const userStatus = isUserExist?.status;

  if (userStatus === 'blocked') {
    throw new AppError(status.FORBIDDEN, 'User is blocked');
  }

  //check the provided password is exist:
  const isPasswordMatch = await User.isPasswordMatch(
    userPass?.oldPassword,
    isUserExist?.password,
  );

  if (!isPasswordMatch) {
    throw new AppError(status.UNAUTHORIZED, 'Invalid credentials');
  }

  //encrypted new password:
  const newHasPassword = await bcrypt.hash(
    userPass?.newPassword,
    Number(config.bcrypt_salt_round),
  );

  await User.findOneAndUpdate(
    {
      $or: [{ email: payload.emailOrPhone }, { phone: payload.emailOrPhone }],
    },
    {
      password: newHasPassword,
      passwordChangeAt: new Date(),
    },
  );

  return null;
};

const forgetPassword = async (email: string) => {
  const isUserExist = await User.findOne({ email });
  if (!isUserExist) {
    throw new AppError(status.NOT_FOUND, 'user not found');
  }

  const isDeleted = isUserExist?.isDeleted;
  if (isDeleted === true) {
    throw new AppError(status.FORBIDDEN, 'user is deleted');
  }
  const userStatus = isUserExist?.status;

  if (userStatus === 'blocked') {
    throw new AppError(status.FORBIDDEN, 'user is blocked');
  }

  //generate access token:
  const jwtPayload = {
    email: isUserExist?.email,
    role: isUserExist?.role,
  };

  //generate access token:
  const resetToken = createToken(
    jwtPayload,
    config.jwt_secret as string,
    config.jwt_expiration as string,
  );

  const resetLink = `${config.smtp_ui_link}?email=${email}&token=${resetToken}`;
  const name = [
    isUserExist?.name?.firstName,
    isUserExist?.name?.middleName,
    isUserExist?.name?.lastName,
  ]
    .filter(Boolean)
    .join(' ');

  sendMail(isUserExist.email, name, resetLink);
};

const resetPassword = async (payload: TResetPassword, token: string) => {
  // 1. Check user existence
  const isUserExist = await User.findOne({ email: payload?.email });
  if (!isUserExist) {
    throw new AppError(status.NOT_FOUND, 'User not found');
  }

  if (isUserExist.isDeleted) {
    throw new AppError(status.FORBIDDEN, 'User is deleted');
  }

  if (isUserExist.status === 'blocked') {
    throw new AppError(status.FORBIDDEN, 'User is blocked');
  }

  // 2. Validate token
  if (!token) {
    throw new AppError(status.UNAUTHORIZED, 'You are not authorized');
  }

  let decoded: any;
  try {
    decoded = verifyToken(token, config.jwt_secret as string);
  } catch {
    throw new AppError(status.UNAUTHORIZED, 'Invalid or expired token');
  }

  if (payload.email !== decoded.email) {
    throw new AppError(status.FORBIDDEN, 'Email does not match token');
  }

  // 3. Hash new password
  const newHashedPassword = await bcrypt.hash(
    payload.newPassword,
    Number(config.bcrypt_salt_round),
  );

  // 4. Update password
  const updatedUser = await User.findOneAndUpdate(
    { email: decoded.email },
    {
      password: newHashedPassword,
      passwordChangeAt: new Date(),
    },
    { new: true }, // ensures you get the updated document
  );

  if (!updatedUser) {
    throw new AppError(
      status.INTERNAL_SERVER_ERROR,
      'Failed to update password',
    );
  }

  return null;
};

export const AuthService = {
  loginUser,
  registerUser,
  changePassword,
  refreshToken,
  forgetPassword,
  resetPassword,
};
