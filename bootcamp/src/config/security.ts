import rateLimit from 'express-rate-limit';
import { CorsOptions } from 'cors';

// Global limiter — todos los endpoints: 100 req / 15 min
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => process.env['NODE_ENV'] === 'test',
  message: {
    error: 'Too Many Requests',
    message: 'Demasiadas solicitudes desde esta IP, por favor intenta de nuevo en 15 minutos',
  },
});

// Auth limiter — endpoints de login/register: 5 req / 15 min (protección contra fuerza bruta)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => process.env['NODE_ENV'] === 'test',
  message: {
    error: 'Too Many Requests',
    message: 'Demasiados intentos de autenticación, por favor intenta de nuevo en 15 minutos',
  },
});

// CORS whitelist — orígenes permitidos
const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:3001',
  process.env['CLIENT_URL'],
].filter(Boolean) as string[];

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Permitir solicitudes sin origen (ej. Postman, curl, server-to-server)
    if (!origin || ALLOWED_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS bloqueado: origen ${origin} no está autorizado`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
