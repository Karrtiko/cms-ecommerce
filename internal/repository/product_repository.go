package repository

import (
	"context"
	"database/sql"
	"errors"

	"go.laravel.com/db"
)

var ErrProductNotFound = errors.New("product not found")

type Product struct {
	ID           int64   `json:"id"`
	Name         string  `json:"name"`
	Category     string  `json:"category"`
	Price        int64   `json:"price"`
	Stock        int64   `json:"stock"`
	ColorsJSON   string  `json:"colors_json"`
	ImageURL     *string `json:"image_url"`
	SectionsJSON *string `json:"sections_json"`
}

type ProductRepository interface {
	List(ctx context.Context, category, search string) ([]Product, error)
	FindByID(ctx context.Context, id int64) (*Product, error)
	Create(ctx context.Context, p *Product) error
	Update(ctx context.Context, p *Product) error
	Delete(ctx context.Context, id int64) error
	AdjustStock(ctx context.Context, id int64, delta int64) error
}

type LaravelProductRepository struct{}

func NewLaravelProductRepository() *LaravelProductRepository {
	return &LaravelProductRepository{}
}

func (r *LaravelProductRepository) List(ctx context.Context, category, search string) ([]Product, error) {
	query := `SELECT id, name, category, price, stock, colors_json, image_url, sections_json FROM products WHERE 1=1`
	args := []any{}
	if category != "" && category != "Semua" {
		query += ` AND category = ?`
		args = append(args, category)
	}
	if search != "" {
		query += ` AND name LIKE ?`
		args = append(args, "%"+search+"%")
	}
	query += ` ORDER BY id DESC`
	return db.Select[Product](ctx, query, args...)
}

func (r *LaravelProductRepository) FindByID(ctx context.Context, id int64) (*Product, error) {
	p, err := db.SelectOne[Product](ctx,
		`SELECT id, name, category, price, stock, colors_json, image_url, sections_json FROM products WHERE id = ? LIMIT 1`,
		id,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrProductNotFound
	}
	if err != nil {
		return nil, err
	}
	return &p, nil
}

func (r *LaravelProductRepository) Create(ctx context.Context, p *Product) error {
	_, err := db.Exec(ctx,
		`INSERT INTO products (name, category, price, stock, colors_json, image_url, sections_json, created_at, updated_at)
		 VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
		p.Name, p.Category, p.Price, p.Stock, p.ColorsJSON, p.ImageURL, p.SectionsJSON,
	)
	return err
}

func (r *LaravelProductRepository) Update(ctx context.Context, p *Product) error {
	_, err := db.Exec(ctx,
		`UPDATE products SET name = ?, category = ?, price = ?, stock = ?, colors_json = ?, image_url = ?, sections_json = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
		p.Name, p.Category, p.Price, p.Stock, p.ColorsJSON, p.ImageURL, p.SectionsJSON, p.ID,
	)
	return err
}

func (r *LaravelProductRepository) Delete(ctx context.Context, id int64) error {
	_, err := db.Exec(ctx, `DELETE FROM products WHERE id = ?`, id)
	return err
}

func (r *LaravelProductRepository) AdjustStock(ctx context.Context, id int64, delta int64) error {
	_, err := db.Exec(ctx,
		`UPDATE products SET stock = stock + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
		delta, id,
	)
	return err
}
