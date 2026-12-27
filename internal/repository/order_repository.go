package repository

import (
	"context"
	"database/sql"
	"errors"

	"go.laravel.com/db"
)

var ErrOrderNotFound = errors.New("order not found")

type Order struct {
	ID             int64   `json:"id"`
	OrderCode      string  `json:"order_code"`
	CustomerID     *int64  `json:"customer_id"`
	CustomerName   string  `json:"customer_name"`
	CustomerPhone  string  `json:"customer_phone"`
	Address        string  `json:"address"`
	ItemsJSON      string  `json:"items_json"`
	Total          int64   `json:"total"`
	Status         string  `json:"status"`
	Courier        *string `json:"courier"`
	TrackingNumber *string `json:"tracking_number"`
}

type OrderRepository interface {
	List(ctx context.Context) ([]Order, error)
	FindByID(ctx context.Context, id int64) (*Order, error)
	Create(ctx context.Context, o *Order) error
	UpdateStatus(ctx context.Context, id int64, status string, courier, trackingNumber *string) error
}

type LaravelOrderRepository struct{}

func NewLaravelOrderRepository() *LaravelOrderRepository {
	return &LaravelOrderRepository{}
}

func (r *LaravelOrderRepository) List(ctx context.Context) ([]Order, error) {
	return db.Select[Order](ctx,
		`SELECT id, order_code, customer_id, customer_name, customer_phone, address, items_json, total, status, courier, tracking_number
		 FROM orders ORDER BY id DESC`,
	)
}

func (r *LaravelOrderRepository) FindByID(ctx context.Context, id int64) (*Order, error) {
	o, err := db.SelectOne[Order](ctx,
		`SELECT id, order_code, customer_id, customer_name, customer_phone, address, items_json, total, status, courier, tracking_number
		 FROM orders WHERE id = ? LIMIT 1`,
		id,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrOrderNotFound
	}
	if err != nil {
		return nil, err
	}
	return &o, nil
}

func (r *LaravelOrderRepository) Create(ctx context.Context, o *Order) error {
	_, err := db.Exec(ctx,
		`INSERT INTO orders (order_code, customer_id, customer_name, customer_phone, address, items_json, total, status, courier, tracking_number, created_at, updated_at)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
		o.OrderCode, o.CustomerID, o.CustomerName, o.CustomerPhone, o.Address, o.ItemsJSON, o.Total, o.Status, o.Courier, o.TrackingNumber,
	)
	if err != nil {
		return err
	}
	created, err := db.SelectOne[Order](ctx,
		`SELECT id, order_code, customer_id, customer_name, customer_phone, address, items_json, total, status, courier, tracking_number
		 FROM orders WHERE order_code = ? LIMIT 1`,
		o.OrderCode,
	)
	if err == nil {
		o.ID = created.ID
	}
	return nil
}

func (r *LaravelOrderRepository) UpdateStatus(ctx context.Context, id int64, status string, courier, trackingNumber *string) error {
	_, err := db.Exec(ctx,
		`UPDATE orders SET status = ?, courier = COALESCE(?, courier), tracking_number = COALESCE(?, tracking_number), updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
		status, courier, trackingNumber, id,
	)
	return err
}
