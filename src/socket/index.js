import socketAuthenticate from "./authenticate.js";  //middleware для аутентификации сокетов
import {
    handleJoinRoom,
    handleLeaveRoom,
} from "./handlers/roomHandler.js";  //обработчики событий комнат
import {
    handleSendMessage,
    handleDisconnect,
} from "./handlers/messageHandler.js";  //обработчики событий сообщений

//функция инициализации WebSocket-сервера
export default function initializeSocket(io) {
    //создаём отдельное пространство имён "/chat" для изоляции чата
    const chatNamespace = io.of("/chat");

    //подключаем middleware аутентификации для всех соединений в этом пространстве
    chatNamespace.use((socket, next) => {
        socketAuthenticate(socket, next);
    });

    //обработчик нового подключения
    chatNamespace.on("connection", (socket) => {
        //обработчик входа в комнату
        socket.on("room:join", handleJoinRoom(socket, chatNamespace));

        //обработчик выхода из комнаты
        socket.on("room:leave", handleLeaveRoom(socket, chatNamespace));

        //обработчик отправки сообщения
        socket.on("message:send", handleSendMessage(socket, chatNamespace));

        //обработчик отключения пользователя
        socket.on("disconnect", handleDisconnect(socket, chatNamespace));

        //игнорируем ошибки сокета
        socket.on("error", (error) => {
            return;
        });
    });
}