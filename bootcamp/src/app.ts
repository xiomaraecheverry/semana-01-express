import express from 'express';
import type { Application, Request, Response } from 'express';
import cookieParser from 'cookie-parser';
import { authRouter } from './routes/auth.routes';
import { viviendasRouter } from './routes/viviendas.routes';
import { cooperativasRouter } from './routes/cooperativas.routes';
import { authMiddleware } from './middlewares/auth.middleware';
import { morganMiddleware } from './config/logger';
import { notFound } from './middlewares/notFound';
import { errorHandler } from './middlewares/errorHandler';

export function createApp(): Application {
  const app = express();

  // 1. Parsear peticiones JSON y cookies
  app.use(express.json());
  app.use(cookieParser());

  // 2. Logger HTTP Morgan + Winston
  app.use(morganMiddleware);

  // 3. Health check público
  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 4. Rutas de autenticación (públicas y protegidas con auth)
  app.use('/api/v1/auth', authRouter);

  // 5. Rutas de recursos protegidas con authMiddleware
  app.use('/api/v1/viviendas', authMiddleware, viviendasRouter);
  app.use('/api/v1/cooperativas', authMiddleware, cooperativasRouter);

  // 6. Manejador de rutas no encontradas (404)
  app.use(notFound);

  // 7. Manejador de errores global (4 parámetros)
  app.use(errorHandler);

  return app;
}

export const app = createApp();
export default app;
