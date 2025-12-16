# 🌍 Ecology Data Visualization

Платформа для анализа и визуализации данных о состоянии природы по всему миру. Автоматически собирает последние данные качества воздуха, выбросов углекислого газа, лесного покрова и уровень экологического индекса.

![Node.js](https://img.shields.io/badge/Node.js-20+-green)
![Express](https://img.shields.io/badge/Express-5.2-blue)
![Prisma](https://img.shields.io/badge/Prisma-5.22-navy)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-blue)

## ✨ Что это?

Собирает и визуализирует в одном месте экологические данные из различных источников:

- 🌬️ **AQI (Air Quality Index)** — Индекс качества воздуха по странам
- 🏭 **CO₂ emissions** — данные о выбросах углекислого газа
- 🌲 **Forest coverage** — процент покрытого лесом по странам
- 📊 **EPI Score** — индекс экологической производительности
- 📍 **Area of countries** — территориальные данные

Все эти данные визуализируются в виде красивых диаграмм наглядной интерактивной визуализации с обновлением данных раз в 15 минут.

## 🚀 Быстрый старт

### Требования

- Node.js 18+
- PostgreSQL 12+
- npm/yarn

### Установка

```bash
# 1. Клонируем репозиторий
git clone <repo-url>
cd ecology-data-visual

# 2. Устанавливаем зависимости
npm install

# 3. Создаём .env файл
# Пример:
# DATABASE_URL="postgresql://postgres:password@localhost:5432/ecology?schema=public"

# 4. Генерируем Prisma клиент
npm run prisma:generate

# 5. Применяем миграции
npm run prisma:migrate

# 6. Запускаем сервер
npm start
```

Открыть в браузере: **http://localhost:3000/**

## 📊 Технический стек

### Backend
| Технология | Версия | Назначение |
|-----------|---------|-----------|
| **Node.js** | 20+ | Runtime |
| **Express.js** | 5.2 | Веб-фреймворк |
| **Prisma** | 5.22 | ORM для работы с БД |
| **node-cron** | 3.0 | Планировщик задач |
| **EJS** | 3.1 | Шаблонизатор |

### Frontend
| Технология | Назначение |
|-----------|-----------|
| **Chart.js** | Линейные графики и столбчатые диаграммы |
| **Plotly.js** | Интерактивные scatter plots, heatmaps |
| **Bootstrap 5** | Адаптивный дизайн |

### База данных
- **PostgreSQL** — реляционная БД
- **Prisma** — миграции и ORM

## 📁 Структура проекта

```
ecology-data-visual/
├── src/
│   ├── app.js                 # Express сервер
│   ├── prismaClient.js        # Инициализация Prisma
│   ├── scheduler.js           # Планировщик (cron jobs)
│   ├── routes/
│   │   └── index.js           # API endpoints (/api/air, /api/co2, etc.)
│   ├── importer/
│   │   └── importer.js        # Импорт CSV в БД
│   ├── get_from_web/
│   │   └── get_from_web.js    # Сбор данных с веб-сайтов
│   └── data/                  # CSV файлы с данными
│
├── views/
│   ├── index.ejs              # Главная страница с графиками
│   └── charts.ejs             # Справочная страница API
│
├── prisma/
│   ├── schema.prisma          # Схема БД
│   └── migrations/            # История изменений БД
│
├── .env                       # Переменные окружения
├── package.json              # Зависимости
└── README.md                 # Этот файл
```

## 🔧 API Endpoints

Все endpoints возвращают JSON с данными из БД.

### Получить данные о качестве воздуха
```
GET /api/air
```
```json
[
  {
    "id": 1,
    "year": 2024,
    "value": "45.2",
    "country": { "id": 1, "name": "India" }
  }
]
```

### Другие endpoints
- `GET /api/co2` — выбросы CO₂
- `GET /api/forest` — лесной покров
- `GET /api/area` — площадь стран
- `GET /api/epi` — EPI Score

## ⚙️ Как работает автообновление?

1. **Сервер запускается** → активируется планировщик
2. **Каждые 15 минут** запускается задача обновления
3. **Шаг 1**: Собираются данные с веб-сайтов (IQAir, Worldometers, CIA и др.)
4. **Шаг 2**: Данные сохраняются в CSV файлы
5. **Шаг 3**: CSV импортируются в PostgreSQL
6. **На фронтенде** данные подгружаются из API и рисуются графики

## 📈 Визуализации

На главной странице представлены:

1. **AQI — [текущий год]** — столбчатая диаграмма худших стран по качеству воздуха
2. **Динамика AQI (ТОП-20)** — линейный график тренда худших стран
3. **Выбросы CO₂ (ТОП-30)** — столбчатая диаграмма
4. **Лесной покров (Heatmap)** — тепловая карта по странам
5. **EPI Score vs AQI** — scatter plot (пузырьковая диаграмма)
6. **CO₂ vs Площадь страны** — bubble chart
7. **Тренды AQI 2018–2024** — small multiples (12 отдельных графиков)
8. **EPI vs CO₂ per capita** — advanced scatter plot

Все графики **адаптивны** и перерисовываются при изменении размера окна браузера.