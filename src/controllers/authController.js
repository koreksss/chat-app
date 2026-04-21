import * as authService from '../services/authService.js'  //импорт сервиса авторизации

export async function register(req, res, next) {  //контроллер регистрации
    try {
        const { email, password, name } = req.body
        const { user, session } = await authService.register(email, password, name)
        res.status(201).json({ user, session })
    } catch (error) {
        next(error)
    }
}

export async function login(req, res, next) {   //контроллер входа
    try {
        const { email, password } = req.body
        const { session } = await authService.login(email, password)
        res.status(200).json({ session })
    } catch (error) {
        next(error)
    }
}

export async function logout(req, res, next) {  //контроллер выхода
    try {
        await authService.logout(req.headers.authorization.split(' ')[1])
        res.status(200).json({ message: 'Выход выполнен' })
    } catch (error) {
        next(error)
    }
}