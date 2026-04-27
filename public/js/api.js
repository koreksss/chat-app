const API_URL = 'http://localhost:3000/api'   //базовый адрес сервера

const api = {
     //получение токена из localStorage
    getToken() {
        return localStorage.getItem('token')
    },

    //формирование заголовков для авторизованных запросов
    authHeaders() {
        return {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.getToken()}`
        }
    },

    //универсальный метод для выполнения HTTP-запросов
    async request(path, options = {}) {
        const res = await fetch(`${API_URL}${path}`, options)
        const data = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(data.message || 'Ошибка запроса')
        return data
    },

    //регистрация пользователя
    async register(email, password, name) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, name })
        })
        return data
    },

    //вход пользователя
    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        })
        return data
    },

    //выход пользователя
    async logout() {
        await this.request('/auth/logout', {
            method: 'POST',
            headers: this.authHeaders()
        })
    },

    //получение информации о текущем пользователе
    async getMe() {
        const data = await this.request('/auth/me', {
            headers: this.authHeaders(),
        })
        return data.user
    },

    //получение ID комнат, в которых состоит пользователь
    async getMyRooms() {
        const data = await this.request('/rooms/my', {
            headers: this.authHeaders(),
        })
        return data.roomIds
    },

    //получение всех комнат
    async getRooms() {
        const data = await this.request('/rooms', {
            headers: this.authHeaders(),
        })
        return data.rooms
    },

    //создание новой комнаты
    async createRoom(name) {
        const data = await this.request('/rooms', {
            method: 'POST',
            headers: this.authHeaders(),
            body: JSON.stringify({ name }),
        })
        return data.room
    },

    //удаление комнаты по ID
    async deleteRoom(id) {
        await this.request(`/rooms/${id}`, {
            method: 'DELETE',
            headers: this.authHeaders(),
        })
    },

     //получение сообщений комнаты
    async getMessages(roomId) {
        const data = await this.request(`/rooms/${roomId}/messages`, {
            headers: this.authHeaders(),
        })
        return data.messages
    }
}