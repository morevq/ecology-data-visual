import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import indexRouter from './routes/index.js';
import { startScheduler } from './scheduler.js';
// dotenv загружается в prismaClient.js

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));
app.use(express.json());

// Логирование запросов
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use(express.static(path.join(__dirname, '../public')));
app.use('/', indexRouter);

// Обработчик ошибок
app.use((err, req, res, next) => {
  console.error('ERROR:', err);
  res.status(500).json({ error: err.message });
});

app.listen(3000, () => {
  console.log('Сервер запущен на http://localhost:3000');
  
  // Запускаем планировщик обновления данных каждые 15 минут
  startScheduler("*/15 * * * *");
  console.log('Планировщик активирован: данные будут обновляться каждые 15 минут');
});
