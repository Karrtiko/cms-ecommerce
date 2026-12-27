package routes

import (
	laravel "go.laravel.com"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	apiHandler "app/handlers/api"
	"app/internal/repository"
	"app/internal/service"
)

func API(route *routing.Router, cfg *config.Config) {
	route.Get("/version", version)

	userRepo := repository.NewLaravelUserRepository()
	authSvc := service.NewAuthService(userRepo)
	authHandler := apiHandler.NewAuthHandler(authSvc)

	route.Post("/v1/auth/register", authHandler.Register)
	route.Post("/v1/auth/login", authHandler.Login)
	route.Post("/v1/auth/logout", authHandler.Logout)
	route.Get("/v1/auth/me", authHandler.Me)
}

func version(*web.Request) *web.Response {
	return web.JSON(map[string]string{"laravel": laravel.Version})
}
