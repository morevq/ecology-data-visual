import cron from "node-cron";
import {
  importAirCsv,
  importAreaCsv,
  importCO2Csv,
  importEpiCsv,
  importForestCsv
} from "./importer/importer.js";
import { updateAllCsvFiles } from "./get_from_web/get_from_web.js";

let isRunning = false;

export function startScheduler(time) {
  // CRON: запуск каждый time
  cron.schedule(
    time,
    async () => {
      if (isRunning) {
        console.log("Задача уже выполняется. Новый запуск заблокирован.");
        return;
      }

      console.log("Запуск задачи обновления данных");
      isRunning = true;

      try {
        // Сначала собираем свежие данные с веб-сайтов
        console.log("Шаг 1/2: Сбор данных с веб-сайтов...");
        await updateAllCsvFiles();
        
        // Затем импортируем обновлённые данные в базу
        console.log("Шаг 2/2: Импорт данных в базу...");
        await importAirCsv();
        await importAreaCsv();
        await importCO2Csv();
        await importEpiCsv();
        await importForestCsv();

        console.log("Обновление данных завершено успешно");
      } catch (err) {
        console.error("Ошибка в процессе выполнения задачи:", err);
      } finally {
        isRunning = false;
      }
    },
    {
      timezone: "Europe/Moscow",
    }
  );

  console.log("Планировщик запущен. Ожидание ближайшего запуска...");
}
