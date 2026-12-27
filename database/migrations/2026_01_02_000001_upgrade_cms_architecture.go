package migrations

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/schema"
)

func upgradeCMSArchitecture(ctx context.Context) error {
	if err := schema.Create(ctx, "global_settings", func(table *schema.Blueprint) {
		table.ID()
		table.String("setting_key").Unique()
		table.Text("value_json")
		table.Timestamps()
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "media_assets", func(table *schema.Blueprint) {
		table.ID()
		table.String("filename")
		table.String("storage_path")
		table.String("mime_type")
		table.Integer("size_bytes")
		table.String("alt_text").Nullable()
		table.Timestamps()
	}); err != nil {
		return err
	}

	_, _ = db.Exec(ctx, `ALTER TABLE pages ADD COLUMN status TEXT DEFAULT 'published'`)
	_, _ = db.Exec(ctx, `ALTER TABLE pages ADD COLUMN seo_meta TEXT DEFAULT '{}'`)
	return nil
}
