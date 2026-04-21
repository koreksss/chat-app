import { createClient } from '@supabase/supabase-js'   //импорт функции создания клиента
import config from '../config.js'  //импорт конфигурации

const supabase = createClient(config.supabase.url, config.supabase.anonKey)   //создание клиента Supabase

export default supabase   //экспорт клиента