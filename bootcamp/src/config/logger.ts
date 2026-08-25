import { createLogger, format, transports } from 'winston';
import morgan from 'morgan';

const isDev = process.env.NODE_ENV !== 'production';

// Formato personalizado para la consola en desarrollo
const devFormat = format.printf(({ timestamp, level, message }) => {
  return `[${timestamp}] ${level}: ${message}`;
});

export const logger = createLogger({
  level: isDev ? 'http' : 'warn',
  format: format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    isDev ? format.combine(format.colorize(), devFormat) : format.json()
  ),
  transports: [
    new transports.Console(),
    ...(isDev ? [] : [
      new transports.File({ filename: 'logs/error.log', level: 'error' })
    ])
  ],
});

export const morganStream = {
  write: (message: string) => logger.http(message.trim())
};

const morganFormat = isDev ? 'dev' : 'combined';
export const morganMiddleware = morgan(morganFormat, { stream: morganStream });
