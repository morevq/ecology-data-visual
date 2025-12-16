import express from 'express';
import prisma from '../prismaClient.js';

const router = express.Router();

// Главная страница с визуализацией
router.get('/', async (req, res) => {
  try {
    res.render('index', { 
      title: 'Визуализация экологических данных'
    });
  } catch (error) {
    console.error('Error rendering index:', error);
    res.status(500).send('Ошибка загрузки страницы');
  }
});

// Альтернативная страница графиков (если нужна)
router.get('/charts', async (req, res) => {
  try {
    res.render('charts', { 
      title: 'Графики и визуализации'
    });
  } catch (error) {
    console.error('Error rendering charts:', error);
    res.status(500).send('Ошибка загрузки страницы');
  }
});

// API endpoints для получения данных из базы
router.get('/api/air', async (req, res) => {
  try {
    const data = await prisma.airData.findMany({
      include: { country: true }
    });
    // Конвертируем Decimal в число/строку
    const serialized = data.map(row => ({
      ...row,
      value: row.value ? row.value.toString() : null
    }));
    res.json(serialized);
  } catch (error) {
    console.error('Error in /api/air:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/api/co2', async (req, res) => {
  try {
    const data = await prisma.cO2Data.findMany({
      include: { country: true }
    });
    // Конвертируем Decimal в строку
    const serialized = data.map(row => ({
      ...row,
      co2_emissions_tons: row.co2_emissions_tons ? row.co2_emissions_tons.toString() : null,
      population: row.population ? row.population.toString() : null,
      per_capita: row.per_capita ? row.per_capita.toString() : null
    }));
    res.json(serialized);
  } catch (error) {
    console.error('Error in /api/co2:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/api/forest', async (req, res) => {
  try {
    const data = await prisma.forestData.findMany({
      include: { country: true }
    });
    // Конвертируем Decimal в строку
    const serialized = data.map(row => ({
      ...row,
      forest_area_percent: row.forest_area_percent ? row.forest_area_percent.toString() : null
    }));
    res.json(serialized);
  } catch (error) {
    console.error('Error in /api/forest:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/api/area', async (req, res) => {
  try {
    const data = await prisma.areaData.findMany({
      include: { country: true }
    });
    // Конвертируем Decimal в строку
    const serialized = data.map(row => ({
      ...row,
      sq_km: row.sq_km ? row.sq_km.toString() : null
    }));
    res.json(serialized);
  } catch (error) {
    console.error('Error in /api/area:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/api/epi', async (req, res) => {
  try {
    const data = await prisma.ePIData.findMany({
      include: { country: true }
    });
    // Конвертируем Decimal в строку
    const serialized = data.map(row => ({
      ...row,
      epi_score: row.epi_score ? row.epi_score.toString() : null
    }));
    res.json(serialized);
  } catch (error) {
    console.error('Error in /api/epi:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
