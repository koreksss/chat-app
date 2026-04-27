const ui = {
    currentTab: 'login',  //текущая активная вкладка (login или register)

    switchTab(tab) {
        this.currentTab = tab

        const btnLogin = document.getElementById('tab-login')
        const btnRegister = document.getElementById('tab-register')
        const fieldName = document.getElementById('field-name')
        const submitBtn = document.querySelector('#auth-form button[type="submit"]')

        if (tab === 'login') {
            //активация вкладки "Войти"
            btnLogin.className = btnLogin.className.replace('tab-inactive', 'tab-active')
            btnRegister.className = btnRegister.className.replace('tab-active', 'tab-inactive')
            fieldName.classList.add('hidden')  //скрываем поле имени
            submitBtn.textContent = 'Войти'
        } else {
            //активация вкладки "Регистрация"
            btnRegister.className = btnRegister.className.replace('tab-inactive', 'tab-active')
            btnLogin.className = btnLogin.className.replace('tab-active', 'tab-inactive')
            fieldName.classList.remove('hidden')  //показываем поле имени
            submitBtn.textContent = 'Зарегистрироваться'
        }

        this.clearError()   //очищаем сообщение об ошибке

    },

    //отображение сообщения об ошибке
    showError(message) {
        const el = document.getElementById('auth-error') || document.getElementById('room-error')
        if (!el) return
        el.textContent = message
        el.classList.remove('hidden')
    },

     //очистка сообщения об ошибке
    clearError() {
        const el = document.getElementById('auth-error')
        if (el) el.classList.add('hidden')
    },

    //отображение списка комнат
    renderRooms(rooms, currentRoomId, onSelect) {
        const list = document.getElementById('rooms-list')
        list.innerHTML = ''
        rooms.forEach(room => {
            const li = document.createElement('li')
            const isActive = room.id === currentRoomId
            li.className = `flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer text-sm transition-colors ${isActive ? 'bg-[#484249] text-white' : 'text-[#949ba4] hover:bg-[#35373c] hover:text-white'}`
            li.innerHTML = `<span class="text-[#949ba4]">${room.name}</span>`
            li.addEventListener('click', () => onSelect(room))
            list.appendChild(li)
        })
    },

    //отображение сообщений в комнате
    renderMessages(messages, currentUserId) {
        const area = document.getElementById('messages-area')
        Array.from(area.children).forEach(el => {
            if (el.id !== 'empty-state' && el.id !== 'join-state') el.remove()
        })
        messages.forEach(msg => {
            area.appendChild(this.createMessageEl(msg, currentUserId))
        })
        area.scrollTop = area.scrollHeight
    },

    //очистка всех сообщений
    clearMessages() {
        const area = document.getElementById('messages-area')
        Array.from(area.children).forEach(el => {
            if (el.id !== 'empty-state' && el.id !== 'join-state') el.remove()
        })
    },

    //добавление одного сообщения (для WebSocket)
    appendMessage(msg, currentUserId) {
        const area = document.getElementById('messages-area')
        area.appendChild(this.createMessageEl(msg, currentUserId))
        area.scrollTop = area.scrollHeight
    },

    //создание HTML-элемента для одного сообщения
    createMessageEl(msg, currentUserId) {
        const isOwn = msg.senderId === currentUserId
        const div = document.createElement('div')
        div.className = `flex flex-col ${isOwn ? 'items-end' : 'items-start'}`
        div.innerHTML = `
    <span class="text-[#949ba4] text-xs mb-1">${msg.sender?.name || msg.sender?.email || 'Неизвестный'}</span>
    <div class="max-w-xs lg:max-w-md px-3 py-2 rounded-lg text-white ${isOwn ? 'bg-[#5865f2]' : 'bg-[#383a40]'
            }">${msg.content}</div>
    `
        return div
    },

    //отображение списка участников комнаты
    renderMembers(members, onlineIds) {
        const list = document.getElementById('members-list')
        list.innerHTML = ''
        members.forEach(user => {
            const isOnline = onlineIds.has(user.id)
            const li = document.createElement('li')
            li.className = 'flex items-center gap-2 px-2 py-1.5 rounded text-sm text-[#949ba4]'
            const firstLetter = (user.name || user.email || '?')[0].toUpperCase()
            li.innerHTML = `
        <div class="relative shrink-0">
            <div class="w-7 h-7 rounded-full bg-[#5865f2] flex items-center justify-center text-white text-xs font-bold">
                ${firstLetter}
            </div>
            <span class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#2b2d31] ${isOnline ? 'bg-green-500' : 'bg-[#747f8d]'           
                    }"></span>
            </div>
            <span class="truncate">${user.name || user.email}</span>
        `
                list.appendChild(li)
        })
    },

    //обновление заголовка текущей комнаты
    setRoomHeader(room) {
        document.getElementById('room-name').textContent = room ? room.name : 'Выберите комнату'
        const leaveBtn = document.getElementById('btn-leave-room')
        if (room) leaveBtn.classList.remove('hidden')
        else leaveBtn.classList.add('hidden')
    },

    //управление доступностью поля ввода сообщений
    setInputEnabled(enabled) {
        const input = document.getElementById('message-input')
        const btn = document.getElementById('btn-send')
        input.disabled = !enabled
        btn.disabled = !enabled
        input.placeholder = enabled ? 'Написать сообщение...' : 'Сообщение недоступно — выберите комнату'
    },

    //показ состояния "нет данных"
    showEmptyState() {
        document.getElementById('empty-state').classList.remove('hidden')
        document.getElementById('join-state').classList.add('hidden')
    },

    //показ состояния "присоединиться к комнате"
    showJoinState(room) {
        const joinRoomName = document.getElementById('join-room-name')
        if (joinRoomName) joinRoomName.textContent = room.name
        document.getElementById('join-state').classList.remove('hidden')
        document.getElementById('empty-state').classList.add('hidden')
    },

    //открытие модального окна создания комнаты
    showModal() {
        document.getElementById('modal-create-room').classList.remove('hidden')
        document.getElementById('input-room-name').focus()
    },

    //закрытие модального окна
    hideModal() {
        document.getElementById('modal-create-room').classList.add('hidden')
        document.getElementById('input-room-name').value = ''
        const err = document.getElementById('room-error')
        if (err) err.classList.add('hidden')
    },

    //отображение информации о текущем пользователе
    setUser(user) {
        const name = user.name || user.email
        document.getElementById('user-name').textContent = name
        document.getElementById('user-avatar').textContent = name[0].toUpperCase()
    },
}