import { Router } from 'express';
import * as controller from '../controllers/cooperativas.controller';

const router = Router();

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.patch('/:id', controller.update);
router.delete('/:id', controller.remove);

export { router as cooperativasRouter };
export default router;
