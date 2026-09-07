import { Router } from 'express';
import * as controller from '../controllers/cooperativas.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/requireRole';

const router = Router();

// Todas las rutas de cooperativas requieren autenticación previa
router.use(authMiddleware);

// Lectura: accesible para cualquier usuario autenticado (user y admin)
router.get('/', controller.getAll);
router.get('/:id', controller.getById);

// Escritura y eliminación: exclusivas para administradores (RBAC)
router.post('/', requireRole('admin'), controller.create);
router.put('/:id', requireRole('admin'), controller.update);
router.patch('/:id', requireRole('admin'), controller.update);
router.delete('/:id', requireRole('admin'), controller.remove);

export { router as cooperativasRouter };
export default router;
