import "dotenv/config";   //загрузка переменных окружения
import app from "./src/app.js";
import config from "./src/config.js";

const startServer = async () => {  //функция запуска сервера
    try {
        app.listen(config.port, () => {
            console.log(`Сервер запущен на порту http://localhost:${config.port}`);
            console.log(
                `Документация доступна на http://localhost:${config.port}/api/docs`,
            );
        });
    } catch (err) {
        console.error("Не удалось запустить сервер:", err);
    }
};

startServer();  //запуск сервера