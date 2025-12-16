import fetch from 'node-fetch';
import * as cheerio from 'cheerio';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Путь к каталогу с CSV (src/data)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '../data');

// Убедиться, что каталог data существует перед записью
function ensureDataDir() {
  try {
    fs.mkdirSync(dataDir, { recursive: true });
  } catch (err) {
    console.error('Не удалось создать каталог data:', err);
    throw err;
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// для загрузки с повтором при 202
async function fetchWithRetry(url, retries = 5, delay = 2000) {
  for (let i = 0; i < retries; i++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000); // 30 сек таймаут
      
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (response.status === 200) {
        // Всё хорошо — возвращаем HTML
        return await response.text();
      }

      if (response.status === 202) {
        console.log(`Ответ 202 (попытка ${i+1}/${retries}). Ждём ${delay/1000} сек...`);
        await sleep(delay);
        continue; // повторяем запрос
      }

      // Если ошибка другая — кидаем исключение
      throw new Error(`Ошибка HTTP: ${response.status}`);
    } catch (err) {
      if (i < retries - 1) {
        console.log(`  Попытка ${i+1} не удалась, повторяю через ${delay/1000} сек...`);
        await sleep(delay);
      } else {
        throw err;
      }
    }
  }

  throw new Error("Превышено число повторных попыток");
}

// для объединения массивов
function mergeArrays(countriesArr, statsArr) {
  const result = [];
  const length = Math.min(countriesArr.length, statsArr.length);

  for (let i = 0; i < length; i++) {
    const country = countriesArr[i]?.elem1 || null;
    const stats = statsArr[i] || {};

    // Страна всегда под ключом Country
    result.push({ elem0: country, ...stats });
  }

  return result;
}

// для извлечения данных
async function getDataFromSite(seek_for, url, from = 0, step = 1, end_before = 0) {

  const html = await fetchWithRetry(url, 5, 60000);
  const $ = cheerio.load(html);

  const cityBlocks = $(seek_for);

  const arr = [];

  for (let i = from; i < cityBlocks.length - end_before; i += step) {
    const group = {};

    for (let j = 0; j < step; j++) {
      //const child = cityBlocks[i + j]?.children?.[0]?.data || null;
      const child = $(cityBlocks[i + j]).text().trim() || null;
      group[`elem${j + 1}`] = child;
    }

    if(i == from || i == cityBlocks.length - end_before - step){
      //console.log(`Группа ${(i - from) / step + 1}:`, group);
    }
    arr.push(group);
  }

  return arr;
}

// для переименования ключей
function renameKeys(dataArray, keyMap) {
  return dataArray.map(item => {
    const newItem = {};
    for (const [oldKey, newKey] of Object.entries(keyMap)) {
      if (item.hasOwnProperty(oldKey)) {
        newItem[newKey] = item[oldKey];
      }
    }
    return newItem;
  });
}

// для преобразования массива в CSV
function toCSV(dataArray) {
  if (!dataArray || dataArray.length === 0) return "";

  // Берём заголовки по ключам первого объекта
  const headers = Object.keys(dataArray[0]);

  // Собираем строки
  const rows = dataArray.map(obj =>
    headers.map(h => `"${(obj[h] ?? "").toString().replace(/"/g, '""')}"`).join(",")
  );

  // Склеиваем
  return [headers.join(","), ...rows].join("\n");
}


async function get_air(){
  const airNumbers = await getDataFromSite(
    "div.rounded-sm",
    "https://www.iqair.com/ca/world-most-polluted-countries",
    1,
    7,
    1
  );
  
  const airCountries = await getDataFromSite(
    "div.text-input-text",
    "https://www.iqair.com/ca/world-most-polluted-countries",
    0,
    1
  );
  
  const air = mergeArrays(airCountries, airNumbers);
  
  const airKeyMap = {
    elem0: "Country",
    elem1: "Air_2024",
    elem2: "Air_2023",
    elem3: "Air_2022",
    elem4: "Air_2021",
    elem5: "Air_2020",
    elem6: "Air_2019",
    elem7: "Air_2018"
  };
  
  const airResult = renameKeys(air, airKeyMap);
  
  return airResult;
}

async function get_co2(){
  const co2Countries = await getDataFromSite(
    "a.transition-all.duration-200.text-lime-600",
    "https://www.worldometers.info/co2-emissions/co2-emissions-by-country",
    2,
    1,
    5
  );

  const co2Numbers = await getDataFromSite(
    "td.px-2.border-e.border-zinc-200.text-end",
    "https://www.worldometers.info/co2-emissions/co2-emissions-by-country",
    0,
    5
  );

  const co2 = await mergeArrays(co2Countries, co2Numbers);

  // Сопоставление старых ключей новым
  const co2KeyMap = {
    elem0: "Country",
    elem1: "CO2_emissions_tons_2022",
    elem2: "One_Year_Change",
    elem3: "Population_2022",
    elem4: "Per_Capita",
    elem5: "Share_of_World"
  };

  const co2Result = renameKeys(co2, co2KeyMap);
  
  return co2Result;
}

async function get_area(){
  const area = await getDataFromSite(
    "td",
    "https://www.cia.gov/the-world-factbook/field/area/country-comparison/",
    0,
    4
  );

  // Сопоставление старых ключей новым
  const areaKeyMap = {
    elem1: "Rank",
    elem2: "Country",
    elem3: "Sq_Km",
    elem4: "Date_of_Information"
  };

  const areaResult = renameKeys(area, areaKeyMap);
  
  return areaResult;
}

async function get_forest(){
  const forest = await getDataFromSite(
    "td",
    "https://www.theglobaleconomy.com/rankings/forest_area/",
    0,
    4
  );

  // Сопоставление старых ключей новым
  const forestKeyMap = {
    elem1: "Country",
    elem2: "Forest_area_percent",
    elem3: "Global_rank",
    elem4: "Available_data"
  };

  const forestResult = renameKeys(forest, forestKeyMap);
  
  return forestResult;
}

async function get_epi(){
  const epi = await getDataFromSite(
    "td",
    "https://epi.yale.edu/measure/2024/WMG",
    0,
    4
  );

  // Сопоставление старых ключей новым
  const epiKeyMap = {
    elem1: "Country",
    elem2: "Rank",
    elem3: "EPI_Score",
    elem4: "Ten_Year_Change"
  };

  const epiResult = renameKeys(epi, epiKeyMap);
  
  return epiResult;
}


async function main() {
  const air_data = await get_air();
  const co2_data = await get_co2();
  const area_data = await get_area();
  const forest_data = await get_forest();
  const epi_data = await get_epi();

  console.log("AIR:", air_data[0]);
  console.log("CO₂:", co2_data[0]);
  console.log("AREA:", area_data[0]);
  console.log("FOREST:", forest_data[0]);  
  console.log("EPI:", epi_data[0]);

  ensureDataDir();
  if (air_data) fs.writeFileSync(path.join(dataDir, "air.csv"), toCSV(air_data));
  if (co2_data) fs.writeFileSync(path.join(dataDir, "co2.csv"), toCSV(co2_data));
  if (area_data) fs.writeFileSync(path.join(dataDir, "area.csv"), toCSV(area_data));
  if (forest_data) fs.writeFileSync(path.join(dataDir, "forest.csv"), toCSV(forest_data));
  if (epi_data) fs.writeFileSync(path.join(dataDir, "epi.csv"), toCSV(epi_data));
}

// Функция для безопасного сбора данных с обработкой ошибок
async function safeGetData(name, fn) {
  try {
    console.log(`  ✓ Собираю ${name}...`);
    const data = await fn();
    console.log(`  ✓ ${name} успешно собраны (${data.length} записей)`);
    return data;
  } catch (error) {
    console.warn(`  ⚠ Ошибка при сборе ${name}: ${error.message}`);
    console.log(`  ℹ Пропускаю ${name}, буду использовать старые данные...`);
    return null;
  }
}

// Функция для автоматического обновления всех CSV файлов
export async function updateAllCsvFiles() {
  console.log("Начинается сбор данных с веб-сайтов...");
  
  try {
    const air_data = await safeGetData("Данные о качестве воздуха (IQAir)", get_air);
    const co2_data = await safeGetData("Данные о выбросах CO₂ (Worldometers)", get_co2);
    const area_data = await safeGetData("Данные о площади стран (CIA)", get_area);
    const forest_data = await safeGetData("Данные о лесном покрове (TheGlobalEconomy)", get_forest);
    const epi_data = await safeGetData("Данные о EPI (Yale)", get_epi);

    console.log("Начинаю сохранение в CSV файлы...");

    // Сохраняем только те данные, которые успешно собрали
    ensureDataDir();
    if (air_data) fs.writeFileSync(path.join(dataDir, "air.csv"), toCSV(air_data));
    if (co2_data) fs.writeFileSync(path.join(dataDir, "co2.csv"), toCSV(co2_data));
    if (area_data) fs.writeFileSync(path.join(dataDir, "area.csv"), toCSV(area_data));
    if (forest_data) fs.writeFileSync(path.join(dataDir, "forest.csv"), toCSV(forest_data));
    if (epi_data) fs.writeFileSync(path.join(dataDir, "epi.csv"), toCSV(epi_data));

    const successCount = [air_data, co2_data, area_data, forest_data, epi_data].filter(d => d).length;
    console.log(`✓ CSV файлы обновлены (${successCount}/5 источников успешно)`);
    return true;
  } catch (error) {
    console.error("Критическая ошибка при сборе данных с веб-сайтов:", error);
    throw error;
  }
}

// Запускаем main() только если файл запущен напрямую
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export {
  get_air,
  get_co2,
  get_area,
  get_forest,
  get_epi
};
