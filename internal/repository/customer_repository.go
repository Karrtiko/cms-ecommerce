package repository

import (
	"context"

	"go.laravel.com/db"
)

type Customer struct {
	ID          int64   `json:"id"`
	UserID      *int64  `json:"user_id"`
	Name        string  `json:"name"`
	Email       string  `json:"email"`
	Phone       string  `json:"phone"`
	Tier        string  `json:"tier"`
	Address     *string `json:"address"`
	TotalOrders int64   `json:"total_orders"`
	TotalSpend  int64   `json:"total_spend"`
}

type CustomerRepository interface {
	List(ctx context.Context) ([]Customer, error)
}

type LaravelCustomerRepository struct{}

func NewLaravelCustomerRepository() *LaravelCustomerRepository {
	return &LaravelCustomerRepository{}
}

func (r *LaravelCustomerRepository) List(ctx context.Context) ([]Customer, error) {
	return db.Select[Customer](ctx,
		`SELECT id, user_id, name, email, phone, tier, address, total_orders, total_spend FROM customers ORDER BY id DESC`,
	)
}
