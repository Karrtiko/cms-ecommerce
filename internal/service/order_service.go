package service

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/url"
	"strings"
	"time"

	"go.laravel.com/db"

	"app/internal/repository"
)

var (
	ErrInsufficientStock = errors.New("insufficient product stock")
	ErrEmptyOrderItems   = errors.New("order must contain at least one item")
)

type OrderItemInput struct {
	ProductID int64  `json:"product_id"`
	Color     string `json:"color"`
	Qty       int64  `json:"qty"`
}

type OrderItemSnapshot struct {
	ProductID int64  `json:"product_id"`
	Name      string `json:"name"`
	Color     string `json:"color"`
	Qty       int64  `json:"qty"`
	Price     int64  `json:"price"`
	Subtotal  int64  `json:"subtotal"`
}

type CreateOrderInput struct {
	CustomerID    *int64           `json:"customer_id"`
	CustomerName  string           `json:"customer_name"`
	CustomerPhone string           `json:"customer_phone"`
	Address       string           `json:"address"`
	Courier       string           `json:"courier"`
	Items         []OrderItemInput `json:"items"`
}

type CreateOrderResult struct {
	Order       *repository.Order `json:"order"`
	WhatsAppURL string            `json:"whatsapp_url"`
	MessageText string            `json:"message_text"`
}

type OrderService struct {
	orders   repository.OrderRepository
	products repository.ProductRepository
	waPhone  string
}

func NewOrderService(orders repository.OrderRepository, products repository.ProductRepository, waPhone string) *OrderService {
	if waPhone == "" {
		waPhone = "6281234567890"
	}
	return &OrderService{orders: orders, products: products, waPhone: waPhone}
}

func (s *OrderService) PlaceOrder(ctx context.Context, in CreateOrderInput) (*CreateOrderResult, error) {
	if len(in.Items) == 0 {
		return nil, ErrEmptyOrderItems
	}

	var createdOrder *repository.Order
	var snapshots []OrderItemSnapshot

	err := db.Transaction(ctx, func(txCtx context.Context) error {
		var total int64
		for _, item := range in.Items {
			if item.Qty <= 0 {
				return ErrEmptyOrderItems
			}
			p, err := s.products.FindByID(txCtx, item.ProductID)
			if err != nil {
				return err
			}
			if p.Stock < item.Qty {
				return fmt.Errorf("%w: %s", ErrInsufficientStock, p.Name)
			}
			if err := s.products.AdjustStock(txCtx, p.ID, -item.Qty); err != nil {
				return err
			}
			sub := p.Price * item.Qty
			total += sub
			snapshots = append(snapshots, OrderItemSnapshot{
				ProductID: p.ID,
				Name:      p.Name,
				Color:     item.Color,
				Qty:       item.Qty,
				Price:     p.Price,
				Subtotal:  sub,
			})
		}

		itemsBytes, err := json.Marshal(snapshots)
		if err != nil {
			return err
		}

		code := fmt.Sprintf("ORD-%d-%04d", time.Now().Year(), time.Now().UnixNano()%10000)
		var courierPtr *string
		if in.Courier != "" {
			courierPtr = &in.Courier
		}

		order := &repository.Order{
			OrderCode:     code,
			CustomerID:    in.CustomerID,
			CustomerName:  in.CustomerName,
			CustomerPhone: in.CustomerPhone,
			Address:       in.Address,
			ItemsJSON:     string(itemsBytes),
			Total:         total,
			Status:        "Menunggu Konfirmasi WA",
			Courier:       courierPtr,
		}
		if err := s.orders.Create(txCtx, order); err != nil {
			return err
		}
		createdOrder = order
		return nil
	})
	if err != nil {
		return nil, err
	}

	msg := formatWhatsAppMessage(createdOrder, snapshots)
	waURL := fmt.Sprintf("https://wa.me/%s?text=%s", s.waPhone, url.QueryEscape(msg))
	return &CreateOrderResult{
		Order:       createdOrder,
		WhatsAppURL: waURL,
		MessageText: msg,
	}, nil
}

func (s *OrderService) UpdateStatus(ctx context.Context, id int64, status string, courier, tracking *string) error {
	existing, err := s.orders.FindByID(ctx, id)
	if err != nil {
		return err
	}

	return db.Transaction(ctx, func(txCtx context.Context) error {
		if status == "Dibatalkan" && existing.Status != "Dibatalkan" {
			var items []OrderItemSnapshot
			if err := json.Unmarshal([]byte(existing.ItemsJSON), &items); err == nil {
				for _, it := range items {
					if err := s.products.AdjustStock(txCtx, it.ProductID, it.Qty); err != nil {
						return err
					}
				}
			}
		}
		return s.orders.UpdateStatus(txCtx, id, status, courier, tracking)
	})
}

func formatWhatsAppMessage(o *repository.Order, items []OrderItemSnapshot) string {
	var b strings.Builder
	b.WriteString("Halo Admin Noora Hijab, saya ingin mengonfirmasi pesanan baru:\n\n")
	fmt.Fprintf(&b, "Kode Pesanan: %s\n", o.OrderCode)
	fmt.Fprintf(&b, "Nama: %s\n", o.CustomerName)
	fmt.Fprintf(&b, "No. HP: %s\n", o.CustomerPhone)
	fmt.Fprintf(&b, "Alamat: %s\n\n", o.Address)
	b.WriteString("Detail Produk:\n")
	for i, it := range items {
		fmt.Fprintf(&b, "%d. %s (%s) - %dx = Rp %d\n", i+1, it.Name, it.Color, it.Qty, it.Subtotal)
	}
	if o.Courier != nil && *o.Courier != "" {
		fmt.Fprintf(&b, "\nKurir Pilihan: %s\n", *o.Courier)
	}
	fmt.Fprintf(&b, "Subtotal Produk: Rp %d\n\n", o.Total)
	b.WriteString("Mohon informasi ongkos kirim & nomor rekening pembayaran ya. Terima kasih!")
	return b.String()
}
