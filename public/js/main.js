//ХРАНИЛИЩЕ СОСТОЯНИЯ
const state = {
    user: null,             //текущий пользователь
    rooms: [],              //список всех комнат
    currentRoom: null,      //выбранная комната
    members: [],            //участники текущей комнаты
    onlineIds: new Set(),   //ID онлайн-пользователей
}

//БЛОК АВТОРИЗАЦИИ
const authForm = document.getElementById('auth-form')
if (authForm) {
    //переключение между вкладками "Войти" и "Регистрация"
    document.getElementById('tab-login').addEventListener('click', () => ui.switchTab('login'))
    document.getElementById('tab-register').addEventListener('click', () => ui.switchTab('register'))

    authForm.addEventListener('submit', async (e) => {
        e.preventDefault()
        ui.clearError()

        const email = document.getElementById('input-email').value.trim()
        const password = document.getElementById('input-password').value.trim()

        try {
            if (ui.currentTab === 'register') {
                const name = document.getElementById('input-name').value.trim()
                await api.register(email, password, name)
            }

            const data = await api.login(email, password)
            localStorage.setItem('token', data.session.access_token)
            localStorage.setItem('user_email', email)
            window.location.href = '/chat.html'
        } catch (err) {
            ui.showError(err.message)
        }
    })
}

//БЛОК ЧАТА
const roomsList = document.getElementById('rooms-list')
if (roomsList) {
    const token = api.getToken()
    if (!token) {
        wimdow.location.href = '/login.html'
    } else {
        initChat()
    }
}

//ИНИЦИАЛИЗАЦИЯ ЧАТА
async function initChat() {
    const token = api.getToken()

    //получение данных пользователя
    state.user = await api.getMe()
    ui.setUser(state.user)

    socketClient.connect(token)

    //ОБРАБОТЧИКИ СОБЫТИЙ СОКЕТА
    socketClient.onMessage((msg) => {
        if (msg.roomId === state.currentRoom?.id) {
            ui.appendMessage(msg, state.user?.id)
        }
    })

    //получение списка участников комнаты
    socketClient.onRoomUsers(({ members }) => {
        state.members = members
        state.onlineIds = new Set(members.map((m) => m.id))
        ui.renderMembers(state.members, state.onlineIds)
    })

    //пользователь стал онлайн
    socketClient.onUserOnline(({ userId, username }) => {
        if (state.currentRoom) {
            state.onlineIds.add(userId)
            if (!state.members.find((m) => m.id === userId)) {
                state.members.push({ id: userId, name: username })
            }
            ui.renderMembers(state.members, state.onlineIds)
        }
    })

    //пользователь стал офлайн
    socketClient.onUserOffline(({ userId }) => {
        if (state.currentRoom) {
            state.onlineIds.delete(userId)
            ui.renderMembers(state.members, state.onlineIds)
        }
    })

    //ошибка сокета
    socketClient.onError(({ message }) => {
        console.error('Socket error:', message)
    })

    //успешный вход в комнату
    socketClient.onRoomJoined(({ roomId }) => {
        if (state.myRoomId && !state.myRoomId.has(roomId)) {
            state.myRoomId.add(roomId)
            ui.renderRooms(state.rooms, state.currentRoom?.id, selectRoom)
        }
    })

    //выход из комнаты
    socketClient.onRoomLeft(({ roomId }) => {
            if (state.myRooms) {
            state.myRooms.delete(roomId)
            ui.renderRooms(state.rooms, state.currentRoom?.id, selectRoom)
        }
    })

        //загрузка комнат
        await loadRooms()

    //ОБРАБОТЧИКИ ИНТЕРФЕЙСА
    //выход из системы
    document.getElementById('btn-logout').addEventListener('click', async () => {
        try {
            await api.logout()
        } finally {
            localStorage.clear()
            socketClient.disconnect()
            window.location.href = '/login.html'
        }
    })

    //создание комнаты (открытие/закрытие модалки)
    document.getElementById('btn-create-room').addEventListener('click', () => ui.showModal())
    document.getElementById('btn-cancel-room').addEventListener('click', () => ui.hideModal())

    //подтверждение создания комнаты
    document.getElementById('btn-confirm-room').addEventListener('click', async () => {
        const name = document.getElementById('input-room-name').value.trim()
        if (!name) return

        try {
            const room = await api.createRoom(name)
            state.rooms.unshift(room)
            ui.renderRooms(state.rooms, state.currentRoom?.id, selectRoom)
            ui.hideModal()
        } catch (err) {
            const errEl = document.getElementById('room-error')
            errEl.textContent = err.message
            errEl.classList.remove('hidden')
        }
    })

    //выход из комнаты
    document.getElementById('btn-leave-room').addEventListener('click', () => {
        if (!state.currentRoom) return
        const roomId = state.currentRoom.id
        socketClient.leaveRoom(roomId)
        state.currentRoom = null
        state.members = []
        state.onlineIds = new Set()
        localStorage.removeItem('currentRoomId')
        if (state.myRooms) state.myRooms.delete(roomId)
        ui.setRoomHeader(null)
        ui.setInputEnabled(false)
        ui.renderMembers([], new Set())
        ui.clearMessages()
        ui.showEmptyState()
        ui.renderRooms(state.rooms, null, selectRoom)
    })

    //присоединение к комнате
    document.getElementById('btn-join-room').addEventListener('click', () => joinRoom(state.pendingRoom))

    //отправка сообщения
    const messageInput = document.getElementById('message-input')
    document.getElementById('btn-send').addEventListener('click', sendMessage)
    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') sendMessage()
    })
}

//ЗАГРУЗКА КОМНАТ
async function loadRooms() {
    const [rooms, myRooms] = await Promise.all([api.getRooms(), api.getMyRooms()])
    state.rooms = rooms
    state.myRooms = new Set(myRooms)

    const savedRoomId = localStorage.getItem('currentRoomId')
    if (savedRoomId && state.myRooms.has(savedRoomId)) {
        const room = state.rooms.find(r => r.id === savedRoomId)
        if (room) await joinRoom(room)
    } else {
        ui.renderRooms(state.rooms, state.currentRoom?.id, selectRoom)
    }
}

//ВЫБОР КОМНАТЫ
function selectRoom(room) {
    if (state.currentRoom?.id === room.id) return

     //очистка текущего состояния
    if (state.currentRoom) {
        state.currentRoom = null
        state.members = []
        state.onlineIds = new Set()
        ui.setRoomHeader(null)
        ui.setInputEnabled(false)
        ui.renderMembers([], new Set())
        ui.clearMessages()
    }

    if (state.myRooms?.has(room.id)) {
        joinRoom(room)
    } else {
        state.pendingRoom = room
        ui.showJoinState(room)
        ui.renderRooms(state.rooms, room.id, selectRoom)
    }
}

//ВХОД В КОМНАТУ
async function joinRoom(room) {
    if (!room) return

    state.currentRoom = room
    state.pendingRoom = null
    state.members = []
    state.onlineIds = new Set()

    localStorage.setItem('currentRoomId', room.id)
    if (state.myRooms) state.myRooms.add(room.id)

    ui.setRoomHeader(room)
    ui.setInputEnabled(true)
    ui.showEmptyState()
    document.getElementById('join-state').classList.add('hidden')
    document.getElementById('empty-state').classList.add('hidden')
    ui.renderMembers([], new Set())
    socketClient.joinRoom(room.id)

    //загрузка истории сообщений
    const messages = await api.getMessages(room.id)
    ui.renderMessages(
        messages.map((m) => ({
            id: m.id,
            content: m.content,
            senderId: m.sender.id,
            senderName: m.sender.name || m.sender.email,
            createdAt: m.createdAt,
            roomId: room.id,
        })),
        state.user?.id
    )

    ui.renderRooms(state.rooms, state.currentRoom?.id, selectRoom)
}

//ОТПРАВКА СООБЩЕНИЯ
function sendMessage() {
    const input = document.getElementById('message-input')
    const content = input.value.trim()
    if (!content || !state.currentRoom) return
    socketClient.sendMessage(state.currentRoom.id, content)
    input.value = ''
}