import mongoose from 'mongoose';
import { logger } from '../config/logger';

export async function connectDB(): Promise<void> {
  const uri = process.env['MONGODB_URI'];
  if (!uri) {
    throw new Error('MONGODB_URI no está definida en las variables de entorno');
  }

  if (mongoose.connection.readyState >= 1) {
    return;
  }

  try {
    await mongoose.connect(uri);
    logger.info(' Conectado exitosamente a MongoDB');
  } catch (error) {
    logger.error(` Error conectando a MongoDB: ${error instanceof Error ? error.message : String(error)}`);
    throw error;
  }
}

export async function disconnectDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info(' Desconectado de MongoDB');
  }
}
