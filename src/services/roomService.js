import prisma from '../prisma/prismaClient.js'  //импорт Prisma клиента
import AppError from '../utils/appError.js'

async function getUserBySupabaseId(supabaseId) {   //поиск пользователя по Supabase ID
    const user = await prisma.user.findUnique({ where: { supabaseId } })
    if (!user) throw new AppError('Пользователь не найден', 404)
    return user
}

export async function getRooms() {  //получение всех комнат
    return prisma.room.findMany({
        orderBy: { createdAt: 'desc' },  //сортировка от новых к старым
    })
}

export async function getMyRooms(supabaseId) {  //получение ID комнат, в которых состоит пользователь
    const user = await getUserBySupabaseId(supabaseId)
    const members = await prisma.roomMember.findMany({
        where: { userId: user.id },
        select: { roomId: true },
    })
    return members.map(m => m.roomId)   //возвращаем массив ID комнат
}

export async function getRoomById(id) {  //получение комнаты по ID
    const room = await prisma.room.findUnique({ where: { id } })
    if (!room) throw new AppError('Комната не найдена', 404)
    return room
}

export async function createRoom(name, supabaseId) {   //создание комнаты
    const user = await getUserBySupabaseId(supabaseId)
    const existing = await prisma.room.findUnique({ where: { name } })
    if (existing) throw new AppError('Комната с таким названием уже существует', 400)
    const room = await prisma.room.create({ data: { name } })
    await prisma.roomMember.create({ data: { roomId: room.id, userId: user.id } })
    return room
}

export async function deleteRoom(id) {   //удаление комнаты
    const room = await prisma.room.findUnique({ where: { id } })
    if (!room) throw new AppError('Комната не найдена', 404)
    await prisma.room.delete({ where: { id } })
}

export async function joinRoom(roomId, supabaseId) {  //вход в комнату
    const user = await getUserBySupabaseId(supabaseId)
    const room = await prisma.room.findUnique({ where: { id: roomId } })
    if (!room) throw new AppError('Комната не найдена', 404)
    const existing = await prisma.roomMember.findUnique({ 
        where: { userId_roomId: { userId: user.id, roomId: roomId } } 
    })
    if (existing) throw new AppError('Вы уже в этой комнате', 400)

    return prisma.roomMember.create({ data: { roomId, userId: user.id } })
}

export async function leaveRoom(roomId, supabaseId) {  //выход из комнаты
    const user = await getUserBySupabaseId(supabaseId)
    const member = await prisma.roomMember.findUnique({ 
        where: { userId_roomId: { userId: user.id, roomId: roomId } } 
    })
    if (!member) throw new AppError('Вы не в этой комнате', 400)
    await prisma.roomMember.delete({ where: { userId_roomId: { userId: user.id, roomId: roomId } } })
}