import { Router } from 'express';
import * as controller from '../controllers/viviendas.controller';

export const viviendasRouter = Router();

viviendasRouter.get('/', controller.getAll);
viviendasRouter.get('/:id', controller.getById);
viviendasRouter.post('/', controller.create);
viviendasRouter.put('/:id', controller.update);
viviendasRouter.delete('/:id', controller.remove);
