import { Router } from 'express'
import authenticate from '../middleware/authenticate.js'
import { createMessageSchema } from '../validators/message.js'
import { validate } from '../validators/auth.js'
import * as messageController from '../controllers/messageController.js'

const router = Router()  //создание экземпляра роутера

router.get('/:id/messages', authenticate, messageController.getMessages)   //получение сообщений комнаты
router.post('/:id/messages', authenticate, validate(createMessageSchema), messageController.createMessage)  //создание сообщения

export default router  //экспорт роутера