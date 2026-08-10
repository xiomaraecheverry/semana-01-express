import { Router } from 'express';
import * as store from '../store';

export const viviendasRouter = Router();

// GET / — Listar todas las viviendas
viviendasRouter.get('/', (_req, res) => {
  res.json(store.getAll());
});

// GET /:id — Obtener una vivienda por ID
viviendasRouter.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const vivienda = store.getById(id);
  if (!vivienda) {
    res.status(404).json({ error: 'Vivienda no encontrada' });
    return;
  }
  res.json(vivienda);
});

// POST / — Crear una nueva vivienda
viviendasRouter.post('/', (req, res) => {
  const newVivienda = store.create(req.body);
  res.status(201).json(newVivienda);
});

// PUT /:id — Actualizar una vivienda
viviendasRouter.put('/:id', (req, res) => {
  const id = Number(req.params.id);
  const updatedVivienda = store.update(id, req.body);
  if (!updatedVivienda) {
    res.status(404).json({ error: 'Vivienda no encontrada' });
    return;
  }
  res.json(updatedVivienda);
});

// DELETE /:id — Eliminar una vivienda
viviendasRouter.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const removed = store.remove(id);
  if (!removed) {
    res.status(404).json({ error: 'Vivienda no encontrada' });
    return;
  }
  res.status(204).send();
});
