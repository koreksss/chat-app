import { Router } from 'express'
import * as messageController from '../controllers/messageController.js'
import authenticate from '../middleware/authenticate.js'

const router = Router()  //создание экземпляра роутера

router.get('/:id/messages', authenticate, messageController.getMessages)   //получение сообщений комнаты

export default router  //экспорт роутера