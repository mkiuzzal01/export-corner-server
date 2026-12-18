import config from '../config';
import { ACCESS_ROLE } from '../modules/user/user.constant';
import { User } from '../modules/user/user.model';

const superUser = {
  name: {
    firstName: 'Zehadi',
    middleName: '',
    lastName: 'Hasan',
  },
  email: config.super_admin_email,
  password: config.super_admin_pass,
  gender: 'male',
  role: ACCESS_ROLE.superAdmin,
  status: 'in-progress',
  isDeleted: false,
  needsPasswordChange: false,
  phone: '01704778420',
  address: {
    presentAddress: 'exportcorner,khulna',
    permanentAddress: 'exportcorner,khulna',
  },
  image: 'https://example.com/images/superadmin.jpg',
};

const seedSuperAdmin = async () => {
  const isSuperAdminExist = await User.findOne({
    role: ACCESS_ROLE.superAdmin,
  });
  if (!isSuperAdminExist) {
    await User.create(superUser);
  }
};

export default seedSuperAdmin;
