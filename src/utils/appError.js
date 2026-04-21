class AppError extends Error {   //класс для обработки ошибок приложения
    constructor(message, statusCode) {
        super(message);   //вызов конструктора родительского класса
        this.statusCode = statusCode;  ////позволит легко отправить нужный код ответа в обработчике ошибок
        this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";   // преобразование кода в строку и проверка, начинается ли он с четвёрки
        this.isOperational = true;  //флаг, который говорит, была ли ошибка ожидаемая, а не непредвиденная фатальная поломка

        Error.captureStackTrace(this, this.constructor); //сохранение стека вызовов
    }
}

export default AppError; //экспорт класса