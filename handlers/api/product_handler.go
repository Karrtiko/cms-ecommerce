package api

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"

	"go.laravel.com/web"

	"app/internal/repository"
	"app/internal/response"
)

type ProductHandler struct {
	repo repository.ProductRepository
}

func NewProductHandler(repo repository.ProductRepository) *ProductHandler {
	return &ProductHandler{repo: repo}
}

func (h *ProductHandler) List(req *web.Request) *web.Response {
	category := req.URL.Query().Get("category")
	search := req.URL.Query().Get("search")
	items, err := h.repo.List(req.Context(), category, search)
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to fetch products", err.Error())
	}
	return response.OK("Products fetched", items)
}

func (h *ProductHandler) Create(req *web.Request) *web.Response {
	var p repository.Product
	if err := json.NewDecoder(req.Body).Decode(&p); err != nil {
		return response.Error(http.StatusBadRequest, "Invalid JSON payload", err.Error())
	}
	if p.Name == "" || p.Category == "" || p.Price <= 0 {
		return response.Error(http.StatusUnprocessableEntity, "name, category, and positive price are required", nil)
	}
	if p.ColorsJSON == "" {
		p.ColorsJSON = "[]"
	}
	if err := h.repo.Create(req.Context(), &p); err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to create product", err.Error())
	}
	return response.Created("Product created", p)
}

func (h *ProductHandler) Update(req *web.Request) *web.Response {
	id, err := strconv.ParseInt(req.PathValue("id"), 10, 64)
	if err != nil {
		return response.Error(http.StatusBadRequest, "Invalid product ID", nil)
	}
	if _, err := h.repo.FindByID(req.Context(), id); errors.Is(err, repository.ErrProductNotFound) {
		return response.Error(http.StatusNotFound, "Product not found", nil)
	}
	var p repository.Product
	if err := json.NewDecoder(req.Body).Decode(&p); err != nil {
		return response.Error(http.StatusBadRequest, "Invalid JSON payload", err.Error())
	}
	p.ID = id
	if err := h.repo.Update(req.Context(), &p); err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to update product", err.Error())
	}
	return response.OK("Product updated", p)
}

func (h *ProductHandler) Delete(req *web.Request) *web.Response {
	id, err := strconv.ParseInt(req.PathValue("id"), 10, 64)
	if err != nil {
		return response.Error(http.StatusBadRequest, "Invalid product ID", nil)
	}
	if err := h.repo.Delete(req.Context(), id); err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to delete product", err.Error())
	}
	return response.OK("Product deleted", nil)
}
