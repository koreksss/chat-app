import { createRemoteJWKSet, jwtVerify } from "jose";   //библиотека для проверки JWT-токенов
import config from "../config.js";   //конфигурация приложения (URL Supabase)

//набор публичных ключей Supabase для проверки подписи токена
const JWKS = createRemoteJWKSet(
    new URL(`${config.supabase.url}/auth/v1/.well-known/jwks.json`),
);

//издатель токена (Supabase Auth)
const ISSUER = `${config.supabase.url}/auth/v1`;

//middleware для аутентификации WebSocket-соединений
export default async function socketAuthenticate(socket, next) {
    //извлекаем токен из handshake-данных клиента
    const token = socket.handshake.auth.token;

    if (!token) {
        return next(new Error("Токен не предоставлен"));  //отклоняем соединение
    }

    try {
        //проверяем токен: подпись, issuer, audience
        const { payload } = await jwtVerify(token, JWKS, {
            issuer: ISSUER,
            audience: "authenticated",
        });

        //сохраняем данные пользователя в сокете для последующего использования
        socket.data.user = payload;
        next();   //подтверждаем соединение
    } catch (err) {
        return next(new Error("Недействительный или истёкший токен"));   //отклоняем соединение
    }
}