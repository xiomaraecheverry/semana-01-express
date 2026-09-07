import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';
import * as usersRepository from '../repositories/users.repository';

export async function getDashboard(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) throw new AppError(401, 'No autenticado');
    res.json({
      message: 'Bienvenido a tu panel de control',
      data: { userId: req.user.sub, email: req.user.email, role: req.user.role },
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminUsers(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const users = await usersRepository.findAll();
    res.json({
      message: 'Listado de usuarios del sistema (solo administradores)',
      total: users.length,
      data: users,
    });
  } catch (err) {
    next(err);
  }
}

export async function getPublic(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    res.json({
      message: 'Ruta pública accesible sin autenticación',
      sistema: 'Cooperativa de Viviendas API',
      version: '1.0.0',
    });
  } catch (err) {
    next(err);
  }
}
