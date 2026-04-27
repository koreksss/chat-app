import * as roomService from '../services/roomService.js'  //импорт сервиса для работы с комнатами

export async function getRooms(req, res, next) {  //получение списка всех комнат
    try {
        const rooms = await roomService.getRooms()
        res.status(200).json({ rooms })
    } catch (error) {
        next(error)
    }
}

export async function getMyRooms(req, res, next) {  //получение ID комнат, в которых состоит текущий пользователь
    try {
        const roomIds = await roomService.getMyRooms(req.user.sub)
        res.status(200).json({ roomIds })
    } catch (error) {
        next(error)
    }
}

export async function getRoomById(req, res, next) {  //получение комнаты по ID
    try {
        const room = await roomService.getRoomById(req.params.id)
        res.status(200).json({ room })
    } catch (error) {
        next(error)
    }
}

export async function createRoom(req, res, next) {  //создание новой комнаты
    try {
        const room = await roomService.createRoom(req.body.name, req.user.sub)
        res.status(201).json({ room })
    } catch (error) {
        next(error)
    }
}

export async function deleteRoom(req, res, next) { //удаление комнаты
    try {
        await roomService.deleteRoom(req.params.id)
        res.status(204).send()
    } catch (error) {
        next(error)
    }
}

export async function joinRoom(req, res, next) {   //вход пользователя в комнату
    try {
        await roomService.joinRoom(req.params.id, req.user.sub)
        res.status(200).json({ message: 'Вы вошли в комнату' })
    } catch (error) {
        next(error)
    }
}

export async function leaveRoom(req, res, next) {   //выход пользователя из комнаты
    try {
        await roomService.leaveRoom(req.params.id, req.user.sub)
        res.status(200).json({ message: 'Вы покинули комнату' })
    } catch (error) {
        next(error)
    }
}