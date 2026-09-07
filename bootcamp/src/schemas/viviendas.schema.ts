import { z } from 'zod';

export const idSchema = z.string().uuid({
  message: 'El id debe ser un UUID válido',
});

export const createViviendaSchema = z.object({
  codigo: z
    .string({ required_error: 'El código es obligatorio' })
    .min(1, 'El código no puede estar vacío')
    .trim(),
  direccion: z
    .string({ required_error: 'La dirección es obligatoria' })
    .min(1, 'La dirección no puede estar vacía')
    .trim(),
  areaMetrosCuadrados: z
    .number({ required_error: 'El área en metros cuadrados es obligatoria' })
    .positive('El área debe ser un número positivo'),
  valorEstimado: z
    .number({ required_error: 'El valor estimado es obligatorio' })
    .positive('El valor estimado debe ser un número positivo'),
  asociadoAsignado: z
    .string()
    .trim()
    .nullable()
    .default(null),
  estado: z.enum(['Asignada', 'Disponible'], {
    errorMap: () => ({ message: 'El estado debe ser "Asignada" o "Disponible"' }),
  }),
  cooperativaId: z
    .string({ required_error: 'El ID de la cooperativa es obligatorio' })
    .uuid('El ID de la cooperativa debe ser un UUID válido'),
});

export const updateViviendaSchema = createViviendaSchema.partial();

export type CreateViviendaDto = z.infer<typeof createViviendaSchema>;
export type UpdateViviendaDto = z.infer<typeof updateViviendaSchema>;
