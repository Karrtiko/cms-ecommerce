package api

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"go.laravel.com/web"

	"app/internal/response"
	"app/internal/service"
)

type AuthHandler struct {
	auth *service.AuthService
}

func NewAuthHandler(auth *service.AuthService) *AuthHandler {
	return &AuthHandler{auth: auth}
}

type registerRequest struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

type loginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func (h *AuthHandler) Register(req *web.Request) *web.Response {
	var body registerRequest
	if err := json.NewDecoder(req.Body).Decode(&body); err != nil {
		return response.Error(http.StatusBadRequest, "Invalid JSON payload", err.Error())
	}
	if strings.TrimSpace(body.Name) == "" || strings.TrimSpace(body.Email) == "" || len(body.Password) < 6 {
		return response.Error(http.StatusUnprocessableEntity, "Validation failed", map[string]string{
			"detail": "name, email, and password (min 6 chars) are required",
		})
	}

	user, token, err := h.auth.Register(req.Context(), body.Name, body.Email, body.Password)
	if errors.Is(err, service.ErrEmailAlreadyUsed) {
		return response.Error(http.StatusConflict, "Email already registered", nil)
	}
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to register", err.Error())
	}

	return response.Created("Registration successful", map[string]any{
		"user":  user,
		"token": token,
	}).WithCookie(&http.Cookie{
		Name:     "auth_token",
		Value:    token,
		Path:     "/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	})
}

func (h *AuthHandler) Login(req *web.Request) *web.Response {
	var body loginRequest
	if err := json.NewDecoder(req.Body).Decode(&body); err != nil {
		return response.Error(http.StatusBadRequest, "Invalid JSON payload", err.Error())
	}

	user, token, err := h.auth.Login(req.Context(), body.Email, body.Password)
	if errors.Is(err, service.ErrInvalidCreds) {
		return response.Error(http.StatusUnauthorized, "Invalid email or password", nil)
	}
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to login", err.Error())
	}

	return response.OK("Login successful", map[string]any{
		"user":  user,
		"token": token,
	}).WithCookie(&http.Cookie{
		Name:     "auth_token",
		Value:    token,
		Path:     "/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	})
}

func (h *AuthHandler) Logout(req *web.Request) *web.Response {
	token := ExtractAuthToken(req)
	if token != "" {
		h.auth.Logout(req.Context(), token)
	}
	return response.OK("Logged out", nil).WithCookie(&http.Cookie{
		Name:     "auth_token",
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	})
}

func (h *AuthHandler) Me(req *web.Request) *web.Response {
	token := ExtractAuthToken(req)
	if token == "" {
		return response.Error(http.StatusUnauthorized, "Missing authorization token", nil)
	}
	user, err := h.auth.CurrentUser(req.Context(), token)
	if err != nil {
		return response.Error(http.StatusUnauthorized, "Unauthorized", nil)
	}
	return response.OK("Authenticated user", user)
}

func (h *AuthHandler) UpdateProfile(req *web.Request) *web.Response {
	token := ExtractAuthToken(req)
	if token == "" {
		return response.Error(http.StatusUnauthorized, "Missing authorization token", nil)
	}
	user, err := h.auth.CurrentUser(req.Context(), token)
	if err != nil {
		return response.Error(http.StatusUnauthorized, "Unauthorized", nil)
	}
	var body struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(req.Body).Decode(&body); err != nil {
		return response.Error(http.StatusBadRequest, "Invalid JSON payload", err.Error())
	}
	if strings.TrimSpace(body.Name) == "" || strings.TrimSpace(body.Email) == "" {
		return response.Error(http.StatusUnprocessableEntity, "name and email are required", nil)
	}
	updated, err := h.auth.UpdateProfile(req.Context(), user.ID, body.Name, body.Email, body.Password)
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to update profile", err.Error())
	}
	return response.OK("Profile updated", updated)
}

// ExtractAuthToken reads the token from the Bearer header or the auth_token cookie.
func ExtractAuthToken(req *web.Request) string {
	auth := req.Header.Get("Authorization")
	if strings.HasPrefix(auth, "Bearer ") {
		return strings.TrimPrefix(auth, "Bearer ")
	}
	if c, err := req.Cookie("auth_token"); err == nil && c.Value != "" {
		return c.Value
	}
	return ""
}
