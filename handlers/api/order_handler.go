package api

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"

	"go.laravel.com/web"

	"app/internal/repository"
	"app/internal/response"
	"app/internal/service"
)

type OrderHandler struct {
	svc  *service.OrderService
	repo repository.OrderRepository
}

func NewOrderHandler(svc *service.OrderService, repo repository.OrderRepository) *OrderHandler {
	return &OrderHandler{svc: svc, repo: repo}
}

func (h *OrderHandler) List(req *web.Request) *web.Response {
	orders, err := h.repo.List(req.Context())
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to fetch orders", err.Error())
	}
	return response.OK("Orders fetched", orders)
}

func (h *OrderHandler) Create(req *web.Request) *web.Response {
	var in service.CreateOrderInput
	if err := json.NewDecoder(req.Body).Decode(&in); err != nil {
		return response.Error(http.StatusBadRequest, "Invalid JSON payload", err.Error())
	}
	if strings.TrimSpace(in.CustomerName) == "" || strings.TrimSpace(in.CustomerPhone) == "" || strings.TrimSpace(in.Address) == "" {
		return response.Error(http.StatusUnprocessableEntity, "customer_name, customer_phone, and address are required", nil)
	}

	res, err := h.svc.PlaceOrder(req.Context(), in)
	if errors.Is(err, service.ErrEmptyOrderItems) || errors.Is(err, service.ErrInsufficientStock) || errors.Is(err, repository.ErrProductNotFound) {
		return response.Error(http.StatusUnprocessableEntity, err.Error(), nil)
	}
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to place order", err.Error())
	}
	return response.Created("Order created", res)
}

type updateOrderStatusRequest struct {
	Status         string  `json:"status"`
	Courier        *string `json:"courier"`
	TrackingNumber *string `json:"tracking_number"`
}

func (h *OrderHandler) UpdateStatus(req *web.Request) *web.Response {
	id, err := strconv.ParseInt(req.PathValue("id"), 10, 64)
	if err != nil {
		return response.Error(http.StatusBadRequest, "Invalid order ID", nil)
	}
	var body updateOrderStatusRequest
	if err := json.NewDecoder(req.Body).Decode(&body); err != nil {
		return response.Error(http.StatusBadRequest, "Invalid JSON payload", err.Error())
	}
	if strings.TrimSpace(body.Status) == "" {
		return response.Error(http.StatusUnprocessableEntity, "status is required", nil)
	}

	err = h.svc.UpdateStatus(req.Context(), id, body.Status, body.Courier, body.TrackingNumber)
	if errors.Is(err, repository.ErrOrderNotFound) {
		return response.Error(http.StatusNotFound, "Order not found", nil)
	}
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to update order status", err.Error())
	}
	return response.OK("Order status updated", nil)
}
