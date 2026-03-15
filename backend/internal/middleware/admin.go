package middleware

import (
	"net/http"

	"github.com/Sultan1520/mini-ecommerce/internal/model"
)

func AdminOnly(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		role := GetUserRole(r)
		if role != model.RoleAdmin {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusForbidden)
			w.Write([]byte(`{"success":false,"error":"forbidden: admin access required"}`))
			return
		}
		next.ServeHTTP(w, r)
	})
}
