# ShopGo — Mini E-Commerce

A fullstack mini e-commerce application built with **Go** (backend) and **React + Tailwind CSS** (frontend). Developed as a portfolio project for internship applications.

## Tech Stack

| Layer     | Technology                              |
|-----------|------------------------------------------|
| Backend   | Go, Chi Router, PostgreSQL, pgx, JWT    |
| Frontend  | React 18, Vite, Tailwind CSS, Axios     |
| Auth      | JWT + bcrypt                            |
| DB        | PostgreSQL with raw SQL migrations      |

---

## Project Structure

```
/mini-ecommerce
├── backend/
│   ├── cmd/api/           # Entry point
│   ├── internal/
│   │   ├── config/        # App configuration
│   │   ├── model/         # Domain models
│   │   ├── repository/    # Database layer
│   │   ├── service/       # Business logic
│   │   ├── handler/       # HTTP handlers
│   │   ├── middleware/     # JWT, admin
│   │   └── router/        # Route definitions
│   ├── migrations/        # SQL migration files
│   ├── .env.example
│   └── go.mod
└── frontend/
    ├── src/
    │   ├── components/    # Reusable UI
    │   ├── pages/         # Route pages
    │   ├── layouts/       # Page layouts
    │   ├── routes/        # Protected routes
    │   ├── context/       # Auth context
    │   ├── services/      # API calls (axios)
    │   └── hooks/         # Custom hooks
    ├── package.json
    └── vite.config.js
```

---

## ER Diagram (Entities)

```
users ──────────────────────────────────────────┐
  id, name, email, password_hash, role           │
  created_at, updated_at                          │
                                                  │
categories                                        │
  id, name, created_at                           │
       │                                          │
       ▼                                          │
products ◄──────────────────────────────────────┤
  id, name, description, price, image_url         │
  stock, category_id, created_at, updated_at      │
       │                                          │
       ├──────────────────────────────────────────┤
       ▼                                          ▼
cart_items                                orders
  id, user_id, product_id, quantity         id, user_id, total_price
  created_at                                status, created_at
                                                  │
                                                  ▼
                                           order_items
                                             id, order_id, product_id
                                             quantity, price
```

---

## API Endpoints

### Auth
| Method | Endpoint        | Auth | Description   |
|--------|----------------|------|---------------|
| POST   | /auth/register | No   | Register user |
| POST   | /auth/login    | No   | Login         |
| GET    | /auth/me       | Yes  | Current user  |

### Categories
| Method | Endpoint      | Auth  | Description          |
|--------|--------------|-------|----------------------|
| GET    | /categories  | No    | List all categories  |
| POST   | /categories  | Admin | Create category      |

### Products
| Method | Endpoint       | Auth  | Description                      |
|--------|---------------|-------|----------------------------------|
| GET    | /products     | No    | List (search, filter, paginate)  |
| GET    | /products/:id | No    | Get single product               |
| POST   | /products     | Admin | Create product                   |
| PUT    | /products/:id | Admin | Update product                   |
| DELETE | /products/:id | Admin | Delete product                   |

### Cart
| Method | Endpoint    | Auth | Description       |
|--------|------------|------|-------------------|
| GET    | /cart      | Yes  | Get user cart     |
| POST   | /cart      | Yes  | Add item to cart  |
| PUT    | /cart/:id  | Yes  | Update quantity   |
| DELETE | /cart/:id  | Yes  | Remove cart item  |

### Orders
| Method | Endpoint      | Auth | Description        |
|--------|--------------|------|--------------------|
| POST   | /orders      | Yes  | Create from cart   |
| GET    | /orders      | Yes  | List user orders   |
| GET    | /orders/:id  | Yes  | Get order details  |

### Health
| Method | Endpoint | Auth | Description  |
|--------|---------|------|--------------|
| GET    | /health | No   | Health check |

---

## Getting Started

### Prerequisites
- Go 1.22+
- Node.js 18+
- PostgreSQL 14+

### 1. Setup Database

```bash
createdb mini_ecommerce

# Run migrations in order
psql -d mini_ecommerce -f backend/migrations/001_create_users.sql
psql -d mini_ecommerce -f backend/migrations/002_create_categories.sql
psql -d mini_ecommerce -f backend/migrations/003_create_products.sql
psql -d mini_ecommerce -f backend/migrations/004_create_cart_items.sql
psql -d mini_ecommerce -f backend/migrations/005_create_orders.sql
psql -d mini_ecommerce -f backend/migrations/006_seed_data.sql
```

### 2. Start Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials

go mod tidy
go run ./cmd/api
# Server starts on http://localhost:8080
```

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev
# App starts on http://localhost:5173
```

### 4. Default Admin Account

After running seed:
- **Email:** admin@example.com
- **Password:** admin123

---

## Example API Requests

### Register
```bash
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"secret123"}'
```

### Login
```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"secret123"}'
```

### Get Products (with filters)
```bash
curl "http://localhost:8080/api/v1/products?search=phone&category=1&page=1&limit=10"
```

### Add to Cart
```bash
curl -X POST http://localhost:8080/api/v1/cart \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"product_id":1,"quantity":2}'
```

### Place Order
```bash
curl -X POST http://localhost:8080/api/v1/orders \
  -H "Authorization: Bearer <token>"
```

### Create Product (Admin)
```bash
curl -X POST http://localhost:8080/api/v1/products \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{"name":"New Product","description":"...","price":99.99,"stock":50,"category_id":1}'
```

---

## Example JSON Responses

### Auth Login Response
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John",
      "email": "john@example.com",
      "role": "user",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  }
}
```

### Products List Response
```json
{
  "success": true,
  "data": {
    "products": [...],
    "total": 10,
    "page": 1,
    "limit": 12,
    "total_pages": 1
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": "invalid email or password"
}
```

---

## V2 Improvements (Roadmap)

- [ ] Docker + docker-compose
- [ ] Redis for session/cache
- [ ] Swagger / OpenAPI docs
- [ ] File upload for product images
- [ ] Refresh tokens
- [ ] Unit & integration tests
- [ ] Payment integration (Stripe)
- [ ] Email notifications
- [ ] Deploy to VPS / Railway
