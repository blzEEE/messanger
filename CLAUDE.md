# Messenger — Claude Code Project Guide

Полное описание проекта, архитектуры, соглашений и задач для работы с Claude Code.

---

## Обзор проекта

Мессенджер с поддержкой текстовых чатов, аудио/видео звонков и мобильных приложений.
Один кодобаз для трёх платформ: Web (браузер), iOS и Android (через Capacitor).

**Монорепозиторий:**
```
messenger/
├── backend/       # NestJS API + Socket.io + WebRTC signaling
├── frontend/      # Vue.js SPA + Capacitor (iOS/Android)
├── docker/        # конфиги nginx, postgres, coturn
├── docker-compose.yml
├── docker-compose.prod.yml
└── .env.example
```

---

## Технологический стек

### Backend — `backend/`
| Слой | Технология |
|---|---|
| Framework | NestJS 10 (Express под капотом) |
| Real-time | Socket.io 4 с Redis Adapter |
| База данных | PostgreSQL 16 + TypeORM |
| Кэш / очереди | Redis 7 (ioredis) |
| Хранилище файлов | MinIO (S3-совместимый) |
| Аутентификация | JWT (access 15m + refresh 30d) |
| WebRTC | Сигналинг через Socket.io, медиа P2P |
| Валидация | class-validator + class-transformer |
| Тесты | Jest |

### Frontend — `frontend/`
| Слой | Технология |
|---|---|
| Framework | Vue.js 3 (Composition API) |
| Стейт | Pinia |
| Роутинг | Vue Router 4 |
| HTTP | Axios (с JWT-интерцептором) |
| WebSocket | socket.io-client |
| WebRTC | simple-peer |
| Сборка | Vite |
| Мобайл | Capacitor 6 |
| Тесты | Vitest + Vue Test Utils |

### Инфраструктура
- Docker Compose (dev), Docker Compose overlay (prod)
- Nginx (reverse proxy, SSL termination, WebSocket upgrade)
- coturn (STUN/TURN сервер для WebRTC)
- GitHub Actions (CI/CD)

---

## Структура Backend

```
backend/
├── src/
│   ├── main.ts                    # точка входа, bootstrap
│   ├── app.module.ts              # корневой модуль
│   │
│   ├── auth/                      # аутентификация
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts     # POST /auth/register, /auth/login, /auth/refresh
│   │   ├── auth.service.ts
│   │   ├── strategies/
│   │   │   ├── jwt.strategy.ts
│   │   │   └── jwt-refresh.strategy.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── ws-auth.guard.ts   # guard для Socket.io
│   │   └── dto/
│   │       ├── register.dto.ts
│   │       └── login.dto.ts
│   │
│   ├── users/
│   │   ├── users.module.ts
│   │   ├── users.service.ts
│   │   ├── users.controller.ts    # GET /users/:id, PATCH /users/me
│   │   └── entities/user.entity.ts
│   │
│   ├── chats/
│   │   ├── chats.module.ts
│   │   ├── chats.service.ts
│   │   ├── chats.controller.ts    # GET /chats, POST /chats, GET /chats/:id/messages
│   │   ├── chat.gateway.ts        # Socket.io: сообщения, typing, статусы
│   │   └── entities/
│   │       ├── chat.entity.ts
│   │       ├── chat-member.entity.ts
│   │       └── message.entity.ts
│   │
│   ├── calls/
│   │   ├── calls.module.ts
│   │   └── call.gateway.ts        # Socket.io: WebRTC signaling
│   │
│   ├── media/
│   │   ├── media.module.ts
│   │   ├── media.controller.ts    # POST /media/upload
│   │   └── media.service.ts       # MinIO взаимодействие
│   │
│   ├── presence/
│   │   ├── presence.module.ts
│   │   └── presence.service.ts    # online/offline через Redis
│   │
│   └── common/
│       ├── decorators/
│       │   └── current-user.decorator.ts
│       ├── filters/
│       │   └── ws-exception.filter.ts
│       └── interceptors/
│           └── transform.interceptor.ts
│
├── test/
├── Dockerfile.dev
├── Dockerfile.prod
└── package.json
```

---

## Структура Frontend

```
frontend/
├── src/
│   ├── main.ts
│   ├── App.vue
│   │
│   ├── router/
│   │   └── index.ts               # /login, /register, /chats, /chats/:id, /calls/:id
│   │
│   ├── stores/
│   │   ├── auth.store.ts          # токены, currentUser, login/logout
│   │   ├── chats.store.ts         # список чатов, активный чат, сообщения
│   │   ├── calls.store.ts         # состояние звонка (idle/incoming/active)
│   │   └── presence.store.ts      # online-статусы пользователей
│   │
│   ├── composables/
│   │   ├── useSocket.ts           # singleton Socket.io клиент
│   │   ├── useWebRTC.ts           # simple-peer wrapper (offer/answer/ICE)
│   │   ├── useMedia.ts            # getUserMedia, переключение камеры/микрофона
│   │   └── usePush.ts             # Capacitor push notifications
│   │
│   ├── views/
│   │   ├── AuthView.vue
│   │   ├── ChatsView.vue          # список чатов
│   │   ├── ChatView.vue           # конкретный чат
│   │   └── CallView.vue           # экран звонка
│   │
│   ├── components/
│   │   ├── chat/
│   │   │   ├── ChatList.vue
│   │   │   ├── MessageList.vue
│   │   │   ├── MessageItem.vue
│   │   │   ├── MessageInput.vue
│   │   │   └── TypingIndicator.vue
│   │   ├── call/
│   │   │   ├── VideoCall.vue
│   │   │   ├── IncomingCall.vue
│   │   │   └── CallControls.vue
│   │   └── ui/
│   │       ├── Avatar.vue
│   │       └── OnlineBadge.vue
│   │
│   └── api/
│       ├── client.ts              # axios instance с JWT-интерцептором
│       ├── auth.api.ts
│       ├── chats.api.ts
│       └── media.api.ts
│
├── capacitor.config.ts
├── ios/                           # генерируется Capacitor
├── android/                       # генерируется Capacitor
├── Dockerfile.dev
├── Dockerfile.prod
└── package.json
```

---

## База данных — схема таблиц

```sql
users         — id (uuid), username, email, password_hash, avatar_url, is_online, last_seen_at
chats         — id (uuid), type ('direct'|'group'), name, avatar_url
chat_members  — chat_id, user_id, role ('owner'|'admin'|'member'), joined_at
messages      — id, chat_id, sender_id, type ('text'|'image'|'audio'|'video'|'file'), content, reply_to_id, created_at
attachments   — id, message_id, url, mime_type, file_size
read_status   — message_id, user_id, read_at
refresh_tokens — id, user_id, token_hash, expires_at
```

**Ключевые индексы:**
```sql
CREATE INDEX idx_messages_chat_created ON messages(chat_id, created_at DESC);
CREATE INDEX idx_chat_members_user     ON chat_members(user_id);
CREATE INDEX idx_read_status_user      ON read_status(user_id);
```

**Пагинация сообщений — cursor-based (не offset):**
```sql
-- cursor = created_at последнего загруженного сообщения
SELECT * FROM messages
WHERE chat_id = $1 AND created_at < $cursor
ORDER BY created_at DESC
LIMIT 50;
```

---

## Redis — структура ключей

```
user:{userId}:status        String    "online" | "offline"
user:{userId}:socket        String    socket_id (для роутинга)
user:{userId}:typing:{chatId}  String  "1" с TTL 5s
session:{tokenHash}         String    userId (refresh token store)
```

Socket.io использует **Redis Adapter** для синхронизации events между несколькими инстансами backend.

---

## Socket.io — события

### Чат
| Событие | Направление | Payload |
|---|---|---|
| `message:send` | client → server | `{ chatId, content, type, replyToId? }` |
| `message:new` | server → clients | объект сообщения |
| `message:read` | client → server | `{ chatId, messageId }` |
| `message:delivered` | server → client | `{ messageId }` |
| `typing:start` | client → server | `{ chatId }` |
| `typing:stop` | client → server | `{ chatId }` |
| `typing:update` | server → clients | `{ chatId, userId, isTyping }` |

### Присутствие
| Событие | Направление | Payload |
|---|---|---|
| `presence:online` | server → clients | `{ userId }` |
| `presence:offline` | server → clients | `{ userId, lastSeenAt }` |

### WebRTC звонки
| Событие | Направление | Payload |
|---|---|---|
| `call:initiate` | client → server | `{ targetUserId, callType: 'audio'|'video' }` |
| `call:incoming` | server → client | `{ callId, callerId, callType }` |
| `call:accept` | client → server | `{ callId }` |
| `call:decline` | client → server | `{ callId }` |
| `call:end` | client → server | `{ callId }` |
| `call:offer` | client → server | `{ callId, sdp }` |
| `call:answer` | client → server | `{ callId, sdp }` |
| `call:ice` | client → server | `{ callId, candidate }` |
| `call:offer/answer/ice` | server → client | relay к другому участнику |

---

## Аутентификация

**Схема:**
1. `POST /auth/login` → `{ accessToken, refreshToken }`
2. `accessToken` — JWT, живёт 15 минут, в памяти (не в localStorage)
3. `refreshToken` — JWT, живёт 30 дней, в httpOnly cookie
4. При 401 — axios интерцептор автоматически делает `POST /auth/refresh`

**Socket.io авторизация:**
- `accessToken` передаётся в handshake: `{ auth: { token } }`
- `WsAuthGuard` валидирует токен перед каждым `@SubscribeMessage`

---

## WebRTC — flow звонка

```
Инициатор                  Socket.io Server                  Получатель
    |-- call:initiate -------->|                                   |
    |                          |-- call:incoming ----------------->|
    |                          |<-- call:accept -------------------|
    |<-- call:accepted --------|                                   |
    |                                                              |
    | (оба делают getUserMedia)                                    |
    |                                                              |
    |-- call:offer (SDP) ----->|-- relay ----------------------->  |
    |                          |<-- call:answer (SDP) -------------|
    |<-- call:answer ----------|                                   |
    |                                                              |
    |-- call:ice ------------->|-- relay ----------------------->  |
    |<------------ call:ice ---|<----------------------------------|
    |                                                              |
    |<=================== P2P аудио/видео поток =================>|
```

**ICE конфигурация (frontend):**
```typescript
const iceConfig = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },           // бесплатный STUN
    {
      urls: 'turn:your-server.com:3478',
      username: generateTurnUsername(),                  // HMAC time-limited
      credential: generateTurnCredential(),
    },
  ],
};
```

---

## REST API — эндпоинты

```
POST   /auth/register
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout

GET    /users/me
PATCH  /users/me
GET    /users/:id
GET    /users/search?q=

GET    /chats
POST   /chats                     # создать чат
GET    /chats/:id
GET    /chats/:id/messages        # ?cursor=&limit=50
GET    /chats/:id/members

POST   /media/upload              # multipart/form-data → signed URL
```

---

## Соглашения по коду

### NestJS (TypeScript)
- Один модуль на фичу: `AuthModule`, `ChatsModule`, `CallsModule`, `MediaModule`
- Бизнес-логика **только в Service**, Gateway и Controller — тонкие
- DTO для всех входящих данных (`class-validator` декораторы)
- Entity классы с TypeORM декораторами
- Ошибки через встроенные NestJS exceptions (`NotFoundException`, `UnauthorizedException`, etc.)
- Логирование через встроенный `Logger` из `@nestjs/common`
- Env переменные через `@nestjs/config` + `ConfigService`, не через `process.env` напрямую

### Vue.js (TypeScript)
- Только **Composition API** (`<script setup>`)
- Типизация через `defineProps<{}>()` и `defineEmits<{}>()`
- Бизнес-логика в **Pinia store** или **composable**, не в компоненте
- Composable = один файл, одна ответственность (`useSocket`, `useWebRTC`, `useMedia`)
- `api/` директория — все HTTP запросы через функции, не inline в компонентах
- Имена файлов: компоненты `PascalCase.vue`, всё остальное `camelCase.ts`

### Общие правила
- Все строки кода и комментарии на **английском**
- UUID везде, не автоинкремент int
- Даты в UTC (`TIMESTAMPTZ` в Postgres, ISO 8601 в JSON)
- Пагинация всегда cursor-based, не offset
- Секреты только через `.env`, никаких хардкодов

---

## Переменные окружения

Все переменные описаны в `.env.example`. Для локальной разработки: `cp .env.example .env`.

| Переменная | Где используется |
|---|---|
| `DATABASE_URL` | TypeORM подключение |
| `REDIS_URL` | ioredis + Socket.io Adapter |
| `JWT_SECRET` | подпись access token |
| `JWT_REFRESH_SECRET` | подпись refresh token |
| `MINIO_ENDPOINT/PORT/ACCESS_KEY/SECRET_KEY` | MinIO клиент |
| `MINIO_BUCKET` | имя бакета для медиа |
| `TURN_SECRET` | HMAC для генерации TURN credentials |

---

## Запуск в dev

```bash
# 1. Переменные окружения
cp .env.example .env

# 2. Поднять инфраструктуру
docker compose up -d

# 3. Применить миграции (если TypeORM synchronize=false)
cd backend && npm run migration:run

# 4. Доступные адреса
#   Frontend:    http://localhost:5173
#   Backend API: http://localhost:3000
#   MinIO UI:    http://localhost:9001  (admin/admin)
#   PostgreSQL:  localhost:5432
#   Redis:       localhost:6379
```

```bash
# Полезные команды
docker compose logs -f backend        # логи бэкенда
docker compose exec postgres psql -U messenger messenger_db  # psql
docker compose exec redis redis-cli -a redissecret           # redis-cli
docker compose down -v                # удалить всё включая volumes
```

---

## Деплой в prod

```bash
# Сборка и запуск через overlay
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

Перед деплоем обязательно:
1. Заменить все `change_me` в `.env` на реальные секреты
2. Настроить SSL сертификаты в `docker/nginx/ssl/`
3. Обновить `realm` в `docker/coturn/turnserver.conf` на реальный домен
4. Обновить `VITE_API_URL` и `VITE_WS_URL` на prod домен

---

## Мобильная сборка (Capacitor)

```bash
cd frontend

# Сборка Vue.js
npm run build

# Синхронизация с нативными проектами
npx cap sync

# iOS (требует macOS + Xcode)
npx cap open ios
# → Product → Archive → Distribute → App Store Connect

# Android (требует Android Studio)
npx cap open android
# → Build → Generate Signed Bundle → Google Play
```

**Push-уведомления** требуют:
- Android: `google-services.json` из Firebase Console → `android/app/`
- iOS: APNs сертификат из Apple Developer → Xcode Signing

---

## Текущий статус задач

### Фаза 1 — Фундамент
- [ ] Инициализация NestJS проекта
- [ ] Docker Compose (PostgreSQL + Redis + MinIO)
- [ ] AuthModule: регистрация, логин, JWT + refresh
- [ ] UsersModule: профиль, поиск
- [ ] Инициализация Vue.js + Pinia + Vue Router
- [ ] Форма логина/регистрации
- [ ] Axios клиент с JWT-интерцептором

### Фаза 2 — Чат
- [ ] ChatGateway (Socket.io rooms)
- [ ] Сохранение сообщений в PostgreSQL
- [ ] Cursor-based пагинация истории
- [ ] Typing indicator через Redis TTL
- [ ] Статусы сообщений: sent → delivered → read
- [ ] Presence (online/offline)
- [ ] Vue: ChatList, MessageList, MessageInput

### Фаза 3 — Звонки
- [ ] CallGateway (WebRTC сигналинг)
- [ ] simple-peer интеграция во Vue
- [ ] coturn настройка
- [ ] Vue: VideoCall компонент
- [ ] Входящий звонок UI

### Фаза 4 — Мобайл
- [ ] Capacitor init + iOS/Android проекты
- [ ] Push-уведомления (FCM + APNs)
- [ ] Нативные фичи: камера, хаптика
- [ ] Safe area адаптация UI

### Фаза 5 — Медиа
- [ ] MediaModule + MinIO загрузка
- [ ] Типы сообщений: image, audio, video, file
- [ ] Голосовые сообщения (MediaRecorder)
- [ ] Превью изображений

### Фаза 6 — Полировка
- [ ] Redis Adapter для масштабирования
- [ ] Rate limiting на сокет-событиях
- [ ] Логирование (Winston)
- [ ] GitHub Actions CI/CD
- [ ] App Store / Play Store публикация
