import { Router } from 'express';
import * as controller from '../controllers/cooperativas.controller';

export const cooperativasRouter = Router();

cooperativasRouter.get('/', controller.getAll);
cooperativasRouter.get('/:id', controller.getById);
cooperativasRouter.post('/', controller.create);
cooperativasRouter.put('/:id', controller.update);
cooperativasRouter.delete('/:id', controller.remove);
