import { Schema, model, Document, Types } from 'mongoose';

export type EstadoVivienda = 'Disponible' | 'Asignada';

export interface IVivienda {
  codigo: string;
  direccion: string;
  areaMetrosCuadrados: number;
  valorEstimado: number;
  asociadoAsignado?: string | null;
  estado: EstadoVivienda;
  cooperativa: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

export type ViviendaDocument = IVivienda & Document;

const viviendaSchema = new Schema<IVivienda>(
  {
    codigo: {
      type: String,
      required: [true, 'El código de la vivienda es requerido'],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: [50, 'El código no puede exceder 50 caracteres'],
    },
    direccion: {
      type: String,
      required: [true, 'La dirección es requerida'],
      trim: true,
      maxlength: [200, 'La dirección no puede exceder 200 caracteres'],
    },
    areaMetrosCuadrados: {
      type: Number,
      required: [true, 'El área en metros cuadrados es requerida'],
      min: [1, 'El área debe ser mayor a 0'],
    },
    valorEstimado: {
      type: Number,
      required: [true, 'El valor estimado es requerido'],
      min: [0, 'El valor estimado no puede ser negativo'],
    },
    asociadoAsignado: {
      type: String,
      trim: true,
      default: null,
    },
    estado: {
      type: String,
      enum: {
        values: ['Disponible', 'Asignada'],
        message: 'El estado debe ser Disponible o Asignada',
      },
      default: 'Disponible',
    },
    cooperativa: {
      type: Schema.Types.ObjectId,
      ref: 'Cooperativa',
      required: [true, 'La referencia a la cooperativa es requerida'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const Vivienda = model<IVivienda>('Vivienda', viviendaSchema);
