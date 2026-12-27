package response

import (
	"net/http"

	"go.laravel.com/web"
)

// Envelope is the standard API response structure across all /api/v1/* endpoints.
type Envelope struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
	Data    any    `json:"data"`
	Errors  any    `json:"errors"`
}

// OK returns a 200 JSON response.
func OK(message string, data any) *web.Response {
	return web.JSON(Envelope{
		Success: true,
		Message: message,
		Data:    data,
		Errors:  nil,
	})
}

// Created returns a 201 JSON response.
func Created(message string, data any) *web.Response {
	return web.JSON(Envelope{
		Success: true,
		Message: message,
		Data:    data,
		Errors:  nil,
	}).WithStatus(http.StatusCreated)
}

// Error returns an error JSON response with the given HTTP status code.
func Error(status int, message string, errs any) *web.Response {
	return web.JSON(Envelope{
		Success: false,
		Message: message,
		Data:    nil,
		Errors:  errs,
	}).WithStatus(status)
}
