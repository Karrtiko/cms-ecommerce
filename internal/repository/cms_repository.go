package repository

import (
	"context"
	"database/sql"
	"errors"

	"go.laravel.com/db"
)

var ErrPageNotFound = errors.New("page not found")

type StoreTheme struct {
	ID           int64  `json:"id"`
	PrimaryColor string `json:"primary_color"`
	AccentColor  string `json:"accent_color"`
	BgColor      string `json:"bg_color"`
	SurfaceColor string `json:"surface_color"`
	TextColor    string `json:"text_color"`
	FontPair     string `json:"font_pair"`
}

type NavbarConfig struct {
	ID         int64  `json:"id"`
	ConfigJSON string `json:"config_json"`
}

type Page struct {
	ID           int64  `json:"id"`
	Title        string `json:"title"`
	Slug         string `json:"slug"`
	SectionsJSON string `json:"sections_json"`
	NavbarID     string `json:"navbar_id"`
	IsPublished  bool   `json:"is_published"`
}

type GlobalSetting struct {
	ID         int64  `json:"id"`
	SettingKey string `json:"setting_key"`
	ValueJSON  string `json:"value_json"`
}

type CMSRepository interface {
	GetTheme(ctx context.Context) (*StoreTheme, error)
	SaveTheme(ctx context.Context, t *StoreTheme) error
	GetNavbar(ctx context.Context) (*NavbarConfig, error)
	SaveNavbar(ctx context.Context, configJSON string) error
	GetPageBySlug(ctx context.Context, slug string) (*Page, error)
	ListPages(ctx context.Context) ([]Page, error)
	UpsertPage(ctx context.Context, p *Page) error
	DeletePage(ctx context.Context, slug string) error
	ListGlobalSettings(ctx context.Context) ([]GlobalSetting, error)
	UpsertGlobalSetting(ctx context.Context, key, valueJSON string) error
}

type LaravelCMSRepository struct{}

func NewLaravelCMSRepository() *LaravelCMSRepository {
	return &LaravelCMSRepository{}
}

func (r *LaravelCMSRepository) GetTheme(ctx context.Context) (*StoreTheme, error) {
	t, err := db.SelectOne[StoreTheme](ctx,
		`SELECT id, primary_color, accent_color, bg_color, surface_color, text_color, font_pair FROM store_themes ORDER BY id ASC LIMIT 1`,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return &StoreTheme{
			PrimaryColor: "#8B5A2B",
			AccentColor:  "#D97757",
			BgColor:      "#FAF8F5",
			SurfaceColor: "#FFFFFF",
			TextColor:    "#1F2937",
			FontPair:     "Sans",
		}, nil
	}
	if err != nil {
		return nil, err
	}
	return &t, nil
}

func (r *LaravelCMSRepository) SaveTheme(ctx context.Context, t *StoreTheme) error {
	_, err := db.Exec(ctx,
		`INSERT INTO store_themes (id, primary_color, accent_color, bg_color, surface_color, text_color, font_pair, created_at, updated_at)
		 VALUES (1, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
		 ON CONFLICT(id) DO UPDATE SET
		 primary_color = excluded.primary_color,
		 accent_color = excluded.accent_color,
		 bg_color = excluded.bg_color,
		 surface_color = excluded.surface_color,
		 text_color = excluded.text_color,
		 font_pair = excluded.font_pair,
		 updated_at = CURRENT_TIMESTAMP`,
		t.PrimaryColor, t.AccentColor, t.BgColor, t.SurfaceColor, t.TextColor, t.FontPair,
	)
	return err
}

func (r *LaravelCMSRepository) GetNavbar(ctx context.Context) (*NavbarConfig, error) {
	n, err := db.SelectOne[NavbarConfig](ctx,
		`SELECT id, config_json FROM navbar_configs ORDER BY id ASC LIMIT 1`,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return &NavbarConfig{ConfigJSON: "{}"}, nil
	}
	if err != nil {
		return nil, err
	}
	return &n, nil
}

func (r *LaravelCMSRepository) SaveNavbar(ctx context.Context, configJSON string) error {
	_, err := db.Exec(ctx,
		`INSERT INTO navbar_configs (id, config_json, created_at, updated_at)
		 VALUES (1, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
		 ON CONFLICT(id) DO UPDATE SET
		 config_json = excluded.config_json,
		 updated_at = CURRENT_TIMESTAMP`,
		configJSON,
	)
	return err
}

func (r *LaravelCMSRepository) GetPageBySlug(ctx context.Context, slug string) (*Page, error) {
	p, err := db.SelectOne[Page](ctx,
		`SELECT id, title, slug, sections_json, COALESCE(navbar_id, 'default') as navbar_id, is_published FROM pages WHERE slug = ? LIMIT 1`,
		slug,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrPageNotFound
	}
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (r *LaravelCMSRepository) ListPages(ctx context.Context) ([]Page, error) {
	return db.Select[Page](ctx,
		`SELECT id, title, slug, sections_json, COALESCE(navbar_id, 'default') as navbar_id, is_published FROM pages ORDER BY id ASC`,
	)
}

func (r *LaravelCMSRepository) DeletePage(ctx context.Context, slug string) error {
	_, err := db.Exec(ctx, `DELETE FROM pages WHERE slug = ?`, slug)
	return err
}

func (r *LaravelCMSRepository) UpsertPage(ctx context.Context, p *Page) error {
	if p.NavbarID == "" {
		p.NavbarID = "default"
	}
	_, err := db.Exec(ctx,
		`INSERT INTO pages (title, slug, sections_json, navbar_id, is_published, created_at, updated_at)
		 VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
		 ON CONFLICT(slug) DO UPDATE SET
		 title = excluded.title,
		 sections_json = excluded.sections_json,
		 navbar_id = excluded.navbar_id,
		 is_published = excluded.is_published,
		 updated_at = CURRENT_TIMESTAMP`,
		p.Title, p.Slug, p.SectionsJSON, p.NavbarID, p.IsPublished,
	)
	return err
}

func (r *LaravelCMSRepository) ListGlobalSettings(ctx context.Context) ([]GlobalSetting, error) {
	return db.Select[GlobalSetting](ctx,
		`SELECT id, setting_key, value_json FROM global_settings ORDER BY id ASC`,
	)
}

func (r *LaravelCMSRepository) UpsertGlobalSetting(ctx context.Context, key, valueJSON string) error {
	_, err := db.Exec(ctx,
		`INSERT INTO global_settings (setting_key, value_json, created_at, updated_at)
		 VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
		 ON CONFLICT(setting_key) DO UPDATE SET
		 value_json = excluded.value_json,
		 updated_at = CURRENT_TIMESTAMP`,
		key, valueJSON,
	)
	return err
}
