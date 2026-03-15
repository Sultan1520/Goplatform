package router

import (
	"github.com/Sultan1520/mini-ecommerce/internal/config"
	"github.com/Sultan1520/mini-ecommerce/internal/handler"
	"github.com/Sultan1520/mini-ecommerce/internal/middleware"
	"github.com/go-chi/chi/v5"
	chiMiddleware "github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
)

func New(
	cfg *config.Config,
	authH *handler.AuthHandler,
	categoryH *handler.CategoryHandler,
	productH *handler.ProductHandler,
	cartH *handler.CartHandler,
	orderH *handler.OrderHandler,
) *chi.Mux {
	r := chi.NewRouter()

	r.Use(chiMiddleware.Logger)
	r.Use(chiMiddleware.Recoverer)
	r.Use(chiMiddleware.RealIP)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5173", "http://localhost:3000"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Authorization", "Content-Type"},
		AllowCredentials: true,
	}))

	r.Get("/health", handler.Health)

	r.Route("/api/v1", func(r chi.Router) {
		// Auth
		r.Post("/auth/register", authH.Register)
		r.Post("/auth/login", authH.Login)
		r.With(middleware.Auth(cfg)).Get("/auth/me", authH.Me)

		// Categories
		r.Get("/categories", categoryH.GetAll)
		r.With(middleware.Auth(cfg), middleware.AdminOnly).Post("/categories", categoryH.Create)

		// Products
		r.Get("/products", productH.List)
		r.Get("/products/{id}", productH.GetByID)
		r.With(middleware.Auth(cfg), middleware.AdminOnly).Post("/products", productH.Create)
		r.With(middleware.Auth(cfg), middleware.AdminOnly).Put("/products/{id}", productH.Update)
		r.With(middleware.Auth(cfg), middleware.AdminOnly).Delete("/products/{id}", productH.Delete)

		// Cart (auth required)
		r.Group(func(r chi.Router) {
			r.Use(middleware.Auth(cfg))
			r.Get("/cart", cartH.GetCart)
			r.Post("/cart", cartH.AddItem)
			r.Put("/cart/{id}", cartH.UpdateItem)
			r.Delete("/cart/{id}", cartH.DeleteItem)
		})

		// Orders (auth required)
		r.Group(func(r chi.Router) {
			r.Use(middleware.Auth(cfg))
			r.Post("/orders", orderH.Create)
			r.Get("/orders", orderH.GetAll)
			r.Get("/orders/{id}", orderH.GetByID)
		})
	})

	return r
}
