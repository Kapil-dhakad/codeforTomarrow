import { config as conf } from "dotenv";
conf();

const _config = {
  port: process.env.SERVER_PORT || process.env.PORT || 3000,
  databaseUrl: process.env.MONGODB_URI || process.env.DATABASE_URL,
  env: process.env.NODE_ENV || "development",
  frontendUrl: process.env.FRONTEND_URL || process.env.CLIENT_RESET_URL, 
  jwtSecret: process.env.JWT_SECRET || "change_this_secret",
  jwtCookieExpiresInMs: Number(process.env.JWT_COOKIE_EXPIRES_MS) || 1000 * 60 * 60,
  resetTokenExpiresInMinutes: Number(process.env.RESET_TOKEN_EXPIRES_MIN) || 5, 
  // Nodemailer Configuration
  emailHost: process.env.EMAIL_HOST,
  emailPort: process.env.EMAIL_PORT,
  emailUser: process.env.EMAIL_USER,
  emailPass: process.env.EMAIL_PASS,
};

const config = Object.freeze(_config);

export default config;