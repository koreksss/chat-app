import { z } from 'zod'

export const createRoomSchema = z.object({  //схема валидации комнаты
    name: z.string().min(1).max(100),   //название от 1 до 100 символов
})