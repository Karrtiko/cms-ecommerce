package middleware

import (
	"net/http"
	"strings"

	"go.laravel.com/web"

	"app/internal/response"
	"app/internal/service"
)

func tokenFromRequest(req *web.Request) string {
	header := req.Header.Get("Authorization")
	if strings.HasPrefix(header, "Bearer ") {
		return strings.TrimPrefix(header, "Bearer ")
	}
	if c, err := req.Cookie("auth_token"); err == nil && c.Value != "" {
		return c.Value
	}
	return ""
}

// RequireAdmin ensures the API request carries a valid token belonging to an admin user.
func RequireAdmin(auth *service.AuthService, next web.Handler) web.Handler {
	return func(req *web.Request) *web.Response {
		token := tokenFromRequest(req)
		if token == "" {
			return response.Error(http.StatusUnauthorized, "Missing authorization token", nil)
		}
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

// RequireAdminPage protects admin web pages: redirects unauthenticated users to /account and returns 403 for non-admins.
func RequireAdminPage(auth *service.AuthService, next web.Handler) web.Handler {
	return func(req *web.Request) *web.Response {
		token := tokenFromRequest(req)
		if token == "" {
			return web.Redirect("/account")
		}
		user, err := auth.CurrentUser(req.Context(), token)
		if err != nil {
			return web.Redirect("/account")
		}
		if user.Role != "admin" {
			return web.Abort(http.StatusForbidden)
		}
		return next(req)
	}
}
