import { Router } from 'express'
import authenticate from '../middleware/authenticate.js'
import { createRoomSchema } from '../validators/room.js'
import { validate } from '../validators/auth.js'
import * as roomController from '../controllers/roomController.js'

const router = Router()  //создание экземпляра роутера

router.get('/', authenticate, roomController.getRooms)  //получение всех комнат
router.get('/:id', authenticate, roomController.getRoomById)  //получение комнаты по ID
router.post('/', authenticate, validate(createRoomSchema), roomController.createRoom)  //создание комнаты
router.delete('/:id', authenticate, roomController.deleteRoom)   //удаление комнаты
router.post('/:id/join', authenticate, roomController.joinRoom)   //вход в комнату
router.post('/:id/leave', authenticate, roomController.leaveRoom)   //выход из комнаты

export default router  //экспорт роутера