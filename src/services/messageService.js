import prisma from '../prisma/prismaClient.js'
import AppError from '../utils/appError.js'

async function getUserBySupabaseId(supabaseId) {  //поиск пользователя
    const user = await prisma.user.findUnique({ where: { supabaseId } })
    if (!user) throw new AppError('Пользователь не найден', 404)
    return user
}

export async function getMessages(roomId) {  //получение сообщений комнаты
    const room = await prisma.room.findUnique({ where: { id: roomId } })
    if (!room) throw new AppError('Комната не найдена', 404)

    return prisma.message.findMany({
        where: { roomId },
        orderBy: { createdAt: 'asc' },
        include: { sender: { select: { id: true, name: true, email: true } } },
    })
}

export async function createMessage(roomId, supabaseId, content) {  //создание сообщения
    const user = await getUserBySupabaseId(supabaseId)
    const member = await prisma.roomMember.findUnique({
        where: { userId_roomId: { userId: user.id, roomId } }
    })
    if (!member) throw new AppError('Вы не являетесь участником этой комнаты', 403)

    return prisma.message.create({
        data: { roomId, senderId: user.id, content },
        include: { sender: { select: { id: true, name: true, email: true } } },
    })
}