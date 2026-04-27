import prisma from "../prisma/prismaClient.js";  //импорт клиента Prisma для работы с БД
import AppError from "./appError.js";  //импорт класса для обработки ошибок

//поиск пользователя по Supabase ID
export async function getUserBySupabaseId(supabaseId) {
    //запрос к базе данных: ищем пользователя с указанным supabaseIdconst user = await prisma.user.findUnique({ where: { supabaseId } });
    
    //если пользователь не найден — выбрасываем ошибку 404
    if (!user) throw new AppError("Пользователь не найден", 404);
    
    return user;   //возвращаем найденного пользователя
}