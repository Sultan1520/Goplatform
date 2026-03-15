# ShopGo Backend

Go REST API for Mini E-Commerce.

## Run

```bash
cp .env.example .env
go mod tidy
go run ./cmd/api
```

## Architecture

Layered architecture:
- `cmd/api/main.go` — entry point, dependency wiring
- `internal/config` — environment config
- `internal/model` — domain structs and request/response types
- `internal/repository` — database queries (pgx)
- `internal/service` — business logic
- `internal/handler` — HTTP handlers
- `internal/middleware` — JWT auth, admin check
- `internal/router` — Chi route registration
- `migrations/` — SQL files to run manually
