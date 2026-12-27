package routes

import (
	"net/http"

	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/welcome"
	"app/internal/middleware"
	"app/internal/repository"
	"app/internal/service"
)

func Web(route *routing.Router, cfg *config.Config) {
	authSvc := service.NewAuthService(repository.NewLaravelUserRepository())

	route.Get("/", welcome.Show)
	route.Get("/katalog", welcome.Catalog)
	route.Get("/account", welcome.Account(authSvc))
	route.Get("/dashboard", welcome.Dashboard(authSvc))
	route.Get("/dashboard/{section}", welcome.DashboardSection(authSvc))
	route.Get("/admin/builder", middleware.RequireAdminPage(authSvc, welcome.AdminBuilder))
	route.Get("/admin/orders", middleware.RequireAdminPage(authSvc, welcome.AdminOrders))
	route.Get("/{slug}", welcome.DynamicPage)

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
