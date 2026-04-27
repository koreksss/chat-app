import supabase from '../utils/supabase.js'     //импорт клиента Supabase
import prisma from '../prisma/prismaClient.js'  //импорт Prisma клиента
import AppError from '../utils/appError.js'

export async function register(email, password, name) {    //регистрация пользователя
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw new AppError(error.message, 400)

    const user = await prisma.user.create({    //создание пользователя в своей БД
        data: {
            supabaseId: data.user.id,
            email,
            name,
        },
    })

    return { user, session: data.session }
}

export async function login(email, password) {      //вход пользователя
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new AppError('Неверный электронный адрес или пароль', 401)

    return { session: data.session }
}

export async function logout(accessToken) {        //выход пользователя
    const { error } = await supabase.auth.signOut(accessToken)
    if (error) throw new AppError(error.message, 400)

    return { user: null, session: null }
}

export async function getMe(supabaseId) {
    const user = await prisma.user.findUnique({
        where: { supabaseId },
    })
    if (!user) throw new AppError('Пользователь не найден', 404)
    return user
}

