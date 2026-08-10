import express from 'express';
import type { Application, Request, Response, NextFunction } from 'express';
import { viviendasRouter } from './routes/viviendas.routes';

export function createApp(): Application {
  const app = express();

  // 1. Middleware para interpretar peticiones en formato JSON
  app.use(express.json());

  // 2. Logger personalizado
  app.use((req: Request, res: Response, next: NextFunction) => {
    const startTime = Date.now();
    
    // Escuchar el evento 'finish' cuando la respuesta HTTP se haya completado
    res.on('finish', () => {
      const duration = Date.now() - startTime;
      console.log(`[LOG] ${req.method} ${req.originalUrl} - Status: ${res.statusCode} (${duration}ms)`);
    });
    
    next();
  });

  // 3. Health check
  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 4. Rutas del recurso principal (viviendas)
  app.use('/api/v1/viviendas', viviendasRouter);

  // 5. Manejador de rutas no encontradas (404)
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Ruta no encontrada (Route not found)' });
  });

  // 6. Manejador de errores global
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[Error Global]:', err);
    res.status(500).json({
      error: 'Error interno del servidor (Internal Server Error)',
      message: err.message
    });
  });

  return app;
}
