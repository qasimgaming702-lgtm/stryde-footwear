import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  sessionSecret: process.env.SESSION_SECRET || 'stryde-fallback-secret-change-me',
  dbPath: path.resolve(__dirname, '..', process.env.DB_PATH || './db/stryde.sqlite'),
  uploadsDir: path.resolve(__dirname, '../uploads'),
  adminEmail: process.env.ADMIN_EMAIL || 'admin@stryde.com',
  adminPassword: process.env.ADMIN_PASSWORD || 'StrydeAdmin@2026',
};
