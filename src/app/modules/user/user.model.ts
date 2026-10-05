import { model, Schema } from 'mongoose';
import { IUser, userModel } from './user.interface';
import bcrypt from 'bcrypt';
import config from '../../config';
import { USER_ROLE, USER_STATUS } from './user.constant';
import { generateSlug } from '../utils/slugGenerator';

const userSchema = new Schema<IUser, userModel>(
  {
    slug: { type: String, unique: true },
    name: {
      firstName: { type: String, required: true },
      middleName: { type: String },
      lastName: { type: String, required: true },
    },
    phone: { type: String, unique: true },
    address: {
      presentAddress: { type: String },
      permanentAddress: { type: String },
    },
    gender: { type: String },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    passwordChangeAt: {
      type: Date,
    },
    role: {
      type: String,
      enum: USER_ROLE,
      default: 'user',
    },
    profileImage: {
      type: Schema.Types.ObjectId,
      ref: 'Photo',
    },
    status: {
      type: String,
      enum: USER_STATUS,
      default: 'in-progress',
    },
    isDeleted: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  },
);

// Hash password before saving:
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(
    this.password,
    Number(config.bcrypt_salt_round),
  );
  next();
});

// Hide password after saving
userSchema.post('save', function (doc, next) {
  doc.password = '';
  next();
});

//check password is match:
userSchema.statics.isPasswordMatch = async function (
  plaintextPassword,
  hashedPassword,
) {
  return await bcrypt.compare(plaintextPassword, hashedPassword);
};

//for create user slug:
userSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    const makeSlug = `dsfdrewr576gvedwewc${this.name}3fdggf5434344`;
    this.slug = generateSlug(makeSlug);
  }
  next();
});

//for update user slug:
userSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as IUser;
  if (update?.name) {
    const makeSlug =
      update?.name?.firstName +
      update?.name?.middleName +
      update?.name?.lastName;
    update.slug = generateSlug(makeSlug);
    this.setUpdate(update);
  }
  next();
});

//check password change time and jwt token issue time:
userSchema.statics.isJwtIssuedBeforePasswordChange = async function (
  passwordChangeTime: Date,
  tokenIssuedTime: number,
) {
  const passChangeTime = passwordChangeTime?.getTime() / 1000;
  return passChangeTime > tokenIssuedTime;
};

export const User = model<IUser, userModel>('User', userSchema);
