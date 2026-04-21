const errorHandler = (err, req, res, next) => {   //middleware для обработки ошибок
    if (err.isOperational) {  //если ошибка ожидаемая
        return res.status(err.statusCode).json({  //возвращаем статус и сообщение
            status: "error",
            message: err.message,
        });
    }

    console.error("Необработанная ошибка:", err);   //логируем неожиданную ошибку
    res.status(500).json({   //возвращаем общую ошибку сервера
        status: "error",
        message: "Что-то пошло не так. Пожалуйста, попробуйте позже.",
    });
};

export default errorHandler;  //экспорт middleware