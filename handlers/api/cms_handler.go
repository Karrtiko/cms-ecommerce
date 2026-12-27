package api

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"go.laravel.com/web"

	"app/internal/repository"
	"app/internal/response"
)

type CMSHandler struct {
	repo repository.CMSRepository
}

func NewCMSHandler(repo repository.CMSRepository) *CMSHandler {
	return &CMSHandler{repo: repo}
}

func (h *CMSHandler) GetStorefrontConfig(req *web.Request) *web.Response {
	theme, err := h.repo.GetTheme(req.Context())
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to load theme", err.Error())
	}
	navbar, err := h.repo.GetNavbar(req.Context())
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to load navbar", err.Error())
	}
	return response.OK("Storefront config loaded", map[string]any{
		"theme":  theme,
		"navbar": navbar,
	})
}

type updateStorefrontConfigRequest struct {
	Theme  *repository.StoreTheme `json:"theme"`
	Navbar *string                `json:"navbar_config_json"`
}

func (h *CMSHandler) UpdateStorefrontConfig(req *web.Request) *web.Response {
	var body updateStorefrontConfigRequest
	if err := json.NewDecoder(req.Body).Decode(&body); err != nil {
		return response.Error(http.StatusBadRequest, "Invalid JSON payload", err.Error())
	}
	if body.Theme != nil {
		if err := h.repo.SaveTheme(req.Context(), body.Theme); err != nil {
			return response.Error(http.StatusInternalServerError, "Failed to save theme", err.Error())
		}
	}
	if body.Navbar != nil {
		if err := h.repo.SaveNavbar(req.Context(), *body.Navbar); err != nil {
			return response.Error(http.StatusInternalServerError, "Failed to save navbar", err.Error())
		}
	}
	return response.OK("Storefront config updated", nil)
}

func (h *CMSHandler) ListPages(req *web.Request) *web.Response {
	pages, err := h.repo.ListPages(req.Context())
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to list pages", err.Error())
	}
	return response.OK("Pages loaded", pages)
}

func (h *CMSHandler) DeletePage(req *web.Request) *web.Response {
	slug := req.PathValue("slug")
	if slug == "home" || isReservedSlug(slug) {
		return response.Error(http.StatusUnprocessableEntity, "This page cannot be deleted", nil)
	}
	if err := h.repo.DeletePage(req.Context(), slug); err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to delete page", err.Error())
	}
	return response.OK("Page deleted", nil)
}

func (h *CMSHandler) GetPage(req *web.Request) *web.Response {
	slug := req.PathValue("slug")
	page, err := h.repo.GetPageBySlug(req.Context(), slug)
	if errors.Is(err, repository.ErrPageNotFound) {
		return response.Error(http.StatusNotFound, "Page not found", nil)
	}
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to load page", err.Error())
	}
	return response.OK("Page loaded", page)
}

var reservedSlugs = []string{"admin", "api", "account", "dashboard", "login", "logout", "register"}

func isReservedSlug(slug string) bool {
	s := strings.ToLower(strings.Trim(strings.TrimSpace(slug), "/"))
	for _, r := range reservedSlugs {
		if s == r || strings.HasPrefix(s, r+"/") {
			return true
		}
	}
	return false
}

func (h *CMSHandler) SavePage(req *web.Request) *web.Response {
	slug := req.PathValue("slug")
	if isReservedSlug(slug) {
		return response.Error(http.StatusUnprocessableEntity, "Slug is reserved and cannot be managed by CMS", map[string]string{
			"slug": slug,
		})
	}
	var p repository.Page
	if err := json.NewDecoder(req.Body).Decode(&p); err != nil {
		return response.Error(http.StatusBadRequest, "Invalid JSON payload", err.Error())
	}
	p.Slug = slug
	if p.Title == "" {
		p.Title = slug
	}
	if p.SectionsJSON == "" {
		p.SectionsJSON = "[]"
	}
	if err := h.repo.UpsertPage(req.Context(), &p); err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to save page", err.Error())
	}
	return response.OK("Page saved", p)
}

func (h *CMSHandler) GetPublicGlobals(req *web.Request) *web.Response {
	settings, err := h.repo.ListGlobalSettings(req.Context())
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to load globals", err.Error())
	}
	return response.OK("Public globals loaded", settings)
}

func (h *CMSHandler) UpdateGlobalSetting(req *web.Request) *web.Response {
	key := req.PathValue("key")
	var body struct {
		ValueJSON string `json:"value_json"`
	}
	if err := json.NewDecoder(req.Body).Decode(&body); err != nil {
		return response.Error(http.StatusBadRequest, "Invalid JSON payload", err.Error())
	}
	if err := h.repo.UpsertGlobalSetting(req.Context(), key, body.ValueJSON); err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to save global setting", err.Error())
	}
	return response.OK("Global setting updated", nil)
}
