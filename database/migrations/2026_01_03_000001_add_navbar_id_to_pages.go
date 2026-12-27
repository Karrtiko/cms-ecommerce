package migrations

import (
	"context"

	"go.laravel.com/db"
)

func addNavbarIDToPages(ctx context.Context) error {
	_, _ = db.Exec(ctx, `ALTER TABLE pages ADD COLUMN navbar_id TEXT DEFAULT 'default'`)
	return nil
}
