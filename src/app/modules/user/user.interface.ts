import { Model, Types } from 'mongoose';

export type TGender = 'male' | 'female' | 'other';
export type TUserStatus = 'in-progress' | 'blocked';
export type TUserRole = 'super-admin' | 'admin' | 'user';

export type TName = {
  firstName: string;
  middleName?: string;
  lastName: string;
};

export type TLocation = {
  presentAddress: string;
  permanentAddress: string;
};

export interface IUser {
  slug?: string;
  name: TName;
  email: string;
  phone: string;
  address?: TLocation;
  gender?: TGender;
  password: string;
  profileImage?: Types.ObjectId;
  passwordChangeAt?: Date;
  role: TUserRole;
  status: TUserStatus;
  isDeleted: boolean;
}

export interface userModel extends Model<IUser> {
  isPasswordMatch(
    plaintextPassword: string,
    hashedPassword: string,
  ): Promise<boolean>;

  isJwtIssuedBeforePasswordChange(
    passwordChangeTime: Date,
    tokenIssuedTime: number,
  ): Promise<boolean>;
}
