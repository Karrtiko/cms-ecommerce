package welcome

import (
	"net/http"

	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/handlers/api"
	"app/internal/service"
)

func Show(r *web.Request) *web.Response {
	return inertia.Render("Storefront", inertia.Props{"slug": "home"})
}

func DynamicPage(r *web.Request) *web.Response {
	return inertia.Render("Storefront", inertia.Props{"slug": r.PathValue("slug")})
}

func Catalog(r *web.Request) *web.Response {
	return inertia.Render("Catalog", inertia.Props{})
}

func AdminBuilder(r *web.Request) *web.Response {
	return inertia.Render("AdminBuilder", inertia.Props{})
}

func AdminOrders(r *web.Request) *web.Response {
	return inertia.Render("AdminOrders", inertia.Props{})
}

// Account renders the Login/Register page, or redirects to /dashboard if already authenticated.
func Account(authSvc *service.AuthService) web.Handler {
	return func(r *web.Request) *web.Response {
		token := api.ExtractAuthToken(r)
		if token != "" {
			if _, err := authSvc.CurrentUser(r.Context(), token); err == nil {
				return web.Redirect("/dashboard")
			}
		}
		return inertia.Render("Auth", inertia.Props{"initialMode": "login"})
	}
}

// Dashboard renders the authenticated user's dashboard, or redirects to /account if unauthenticated.
func Dashboard(authSvc *service.AuthService) web.Handler {
	return func(r *web.Request) *web.Response {
		token := api.ExtractAuthToken(r)
		if token == "" {
			return web.Redirect("/account")
		}
		user, err := authSvc.CurrentUser(r.Context(), token)
		if err != nil {
			return web.Redirect("/account")
		}
		return inertia.Render("Dashboard", inertia.Props{
			"user":    user,
			"section": "dashboard",
		})
	}
}

var adminDashboardSections = map[string]bool{
	"pages":     true,
	"product":   true,
	"orders":    true,
	"users":     true,
	"customers": true,
}

var customerDashboardSections = map[string]bool{
	"pesanan":   true,
	"keranjang": true,
	"wishlist":  true,
	"alamat":    true,
	"profil":    true,
}

// DashboardSection renders a specific /dashboard/{section} sub-page with role-based authorization.
func DashboardSection(authSvc *service.AuthService) web.Handler {
	return func(r *web.Request) *web.Response {
		section := r.PathValue("section")
		isAdminSection := adminDashboardSections[section]
		isCustomerSection := customerDashboardSections[section]
		if !isAdminSection && !isCustomerSection {
			return web.Abort(http.StatusNotFound)
		}
		token := api.ExtractAuthToken(r)
		if token == "" {
			return web.Redirect("/account")
		}
		user, err := authSvc.CurrentUser(r.Context(), token)
		if err != nil {
			return web.Redirect("/account")
		}
		if isAdminSection && user.Role != "admin" {
			return web.Abort(http.StatusForbidden)
		}
		return inertia.Render("Dashboard", inertia.Props{
			"user":    user,
			"section": section,
		})
	}
}
