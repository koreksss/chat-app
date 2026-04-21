import 'dotenv/config'   //загрузка переменных окружения

const config = {  //объект конфигурации приложения
    port: process.env.PORT || 3000,    //порт сервера

    supabase: {  //настройки подключения к Supabase
        url: process.env.SUPABASE_URL,  //адрес проекта
        anonKey: process.env.SUPABASE_ANON_KEY,  //публичный ключ
    },

    cors: {  //настройки CORS
        origin: process.env.CORS_ORIGIN || 'http://localhost:5173',   
        credentials: true,   
    },

    nodeEnv: process.env.NODE_ENV || 'development',  //окружение
}

export default config  //экспорт конфигурации