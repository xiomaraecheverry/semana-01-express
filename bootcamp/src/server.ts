import 'dotenv/config';
import { createApp } from './app';
import { logger } from './config/logger';
import { connectDB, disconnectDB } from './lib/mongoose';

const PORT = Number(process.env['PORT'] ?? 3000);
const app = createApp();

async function main(): Promise<void> {
  // Conectar a la base de datos antes de iniciar el servidor
  await connectDB();

  const server = app.listen(PORT, () => {
    logger.info(`Servidor escuchando en http://localhost:${PORT}`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info(`Señal ${signal} recibida. Cerrando servidor y desconectando base de datos...`);
    server.close(async () => {
      await disconnectDB();
      logger.info('Servidor cerrado. Proceso finalizado.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));
}

main().catch((err: unknown) => {
  logger.error('Error fatal al iniciar la aplicación:', { error: err });
  process.exit(1);
});
