package middleware

import (
	"net/http"
	"strings"

	"go.laravel.com/web"

	"app/internal/response"
	"app/internal/service"
)

// RequireAdmin ensures the request carries a valid Bearer token belonging to an admin user.
func RequireAdmin(auth *service.AuthService, next web.Handler) web.Handler {
	return func(req *web.Request) *web.Response {
		header := req.Header.Get("Authorization")
		if !strings.HasPrefix(header, "Bearer ") {
			return response.Error(http.StatusUnauthorized, "Missing authorization token", nil)
		}
		token := strings.TrimPrefix(header, "Bearer ")
		user, err := auth.CurrentUser(req.Context(), token)
		if err != nil {
			return response.Error(http.StatusUnauthorized, "Unauthorized", nil)
		}
		if user.Role != "admin" {
			return response.Error(http.StatusForbidden, "Admin access required", nil)
		}
		return next(req)
	}
}
