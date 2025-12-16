-- CreateEnum
CREATE TYPE "Metric" AS ENUM ('AIR', 'AREA', 'CO2', 'EPI', 'FOREST');

-- CreateTable
CREATE TABLE "Country" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Country_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Source" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT,
    "fileName" TEXT,
    "fileType" TEXT,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rawContent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Source_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RawRow" (
    "id" SERIAL NOT NULL,
    "sourceId" INTEGER NOT NULL,
    "dataset" TEXT NOT NULL,
    "rowIndex" INTEGER NOT NULL,
    "rawJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RawRow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Measurement" (
    "id" SERIAL NOT NULL,
    "countryId" INTEGER NOT NULL,
    "metric" "Metric" NOT NULL,
    "year" INTEGER,
    "numeric" DECIMAL(65,30),
    "rawValue" TEXT,
    "unit" TEXT,
    "meta" JSONB,
    "sourceId" INTEGER,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Measurement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AirData" (
    "id" SERIAL NOT NULL,
    "countryId" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "value" DECIMAL(65,30),
    "rawValue" TEXT,
    "sourceId" INTEGER,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AirData_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AreaData" (
    "id" SERIAL NOT NULL,
    "countryId" INTEGER NOT NULL,
    "rank" INTEGER,
    "sq_km" DECIMAL(65,30),
    "date_of_info" TEXT,
    "rawRow" JSONB,
    "sourceId" INTEGER,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AreaData_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CO2Data" (
    "id" SERIAL NOT NULL,
    "countryId" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "co2_emissions_tons" DECIMAL(65,30),
    "one_year_change" TEXT,
    "population" DECIMAL(65,30),
    "per_capita" DECIMAL(65,30),
    "share_of_world" TEXT,
    "rawRow" JSONB,
    "sourceId" INTEGER,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CO2Data_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EPIData" (
    "id" SERIAL NOT NULL,
    "countryId" INTEGER NOT NULL,
    "rank" INTEGER,
    "epi_score" DECIMAL(65,30),
    "ten_year_change" TEXT,
    "rawRow" JSONB,
    "sourceId" INTEGER,

    CONSTRAINT "EPIData_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ForestData" (
    "id" SERIAL NOT NULL,
    "countryId" INTEGER NOT NULL,
    "forest_area_percent" DECIMAL(65,30),
    "global_rank" INTEGER,
    "available_data" TEXT,
    "rawRow" JSONB,
    "sourceId" INTEGER,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ForestData_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaskRun" (
    "id" SERIAL NOT NULL,
    "taskName" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "executedAt" TIMESTAMP(3) NOT NULL,
    "message" TEXT,

    CONSTRAINT "TaskRun_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Country_name_key" ON "Country"("name");

-- CreateIndex
CREATE INDEX "Measurement_countryId_metric_year_idx" ON "Measurement"("countryId", "metric", "year");

-- CreateIndex
CREATE INDEX "AirData_countryId_year_idx" ON "AirData"("countryId", "year");

-- CreateIndex
CREATE INDEX "AreaData_countryId_idx" ON "AreaData"("countryId");

-- CreateIndex
CREATE INDEX "ForestData_countryId_idx" ON "ForestData"("countryId");

-- AddForeignKey
ALTER TABLE "RawRow" ADD CONSTRAINT "RawRow_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Measurement" ADD CONSTRAINT "Measurement_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Measurement" ADD CONSTRAINT "Measurement_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AirData" ADD CONSTRAINT "AirData_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AirData" ADD CONSTRAINT "AirData_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AreaData" ADD CONSTRAINT "AreaData_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AreaData" ADD CONSTRAINT "AreaData_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CO2Data" ADD CONSTRAINT "CO2Data_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CO2Data" ADD CONSTRAINT "CO2Data_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EPIData" ADD CONSTRAINT "EPIData_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EPIData" ADD CONSTRAINT "EPIData_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ForestData" ADD CONSTRAINT "ForestData_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ForestData" ADD CONSTRAINT "ForestData_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source"("id") ON DELETE SET NULL ON UPDATE CASCADE;
