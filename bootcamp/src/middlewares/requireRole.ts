import { Request, Response, NextFunction, RequestHandler } from 'express';
import { AppError } from '../errors/AppError';

/**
 * Middleware de RBAC (Role-Based Access Control).
 * Verifica que req.user.role coincida con uno de los roles permitidos.
 * Debe ejecutarse SIEMPRE después de authMiddleware.
 */
export function requireRole(...roles: string[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(401, 'Autenticación requerida'));
    }

    const userRole = req.user.role as string;
    if (!roles.includes(userRole)) {
      return next(
        new AppError(
          403,
          `Acceso denegado: permisos insuficientes. Roles requeridos: ${roles.join(', ')}`
        )
      );
    }

    next();
  };
}
