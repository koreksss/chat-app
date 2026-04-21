import { z } from 'zod'  //импорт библиотеки валидации

export const createMessageSchema = z.object({  //схема валидации сообщения
    content: z.string().min(1).max(2000),  //текст от 1 до 2000 символов
})