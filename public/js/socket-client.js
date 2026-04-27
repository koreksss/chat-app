const socketClient = {
    socket: null,   //текущее WebSocket-соединение

    //подключение к серверу
    connect(token) {
        this.socket = io('http://localhost:3000/chat', {
            auth: { token },   //передаём токен для аутентификации
        });

        //обработчик ошибки подключения
        this.socket.on('connect_error', (err) => {
            console.error('Socket ошибка подключения:', err.message)
        });
    },

     //отключение от сервера
    disconnect() {
        if (this.socket) {
            this.socket.disconnect()
            this.socket = null
        }
    },

    //вход в комнату (отправка события)
    joinRoom(roomId) {
        this.socket.emit('room:join', roomId)
    },

    //выход из комнаты (отправка события)
    leaveRoom(roomId) {
        this.socket.emit('room:leave', roomId)
    },

    //отправка сообщения в комнату
    sendMessage(roomId, content) {
        this.socket.emit('message:send', roomId, content)
    },

    //подписка на событие "успешный вход в комнату"
    onRoomJoined(cb) {
        this.socket.on('room:joined', cb)
    },

    //подписка на событие "выход из комнаты"
    onRoomLeft(cb) {
        this.socket.on('room:left', cb)
    },

    //подписка на событие "получение нового сообщения"
    onMessage(cb) {
        this.socket.on('message:receive', cb)
    },

    //подписка на событие "список пользователей комнаты"
    onRoomUsers(cb) {
        this.socket.on('room:users', cb)
    },

    //подписка на событие "пользователь онлайн"
    onUserOnline(cb) {
        this.socket.on('user:online', cb)
    },

    //подписка на событие "пользователь офлайн"
    onUserOffline(cb) {
        this.socket.on('user:offline', cb)
    },

    //подписка на событие "ошибка"
    onError(cb) {
        this.socket.on('error', cb)
    }
}