package welcome

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"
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
