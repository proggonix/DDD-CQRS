Модуль кошелька с агрегатом, доменными событиями, CQRS, audit-логом и outbox

## Архитектура
- Domain: `wallet.aggregate` (баланс хранится как VO `Points`, инвариант ≥ 0), VO `Points/Reason`, entity `WalletTransaction`, доменные события, интерфейс `WalletRepository`
- Application: команды/запросы + хендлеры, DI-токены
- Infrastructure: Kysely репозитории (write/read), схема БД, outbox + cron, Nest-модуль
- Interfaces: HTTP контроллеры/DTO
- Аудит/надёжность: транзакция, idempotency по `(wallet_id, idempotency_key)`, оптимистическая блокировка `version`, outbox для последующей доставки событий

## Запуск
Cкопировать .env.local в .env

```bash
docker compose up
npm install
npm run start:dev                
```

## HTTP эндпоинты
- `POST /wallets` — создать кошелёк, сервер вернёт `{ id }` (UUID)
- `POST /wallets/{id}/deposit` — `{ amount:int>0, reason:string, idempotencyKey?:string }`
- `POST /wallets/{id}/withdraw`  — `{ amount:int>0, reason:string, idempotencyKey?:string }`
- `GET /wallets/{id}/balance`
- `GET /wallets/{id}/transactions?limit&offset`
- `GET /wallets/{id}/verify`

Повтор с тем же `idempotencyKey` + `walletId` не изменяет баланс (idempotent). `id` должен быть валидным UUID.

### Примеры (Postman/cURL)
1) Создать кошелёк  
   `POST http://127.0.0.1:3000/wallets` → `{ "id": "..." }`

2) Пополнить  
   `POST http://127.0.0.1:3000/wallets/{id}/deposit`  
   Body: `{"amount":100,"reason":"topup","idempotencyKey":"k1"}`

3) Списать  
   `POST http://127.0.0.1:3000/wallets/{id}/withdraw`  
   Body: `{"amount":30,"reason":"purchase","idempotencyKey":"k2"}`

4) Баланс  
   `GET http://127.0.0.1:3000/wallets/{id}/balance`

5) История  
   `GET http://127.0.0.1:3000/wallets/{id}/transactions?limit=20&offset=0`

6) Проверка баланса  
   `GET http://127.0.0.1:3000/wallets/{id}/verify`
