import { defineConfig } from 'prisma/config'   //импорт функцции defineConfig из Prisma
import 'dotenv/config'

export default defineConfig({   //экспорт конфигурации 
    schema: './src/prisma/schema/schema.prisma',
    generator: {     //генерация Prisma Client
        output: './src/prisma/generated',
    },
    datasource: {   //описание подключения к базе данных
        url: process.env.DIRECT_URL,
        provider: 'postgresql',
    },
})