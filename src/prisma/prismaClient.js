import { PrismaClient } from "./generated/prisma/index.js";   //импорт PrismaClient
import { PrismaPg } from "@prisma/adapter-pg";   //импорт PrismaPg из пакета @prisma/adapter-pg
import pg from "pg";

const adapter = new PrismaPg(   //создание адаптера
    new pg.Pool({
        connectionString: process.env.DATABASE_URL,
        max: 5,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
    }),
);

const prisma = new PrismaClient({ adapter });    //создание экземпляра PrismaClientt, и в него передаётся наш адаптер
export default prisma;   //экспорт созданного объекта prisma