import express from 'express';
import type { Application, Request, Response } from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import cors from 'cors';
import mongoSanitize from 'express-mongo-sanitize';
import { globalLimiter, corsOptions } from './config/security';
import { authRouter } from './routes/auth.routes';
import { userRoutes } from './routes/user.routes';
import { viviendasRouter } from './routes/viviendas.routes';
import { cooperativasRouter } from './routes/cooperativas.routes';
import { morganMiddleware } from './config/logger';
import { notFound } from './middlewares/notFound';
import { errorHandler } from './middlewares/errorHandler';

export function createApp(): Application {
  const app = express();

  // 1. Capas de Seguridad HTTP: Helmet y Rate Limiting global
  app.use(helmet());
  app.use(globalLimiter);

  // 2. CORS con whitelist y preflight
  app.use(cors(corsOptions));

  // 3. Body parsers y Cookie parser
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // 4. Sanitización contra NoSQL Injection (Express 5 compatible)
  app.use((req, _res, next) => {
    if (req.body) mongoSanitize.sanitize(req.body);
    if (req.params) mongoSanitize.sanitize(req.params);
    next();
  });

  // 5. Logger HTTP Morgan + Winston
  app.use(morganMiddleware);

  // 6. Health check público
  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.get('/api/v1/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 7. Rutas del sistema
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/users', userRoutes);
  app.use('/api/v1/viviendas', viviendasRouter);
  app.use('/api/v1/cooperativas', cooperativasRouter);

  // 8. Manejador de rutas no encontradas (404)
  app.use(notFound);

  // 9. Manejador de errores global
  app.use(errorHandler);

  return app;
}

export const app = createApp();
export default app;
