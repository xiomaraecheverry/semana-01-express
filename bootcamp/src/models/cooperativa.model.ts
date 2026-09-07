import { Schema, model, Document } from 'mongoose';

export interface ICooperativa {
  nombre: string;
  nit: string;
  direccion: string;
  telefono: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CooperativaDocument = ICooperativa & Document;

const cooperativaSchema = new Schema<ICooperativa>(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre de la cooperativa es requerido'],
      trim: true,
      maxlength: [100, 'El nombre no puede exceder 100 caracteres'],
      unique: true,
    },
    nit: {
      type: String,
      required: [true, 'El NIT de la cooperativa es requerido'],
      trim: true,
      maxlength: [20, 'El NIT no puede exceder 20 caracteres'],
      unique: true,
    },
    direccion: {
      type: String,
      required: [true, 'La dirección es requerida'],
      trim: true,
      maxlength: [200, 'La dirección no puede exceder 200 caracteres'],
    },
    telefono: {
      type: String,
      required: [true, 'El teléfono es requerido'],
      trim: true,
      maxlength: [20, 'El teléfono no puede exceder 20 caracteres'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const Cooperativa = model<ICooperativa>('Cooperativa', cooperativaSchema);
