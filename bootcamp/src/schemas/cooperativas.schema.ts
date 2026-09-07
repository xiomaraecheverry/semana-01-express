import { z } from 'zod';
import { objectIdRegex, idSchema } from './viviendas.schema';

export { idSchema, objectIdRegex };
export const objectIdSchema = idSchema;

export const createCooperativaSchema = z.object({
  nombre: z
    .string({ required_error: 'El nombre es obligatorio' })
    .min(1, 'El nombre no puede estar vacío')
    .trim(),
  nit: z
    .string({ required_error: 'El NIT es obligatorio' })
    .min(1, 'El NIT no puede estar vacío')
    .trim(),
  direccion: z
    .string({ required_error: 'La dirección es obligatoria' })
    .min(1, 'La dirección no puede estar vacía')
    .trim(),
  telefono: z
    .string({ required_error: 'El teléfono es obligatorio' })
    .min(1, 'El teléfono no puede estar vacío')
    .trim(),
});

export const updateCooperativaSchema = createCooperativaSchema.partial();

export type CreateCooperativaDto = z.infer<typeof createCooperativaSchema>;
export type UpdateCooperativaDto = z.infer<typeof updateCooperativaSchema>;
