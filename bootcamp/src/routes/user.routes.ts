import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/requireRole';

const router = Router();

// Ruta pública sin autenticación
router.get('/public', userController.getPublic);

// Ruta protegida para cualquier usuario autenticado (user y admin)
router.get('/dashboard', authMiddleware, userController.getDashboard);

// Ruta protegida exclusiva para administradores (admin)
router.get('/admin/users', authMiddleware, requireRole('admin'), userController.getAdminUsers);

export { router as userRoutes };
export default router;
