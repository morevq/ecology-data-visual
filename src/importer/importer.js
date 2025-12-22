import prisma from "../prismaClient.js";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { parse } from "csv-parse";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, "../data");

// Логирование задач
async function logTask(taskName, status, message = "") {
  return prisma.taskRun.create({
    data: { taskName, status, message, executedAt: new Date() },
  });
}

// Проверяем, есть ли уже такая запись
async function recordExists(model, where) {
  const found = await model.findFirst({ where, select: { id: true } });
  return Boolean(found);
}

// Чтение CSV
async function readCsv(fileName) {
  const content = await fs.readFile(path.join(dataDir, fileName), "utf-8");
  return new Promise((resolve, reject) => {
    parse(content, { columns: true, skip_empty_lines: true }, (err, output) => {
      if (err) reject(err);
      else resolve(output);
    });
  });
}

//  Импорт AIR 
export async function importAirCsv() {
  const taskName = "importAir";
  const rows = await readCsv("air.csv");

  try {
    for (const row of rows) {
      const yearCols = Object.keys(row).filter((k) => k.startsWith("Air_"));
      for (const yearCol of yearCols) {
        const year = parseInt(yearCol.replace("Air_", ""));
        const value = row[yearCol] === "--" ? null : parseFloat(row[yearCol]);

        const exists = await recordExists(prisma.airData, {
          year,
          value,
          country: { name: row.Country },
        });
        if (exists) continue;

        await prisma.airData.create({
          data: {
            year,
            value,
            country: {
              connectOrCreate: {
                where: { name: row.Country },
                create: { name: row.Country },
              },
            },
          },
        });
      }
    }
    await logTask(taskName, "success", `Imported AIR (${rows.length} rows)`);
  } catch (err) {
    await logTask(taskName, "failed", err.message);
    console.error(`Task ${taskName} failed:`, err);
  }
}

//  Импорт CO2 
export async function importCO2Csv() {
  const taskName = "importCO2";
  const rows = await readCsv("co2.csv");

  try {
    for (const row of rows) {
      const exists = await recordExists(prisma.cO2Data, {
        year: 2022,
        co2_emissions_tons: parseFloat(row.CO2_emissions_tons_2022.replace(/,/g, "")) || null,
        one_year_change: row.One_Year_Change || null,
        per_capita: parseFloat(row.Per_Capita.replace(/,/g, "")) || null,
        share_of_world: row.Share_of_World || null,
        population: parseFloat(row.Population_2022.replace(/,/g, "")) || null,
        country: { name: row.Country },
      });
      if (exists) continue;

      await prisma.cO2Data.create({
        data: {
          year: 2022,
          co2_emissions_tons: parseFloat(row.CO2_emissions_tons_2022.replace(/,/g, "")) || null,
          one_year_change: row.One_Year_Change || null,
          per_capita: parseFloat(row.Per_Capita.replace(/,/g, "")) || null,
          share_of_world: row.Share_of_World || null,
          population: parseFloat(row.Population_2022.replace(/,/g, "")) || null,
          country: {
            connectOrCreate: {
              where: { name: row.Country },
              create: { name: row.Country },
            },
          },
        },
      });
    }
    await logTask(taskName, "success", `Imported CO2 (${rows.length} rows)`);
  } catch (err) {
    await logTask(taskName, "failed", err.message);
    console.error(`Task ${taskName} failed:`, err);
  }
}

//  Импорт AREA 
export async function importAreaCsv() {
  const taskName = "importArea";
  const rows = await readCsv("area.csv");

  try {
    for (const row of rows) {
      const exists = await recordExists(prisma.areaData, {
        rank: parseInt(row.Rank) || null,
        sq_km: parseFloat(row.Sq_Km.replace(/,/g, "")) || null,
        date_of_info: row.Date_of_Information || null,
        country: { name: row.Country },
      });
      if (exists) continue;

      await prisma.areaData.create({
        data: {
          rank: parseInt(row.Rank) || null,
          sq_km: parseFloat(row.Sq_Km.replace(/,/g, "")) || null,
          date_of_info: row.Date_of_Information || null,
          country: {
            connectOrCreate: {
              where: { name: row.Country },
              create: { name: row.Country },
            },
          },
        },
      });
    }
    await logTask(taskName, "success", `Imported AREA (${rows.length} rows)`);
  } catch (err) {
    await logTask(taskName, "failed", err.message);
    console.error(`Task ${taskName} failed:`, err);
  }
}

//  Импорт FOREST 
export async function importForestCsv() {
  const taskName = "importForest";
  const rows = await readCsv("forest.csv");

  try {
    for (const row of rows) {
      const exists = await recordExists(prisma.forestData, {
        forest_area_percent: parseFloat(row.Forest_area_percent) || null,
        global_rank: parseInt(row.Global_rank) || null,
        available_data: row.Available_data || null,
        country: { name: row.Country },
      });
      if (exists) continue;

      await prisma.forestData.create({
        data: {
          forest_area_percent: parseFloat(row.Forest_area_percent) || null,
          global_rank: parseInt(row.Global_rank) || null,
          available_data: row.Available_data || null,
          country: {
            connectOrCreate: {
              where: { name: row.Country },
              create: { name: row.Country },
            },
          },
        },
      });
    }
    await logTask(taskName, "success", `Imported FOREST (${rows.length} rows)`);
  } catch (err) {
    await logTask(taskName, "failed", err.message);
    console.error(`Task ${taskName} failed:`, err);
  }
}

//  Импорт EPI 
export async function importEpiCsv() {
  const taskName = "importEpi";
  const rows = await readCsv("epi.csv");

  try {
    for (const row of rows) {
      const exists = await recordExists(prisma.ePIData, {
        rank: parseInt(row.Rank) || null,
        epi_score: parseFloat(row.EPI_Score) || null,
        ten_year_change: row.Ten_Year_Change || null,
        country: { name: row.Country },
      });
      if (exists) continue;

      await prisma.ePIData.create({
        data: {
          rank: parseInt(row.Rank) || null,
          epi_score: parseFloat(row.EPI_Score) || null,
          ten_year_change: row.Ten_Year_Change || null,
          country: {
            connectOrCreate: {
              where: { name: row.Country },
              create: { name: row.Country },
            },
          },
        },
      });
    }
    await logTask(taskName, "success", `Imported EPI (${rows.length} rows)`);
  } catch (err) {
    await logTask(taskName, "failed", err.message);
    console.error(`Task ${taskName} failed:`, err);
  }
}

//  Общий импорт всех CSV 
export async function importAllCsv() {
  await importAirCsv();
  await importCO2Csv();
  await importAreaCsv();
  await importForestCsv();
  await importEpiCsv();
  console.log("Все импорты завершены успешно.");
}
