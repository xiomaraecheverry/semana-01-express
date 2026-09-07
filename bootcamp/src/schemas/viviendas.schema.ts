import { z } from 'zod';

export const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const idSchema = z.string().regex(objectIdRegex, {
  message: 'El ID debe ser un ObjectId válido de 24 caracteres hexadecimales',
});

export const objectIdSchema = idSchema;

export const createViviendaSchema = z
  .object({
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
      .optional()
      .default(null),
    estado: z
      .enum(['Asignada', 'Disponible'], {
        errorMap: () => ({ message: 'El estado debe ser "Asignada" o "Disponible"' }),
      })
      .default('Disponible'),
    cooperativa: z
      .string()
      .regex(objectIdRegex, 'El ID de la cooperativa debe ser un ObjectId válido')
      .optional(),
    cooperativaId: z
      .string()
      .regex(objectIdRegex, 'El ID de la cooperativa debe ser un ObjectId válido')
      .optional(),
  })
  .refine((data) => Boolean(data.cooperativa || data.cooperativaId), {
    message: 'La referencia a la cooperativa (cooperativa o cooperativaId) es obligatoria',
    path: ['cooperativa'],
  })
  .transform((data) => ({
    codigo: data.codigo,
    direccion: data.direccion,
    areaMetrosCuadrados: data.areaMetrosCuadrados,
    valorEstimado: data.valorEstimado,
    asociadoAsignado: data.asociadoAsignado,
    estado: data.estado,
    cooperativa: (data.cooperativa ?? data.cooperativaId) as string,
  }));

export const updateViviendaSchema = z
  .object({
    codigo: z.string().min(1, 'El código no puede estar vacío').trim().optional(),
    direccion: z.string().min(1, 'La dirección no puede estar vacía').trim().optional(),
    areaMetrosCuadrados: z.number().positive('El área debe ser un número positivo').optional(),
    valorEstimado: z.number().positive('El valor estimado debe ser un número positivo').optional(),
    asociadoAsignado: z.string().trim().nullable().optional(),
    estado: z
      .enum(['Asignada', 'Disponible'], {
        errorMap: () => ({ message: 'El estado debe ser "Asignada" o "Disponible"' }),
      })
      .optional(),
    cooperativa: z
      .string()
      .regex(objectIdRegex, 'El ID de la cooperativa debe ser un ObjectId válido')
      .optional(),
    cooperativaId: z
      .string()
      .regex(objectIdRegex, 'El ID de la cooperativa debe ser un ObjectId válido')
      .optional(),
  })
  .transform((data) => {
    const res: Record<string, unknown> = { ...data };
    if (data.cooperativaId && !data.cooperativa) {
      res['cooperativa'] = data.cooperativaId;
      delete res['cooperativaId'];
    }
    return res as Partial<{
      codigo: string;
      direccion: string;
      areaMetrosCuadrados: number;
      valorEstimado: number;
      asociadoAsignado: string | null;
      estado: 'Asignada' | 'Disponible';
      cooperativa: string;
    }>;
  });

export type CreateViviendaDto = z.infer<typeof createViviendaSchema>;
export type UpdateViviendaDto = z.infer<typeof updateViviendaSchema>;
