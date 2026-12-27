package routes

import (
	"os"

	laravel "go.laravel.com"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	apiHandler "app/handlers/api"
	"app/internal/middleware"
	"app/internal/repository"
	"app/internal/service"
)

func API(route *routing.Router, cfg *config.Config) {
	route.Get("/version", version)

	userRepo := repository.NewLaravelUserRepository()
	productRepo := repository.NewLaravelProductRepository()
	orderRepo := repository.NewLaravelOrderRepository()
	customerRepo := repository.NewLaravelCustomerRepository()
	cmsRepo := repository.NewLaravelCMSRepository()

	authSvc := service.NewAuthService(userRepo)
	orderSvc := service.NewOrderService(orderRepo, productRepo, os.Getenv("WA_ADMIN_PHONE"))

	authHandler := apiHandler.NewAuthHandler(authSvc)
	productHandler := apiHandler.NewProductHandler(productRepo)
	mediaHandler := apiHandler.NewMediaHandler()
	orderHandler := apiHandler.NewOrderHandler(orderSvc, orderRepo)
	customerHandler := apiHandler.NewCustomerHandler(customerRepo)
	userHandler := apiHandler.NewUserHandler(userRepo)
	cmsHandler := apiHandler.NewCMSHandler(cmsRepo)

	// Auth
	route.Post("/v1/auth/register", authHandler.Register)
	route.Post("/v1/auth/login", authHandler.Login)
	route.Post("/v1/auth/logout", authHandler.Logout)
	route.Get("/v1/auth/me", authHandler.Me)
	route.Put("/v1/auth/profile", authHandler.UpdateProfile)

	// Products & Media
	route.Get("/v1/products", productHandler.List)
	route.Post("/v1/products", middleware.RequireAdmin(authSvc, productHandler.Create))
	route.Put("/v1/products/{id}", middleware.RequireAdmin(authSvc, productHandler.Update))
	route.Delete("/v1/products/{id}", middleware.RequireAdmin(authSvc, productHandler.Delete))
	route.Post("/v1/media/upload", middleware.RequireAdmin(authSvc, mediaHandler.Upload))
	route.Get("/v1/media", middleware.RequireAdmin(authSvc, mediaHandler.List))
	route.Get("/v1/users", middleware.RequireAdmin(authSvc, userHandler.List))

	// Orders & Customers
	route.Post("/v1/orders", orderHandler.Create)
	route.Get("/v1/orders", middleware.RequireAdmin(authSvc, orderHandler.List))
	route.Patch("/v1/orders/{id}/status", middleware.RequireAdmin(authSvc, orderHandler.UpdateStatus))
	route.Get("/v1/customers", middleware.RequireAdmin(authSvc, customerHandler.List))

	// CMS Studio & Storefront Config
	route.Get("/v1/storefront/config", cmsHandler.GetStorefrontConfig)
	route.Put("/v1/storefront/config", middleware.RequireAdmin(authSvc, cmsHandler.UpdateStorefrontConfig))
	route.Get("/v1/pages", cmsHandler.ListPages)
	route.Get("/v1/pages/{slug}", cmsHandler.GetPage)
	route.Put("/v1/pages/{slug}", middleware.RequireAdmin(authSvc, cmsHandler.SavePage))
	route.Delete("/v1/pages/{slug}", middleware.RequireAdmin(authSvc, cmsHandler.DeletePage))
	route.Get("/v1/public/globals", cmsHandler.GetPublicGlobals)
	route.Put("/v1/admin/globals/{key}", middleware.RequireAdmin(authSvc, cmsHandler.UpdateGlobalSetting))
}

func version(*web.Request) *web.Response {
	return web.JSON(map[string]string{"laravel": laravel.Version})
}
