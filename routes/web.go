package routes

import (
	"net/http"

	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/welcome"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcome.Show)
	route.Get("/katalog", welcome.Catalog)
	route.Get("/admin/builder", welcome.AdminBuilder)
	route.Get("/admin/orders", welcome.AdminOrders)
	route.Get("/{slug}", welcome.DynamicPage)

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
