import express from 'express';
import type { Application, Request, Response } from 'express';
import { viviendasRouter } from './routes/viviendas.routes';
import { cooperativasRouter } from './routes/cooperativas.routes';
import { morganMiddleware } from './config/logger';
import { notFound } from './middlewares/notFound';
import { errorHandler } from './middlewares/errorHandler';

export function createApp(): Application {
  const app = express();

  // 1. Middleware para interpretar peticiones en formato JSON
  app.use(express.json());

  // 2. Logger HTTP Morgan + Winston
  app.use(morganMiddleware);

  // 3. Health check
  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 4. Rutas de recursos
  app.use('/api/v1/viviendas', viviendasRouter);
  app.use('/api/v1/cooperativas', cooperativasRouter);

  // 5. Manejador de rutas no encontradas (404)
  app.use(notFound);

  // 6. Manejador de errores global (4 parámetros)
  app.use(errorHandler);

  return app;
}

export const app = createApp();
export default app;
