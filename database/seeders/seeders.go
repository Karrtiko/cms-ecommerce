package seeders

import (
	"context"

	laravel "go.laravel.com"
	"go.laravel.com/db"
	"golang.org/x/crypto/bcrypt"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database, WithoutEvents: true},
}

func database(ctx context.Context) error {
	hash, err := bcrypt.GenerateFromPassword([]byte("password123"), bcrypt.DefaultCost)
	if err != nil {
		return err
	}

	_, err = db.Exec(ctx,
		`INSERT INTO users (name, email, password, role, created_at, updated_at)
		 VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
		 ON CONFLICT(email) DO UPDATE SET role = 'admin', password = excluded.password`,
		"Admin", "admin@example.com", string(hash), "admin",
	)
	return err
}
