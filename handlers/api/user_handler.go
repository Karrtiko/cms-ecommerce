package api

import (
	"net/http"

	"go.laravel.com/web"

	"app/internal/repository"
	"app/internal/response"
)

type UserHandler struct {
	repo repository.UserRepository
}

func NewUserHandler(repo repository.UserRepository) *UserHandler {
	return &UserHandler{repo: repo}
}

func (h *UserHandler) List(req *web.Request) *web.Response {
	users, err := h.repo.List(req.Context())
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to fetch users", err.Error())
	}
	return response.OK("Users fetched", users)
}
