import { z } from "zod";   //импорт библиотеки валидации
import AppError from "../utils/appError.js";

export function validate(schema) {   //функция-обёртка для валидации
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const errorMessage = result.error?.errors?.[0]?.message || "Invalid request data";
            return next(new AppError(result.error.errors[0].message, 400));  //ошибка валидации
        }
        req.body = result.data;  //сохранение валидных данных
        next();
    };
}

export const registerSchema = z.object({  //схема валидации регистрации
    email: z.string().email(),
    password: z.string().min(8),
    name: z.string().min(1).optional(),
});

export const loginSchema = z.object({   //схема валидации входа
    email: z.string().email(),
    password: z.string().min(8),
});