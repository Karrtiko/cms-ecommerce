package api

import (
	"net/http"

	"go.laravel.com/web"

	"app/internal/repository"
	"app/internal/response"
)

type CustomerHandler struct {
	repo repository.CustomerRepository
}

func NewCustomerHandler(repo repository.CustomerRepository) *CustomerHandler {
	return &CustomerHandler{repo: repo}
}

func (h *CustomerHandler) List(req *web.Request) *web.Response {
	customers, err := h.repo.List(req.Context())
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to fetch customers", err.Error())
	}
	return response.OK("Customers fetched", customers)
}
