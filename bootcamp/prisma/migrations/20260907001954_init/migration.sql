-- CreateEnum
CREATE TYPE "EstadoVivienda" AS ENUM ('Asignada', 'Disponible');

-- CreateTable
CREATE TABLE "cooperativas" (
    "id" UUID NOT NULL,
    "nombre" TEXT NOT NULL,
    "nit" TEXT NOT NULL,
    "direccion" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cooperativas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "viviendas" (
    "id" UUID NOT NULL,
    "codigo" TEXT NOT NULL,
    "direccion" TEXT NOT NULL,
    "areaMetrosCuadrados" DOUBLE PRECISION NOT NULL,
    "valorEstimado" DOUBLE PRECISION NOT NULL,
    "asociadoAsignado" TEXT,
    "estado" "EstadoVivienda" NOT NULL DEFAULT 'Disponible',
    "cooperativaId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "viviendas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cooperativas_nombre_key" ON "cooperativas"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "cooperativas_nit_key" ON "cooperativas"("nit");

-- CreateIndex
CREATE UNIQUE INDEX "viviendas_codigo_key" ON "viviendas"("codigo");

-- AddForeignKey
ALTER TABLE "viviendas" ADD CONSTRAINT "viviendas_cooperativaId_fkey" FOREIGN KEY ("cooperativaId") REFERENCES "cooperativas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
