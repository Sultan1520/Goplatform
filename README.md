# ShopGo — Интернет-магазин

Полноценное fullstack веб-приложение интернет-магазина с тёмным дизайном, авторизацией, корзиной, оформлением заказов и админ-панелью. Построено на **Go** (бэкенд) и **React + Tailwind CSS** (фронтенд).

---

## Технологический стек

| Слой        | Технология                                        |
|-------------|---------------------------------------------------|
| Бэкенд      | Go 1.22, Chi Router, pgx v5, JWT, bcrypt          |
| Фронтенд    | React 18, Vite 5, Tailwind CSS 3, Axios           |
| База данных | PostgreSQL 16, чистый SQL (без ORM)               |
| Деплой      | Docker, Docker Compose, Nginx                     |
| Авторизация | JWT Bearer токены + bcrypt хеширование паролей    |

---

## Возможности проекта

### Для пользователей
- Регистрация и вход в аккаунт (JWT)
- Просмотр каталога товаров с поиском, фильтрацией по категориям и пагинацией
- Страница детального просмотра товара
- Добавление товаров в корзину, изменение количества, удаление
- Оформление заказа из корзины
- Просмотр истории заказов с деталями
- Цены в казахстанских тенге (тг)

### Для администраторов
- Панель администратора (доступна только пользователям с ролью `admin`)
- Создание, редактирование и удаление товаров
- Управление категориями
- Аккаунт по умолчанию: `admin@example.com` / `admin123`

---

## Структура проекта

```
Goplatform/
├── docker-compose.yml          # Оркестрация всех сервисов
├── backend/
│   ├── Dockerfile
│   ├── cmd/api/main.go         # Точка входа
│   ├── internal/
│   │   ├── config/             # Конфигурация из .env
│   │   ├── model/              # Структуры данных (User, Product, Order...)
│   │   ├── repository/         # Слой работы с БД (raw SQL)
│   │   ├── service/            # Бизнес-логика
│   │   ├── handler/            # HTTP-обработчики
│   │   ├── middleware/         # JWT-аутентификация, проверка роли admin
│   │   └── router/             # Маршруты + CORS
│   ├── migrations/
│   │   ├── 001_create_users.sql
│   │   ├── 002_create_categories.sql
│   │   ├── 003_create_products.sql
│   │   ├── 004_create_cart_items.sql
│   │   ├── 005_create_orders.sql
│   │   └── 006_seed_data.sql   # Начальные данные (admin + 10 товаров)
│   ├── .env.example
│   └── go.mod
└── frontend/
    ├── Dockerfile
    ├── nginx.conf               # SPA routing + proxy /api → backend
    ├── vite.config.js           # Dev-прокси /api → localhost:8080
    └── src/
        ├── components/          # Переиспользуемые UI-компоненты
        │   ├── Navbar.jsx
        │   ├── Footer.jsx
        │   ├── ProductCard.jsx
        │   ├── CartItemCard.jsx
        │   ├── OrderCard.jsx
        │   ├── CategoryFilter.jsx
        │   ├── SearchBar.jsx
        │   ├── Pagination.jsx
        │   ├── Loader.jsx
        │   ├── EmptyState.jsx
        │   └── ErrorMessage.jsx
        ├── pages/
        │   ├── HomePage.jsx
        │   ├── ProductsPage.jsx
        │   ├── ProductDetailPage.jsx
        │   ├── CartPage.jsx
        │   ├── OrdersPage.jsx
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   └── admin/
        │       ├── DashboardPage.jsx
        │       ├── ProductsPage.jsx
        │       └── CategoriesPage.jsx
        ├── context/AuthContext.jsx  # Глобальное состояние авторизации
        ├── hooks/useCart.js         # Хук для работы с корзиной
        ├── routes/
        │   ├── ProtectedRoute.jsx   # Редирект на /login если не авторизован
        │   └── AdminRoute.jsx       # Редирект если роль не admin
        ├── services/api.js          # Все axios-запросы к API
        └── utils/format.js          # formatPrice() — форматирование в тенге
```

---

## Схема базы данных

```
users
  id · name · email · password_hash · role · created_at · updated_at

categories
  id · name · created_at
       │
       ▼
products
  id · name · description · price · image_url · stock
  category_id → categories.id · created_at · updated_at
       │
       ├──────────────────────────┐
       ▼                          ▼
cart_items                     order_items
  id · user_id · product_id    id · order_id · product_id
  quantity · created_at        quantity · price (snapshot)
                                          │
                                    orders
                                      id · user_id · total_price
                                      status · created_at
```

**Статусы заказа:** `pending` → `processing` → `completed` / `cancelled`

---

## API

Все эндпоинты доступны по префиксу `/api/v1`.

### Авторизация
| Метод | Путь           | Доступ | Описание              |
|-------|----------------|--------|-----------------------|
| POST  | /auth/register | Все    | Регистрация           |
| POST  | /auth/login    | Все    | Вход, получение токена|
| GET   | /auth/me       | JWT    | Текущий пользователь  |

### Категории
| Метод | Путь        | Доступ | Описание            |
|-------|-------------|--------|---------------------|
| GET   | /categories | Все    | Список категорий    |
| POST  | /categories | Admin  | Создать категорию   |

### Товары
| Метод  | Путь          | Доступ | Описание                          |
|--------|---------------|--------|-----------------------------------|
| GET    | /products     | Все    | Список (поиск, фильтр, страницы)  |
| GET    | /products/:id | Все    | Один товар                        |
| POST   | /products     | Admin  | Создать товар                     |
| PUT    | /products/:id | Admin  | Обновить товар                    |
| DELETE | /products/:id | Admin  | Удалить товар                     |

Параметры GET /products: `search`, `category`, `page`, `limit`

### Корзина
| Метод  | Путь       | Доступ | Описание              |
|--------|------------|--------|-----------------------|
| GET    | /cart      | JWT    | Получить корзину      |
| POST   | /cart      | JWT    | Добавить товар        |
| PUT    | /cart/:id  | JWT    | Изменить количество   |
| DELETE | /cart/:id  | JWT    | Удалить позицию       |

### Заказы
| Метод | Путь         | Доступ | Описание              |
|-------|--------------|--------|-----------------------|
| POST  | /orders      | JWT    | Оформить заказ        |
| GET   | /orders      | JWT    | Список заказов        |
| GET   | /orders/:id  | JWT    | Детали заказа         |

### Прочее
| Метод | Путь    | Описание      |
|-------|---------|---------------|
| GET   | /health | Healthcheck   |

---

## Запуск через Docker (рекомендуется)

### Требования
- [Docker](https://docs.docker.com/get-docker/) 24+
- [Docker Compose](https://docs.docker.com/compose/) v2

### Запуск

```bash
# 1. Перейти в директорию проекта
cd Goplatform

# 2. Собрать образы и запустить все сервисы
docker compose up --build

# Или в фоновом режиме
docker compose up --build -d
```

После запуска:
- **Сайт:** http://localhost
- **API:** http://localhost/api/v1
- **БД** автоматически инициализируется миграциями и seed-данными при первом старте

### Полезные команды

```bash
# Просмотр логов
docker compose logs -f
docker compose logs -f backend
docker compose logs -f frontend

# Остановить
docker compose down

# Остановить и удалить данные БД (полный сброс)
docker compose down -v

# Пересобрать образы с нуля (после изменений в коде)
docker compose up --build

# Пересобрать без кэша
docker compose build --no-cache
docker compose up
```

### Как устроен Docker

```
browser → nginx:80
             │
             ├── /          → статика React (dist/)
             └── /api/*     → proxy → backend:8080 → PostgreSQL:5432
```

- `postgres` — PostgreSQL 16, данные хранятся в Docker volume `postgres_data`
- `backend` — Go бинарник в alpine, порт 8080 доступен **только внутри** Docker-сети
- `frontend` — Nginx отдаёт собранный React и проксирует `/api` на бэкенд

---

## Запуск без Docker (для разработки)

### Требования
- Go 1.22+
- Node.js 20+
- PostgreSQL 14+

### 1. База данных

```bash
# Создать базу данных
createdb mini_ecommerce

# Применить миграции и seed по порядку
psql -d mini_ecommerce -f backend/migrations/001_create_users.sql
psql -d mini_ecommerce -f backend/migrations/002_create_categories.sql
psql -d mini_ecommerce -f backend/migrations/003_create_products.sql
psql -d mini_ecommerce -f backend/migrations/004_create_cart_items.sql
psql -d mini_ecommerce -f backend/migrations/005_create_orders.sql
psql -d mini_ecommerce -f backend/migrations/006_seed_data.sql
```

### 2. Бэкенд

```bash
cd backend

# Скопировать и настроить конфиг
cp .env.example .env
# Отредактировать .env: указать DB_PASSWORD и при необходимости другие параметры

# Установить зависимости и запустить
go mod tidy
go run ./cmd/api

# Бэкенд запустится на http://localhost:8080
```

Содержимое `.env`:
```env
APP_PORT=8080
APP_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=ваш_пароль
DB_NAME=mini_ecommerce
DB_SSLMODE=disable

JWT_SECRET=ваш_секретный_ключ
JWT_EXPIRES_IN=24h
```

### 3. Фронтенд

```bash
cd frontend

# Установить зависимости
npm install

# Запустить dev-сервер
npm run dev

# Фронтенд запустится на http://localhost:5173
```

> **Примечание:** файл `frontend/.env.local` уже настроен и указывает API на `http://localhost:8080/api/v1`. При необходимости можно изменить.

### 4. Сборка фронтенда (production-билд без Docker)

```bash
cd frontend
npm run build
# Готовые файлы появятся в frontend/dist/
# Их можно раздавать любым веб-сервером (nginx, caddy и т.д.)
```

---

## Тестирование API через curl

### Регистрация
```bash
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Иван","email":"ivan@example.com","password":"secret123"}'
```

### Вход
```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ivan@example.com","password":"secret123"}'
# В ответе будет token — сохрани его для следующих запросов
```

### Список товаров (с поиском и фильтром)
```bash
curl "http://localhost:8080/api/v1/products?search=phone&category=1&page=1&limit=10"
```

### Добавить в корзину
```bash
curl -X POST http://localhost:8080/api/v1/cart \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"product_id":1,"quantity":2}'
```

### Оформить заказ
```bash
curl -X POST http://localhost:8080/api/v1/orders \
  -H "Authorization: Bearer <TOKEN>"
```

### Создать товар (только admin)
```bash
curl -X POST http://localhost:8080/api/v1/products \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Новый товар","description":"Описание","price":50000,"stock":10,"category_id":1}'
```

---

## Формат ответов API

### Успешный ответ
```json
{
  "success": true,
  "message": "login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Admin",
      "email": "admin@example.com",
      "role": "admin",
      "created_at": "2026-01-01T00:00:00Z",
      "updated_at": "2026-01-01T00:00:00Z"
    }
  }
}
```

### Список товаров
```json
{
  "success": true,
  "data": {
    "products": [ { "id": 1, "name": "...", "price": 999.99, ... } ],
    "total": 10,
    "page": 1,
    "limit": 12,
    "total_pages": 1
  }
}
```

### Ошибка
```json
{
  "success": false,
  "error": "invalid email or password"
}
```

---

## Переменные окружения бэкенда

| Переменная      | По умолчанию  | Описание                        |
|-----------------|---------------|---------------------------------|
| APP_PORT        | 8080          | Порт HTTP-сервера               |
| APP_ENV         | development   | Окружение                       |
| DB_HOST         | localhost     | Хост PostgreSQL                 |
| DB_PORT         | 5432          | Порт PostgreSQL                 |
| DB_USER         | postgres      | Пользователь БД                 |
| DB_PASSWORD     | —             | Пароль БД                       |
| DB_NAME         | mini_ecommerce| Название базы данных            |
| DB_SSLMODE      | disable       | SSL режим подключения           |
| JWT_SECRET      | secret        | Секрет для подписи JWT токенов  |
| JWT_EXPIRES_IN  | 24h           | Срок жизни токена               |

---

## Roadmap

- [ ] Redis для кэширования
- [ ] Swagger / OpenAPI документация
- [ ] Загрузка изображений товаров
- [ ] Refresh токены
- [ ] Unit и интеграционные тесты
- [ ] Интеграция платёжной системы
- [ ] Email-уведомления
- [ ] Деплой на VPS
