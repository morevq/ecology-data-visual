import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Загрузка .env да создания Prisma Client
const envPath = path.join(__dirname, "..", ".env");
dotenv.config({ path: envPath });

const prisma = new PrismaClient({
  log: ['error', 'warn'],
});

export default prisma;
