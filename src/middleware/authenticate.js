import { createRemoteJWKSet, jwtVerify } from "jose";  //импорт функций для проверки JWT
import config from "../config.js";
import AppError from "../utils/appError.js";

const JWKS = createRemoteJWKSet(  //создание набора ключей для проверки подписи
    new URL(`${config.supabase.url}/auth/v1/.well-known/jwks.json`),
);

const ISSUER = `${config.supabase.url}/auth/v1`;  //издатель токена

export default async function authenticate(req, res, next) {   //middleware аутентификаци
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
        return next(new AppError("Вы не авторизованы", 401));
    }

    const token = authHeader.slice(7).trim();  //извлечение токена

    try {
        const { payload } = await jwtVerify(token, JWKS, {
            issuer: ISSUER,
            audience: "authenticated",
        });

        req.user = payload;   //сохранение данных пользователя в запрос
        next();
    } catch (err) {
        console.error("JWT verify error:", err.message);
        return next(new AppError("Недействительный или истёкший токен", 401));
    }
}