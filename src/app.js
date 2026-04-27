import express from 'express'
import helmet from 'helmet'  //защита заголовков
import cors from 'cors'  //обработка CORS
import rateLimit from 'express-rate-limit'  //ограничение количества запросов
import config from './config.js'
import errorHandler from './middleware/errorHandler.js'
import authRouter from './routes/auth.js'
import roomsRouter from './routes/rooms.js'
import messagesRouter from './routes/messages.js'
import { swaggerUi, spec } from '../docs/swagger.js'

const app = express()

const limiter = rateLimit({  //ограничитель запросов
    windowMs: 15 * 60 * 1000,
    max: 100,
})

app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            scriptSrc: ["'self'", 'https://cdn.tailwindcss.com', 'http://localhost:3000'],
            imgSrc: ["'self'", 'data:'],
        },
    },
}))
app.use(cors(config.cors))
app.use(express.json())   //парсинг JSON
app.use(express.static('public'))
app.use('/api/auth', limiter, authRouter)  //маршруты авторизации
app.use('/api/rooms', roomsRouter)  //маршруты комнат
app.use('/api/rooms', messagesRouter)   //маршруты сообщений
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(spec))  //Swagger документация
app.use(errorHandler)  //обработчик ошибок

export default app //экспорт 