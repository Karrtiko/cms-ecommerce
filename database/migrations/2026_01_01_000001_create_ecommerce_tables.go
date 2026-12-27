package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createEcommerceTables(ctx context.Context) error {
	if err := schema.Create(ctx, "store_themes", func(table *schema.Blueprint) {
		table.ID()
		table.String("primary_color").Default("#8B5A2B")
		table.String("accent_color").Default("#D97757")
		table.String("bg_color").Default("#FAF8F5")
		table.String("surface_color").Default("#FFFFFF")
		table.String("text_color").Default("#1F2937")
		table.String("font_pair").Default("Sans")
		table.Timestamps()
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "navbar_configs", func(table *schema.Blueprint) {
		table.ID()
		table.Text("config_json")
		table.Timestamps()
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "pages", func(table *schema.Blueprint) {
		table.ID()
		table.String("title")
		table.String("slug").Unique()
		table.Text("sections_json")
		table.Boolean("is_published").Default(true)
		table.Timestamps()
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "products", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.String("category")
		table.Integer("price")
		table.Integer("stock").Default(0)
		table.Text("colors_json")
		table.String("image_url").Nullable()
		table.Text("sections_json").Nullable()
		table.Timestamps()
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "customers", func(table *schema.Blueprint) {
		table.ID()
		table.Integer("user_id").Nullable()
		table.String("name")
		table.String("email").Unique()
		table.String("phone")
		table.String("tier").Default("Reguler")
		table.Text("address").Nullable()
		table.Integer("total_orders").Default(0)
		table.Integer("total_spend").Default(0)
		table.Timestamps()
	}); err != nil {
		return err
	}

	return schema.Create(ctx, "orders", func(table *schema.Blueprint) {
		table.ID()
		table.String("order_code").Unique()
		table.Integer("customer_id").Nullable()
		table.String("customer_name")
		table.String("customer_phone")
		table.Text("address")
		table.Text("items_json")
		table.Integer("total")
		table.String("status").Default("Menunggu Konfirmasi WA")
		table.String("courier").Nullable()
		table.String("tracking_number").Nullable()
		table.Timestamps()
	})
}
