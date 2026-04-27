import { Router } from 'express'   //импорт роутера
import * as authController from '../controllers/authController.js'
import authenticate from '../middleware/authenticate.js'
import { validate, registerSchema, loginSchema } from '../validators/auth.js'

const router = Router()

router.post('/register', validate(registerSchema), authController.register)  //маршрут регистрации
router.post('/login', validate(loginSchema), authController.login)  //маршрут входа
router.post('/logout', authenticate, authController.logout)  //маршрут выхода
router.get('/me', authenticate, authController.getMe);

export default router  //экспорт роутера