import { Router } from 'express'
import authenticate from '../middleware/authenticate.js'
import { createRoomSchema } from '../validators/room.js'
import { validate } from '../validators/auth.js'
import * as roomController from '../controllers/roomController.js'

const router = Router()  //создание экземпляра роутера

router.get('/', roomController.getRooms)    //получение всех комнат
router.get('/my', authenticate, roomController.getMyRooms)   //получение ID комнат пользователя (требуется аутентификация)
router.get('/:id', roomController.getRoomById)   //получение комнаты по ID
router.post('/', authenticate, validate(createRoomSchema), roomController.createRoom)   //создание комнаты
router.delete('/:id', authenticate, roomController.deleteRoom)  //удаление комнаты

export default router  //экспорт роутера