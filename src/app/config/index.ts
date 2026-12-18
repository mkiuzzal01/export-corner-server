import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join((process.cwd(), '.env')) });

export default {
  // server configuration:
  port: process.env.PORT,
  node_env: process.env.APP_MODE,
  database_url: process.env.DATABASE_URL,
  // jwt configuration:
  bcrypt_salt_round: process.env.BCRYPT_SALT_ROUND,
  jwt_secret: process.env.ACCESS_TOKEN,
  jwt_expiration: process.env.JWT_ACCESS_EXPIRES_IN,
  jwt_refresh_secret: process.env.REFRESH_TOKEN,
  jwt_refresh_expiration: process.env.JWT_REFRESH_EXPIRES_IN,
  jwt_forget_password_expiration: process.env.JWT_FORGET_PASSWORD_EXPIRES_IN,
  // cloudinary configuration:
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret_key: process.env.API_SECRET_KEY,

  // nodemailer configuration:
  smtp_host: process.env.SMTP_HOST,
  smtp_port: process.env.SMTP_PORT,
  smtp_user: process.env.SMTP_USER,
  smtp_pass: process.env.SMTP_PASS,
  smtp_form: process.env.SMTP_FROM,
  smtp_ui_link: process.env.SMTP_UI_LINK,

  // default user credentials:
  super_admin_email: process.env.SUPER_ADMIN_EMAIL,
  super_admin_pass: process.env.SUPER_ADMIN_PASS,
};
