package repository

import (
	"context"
	"database/sql"
	"errors"

	"go.laravel.com/db"
)

var ErrUserNotFound = errors.New("user not found")

type User struct {
	ID       int64  `json:"id"`
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"-"`
	Role     string `json:"role"`
}

// UserRepository defines the contract for user persistence (DIP).
type UserRepository interface {
	FindByEmail(ctx context.Context, email string) (*User, error)
	FindByID(ctx context.Context, id int64) (*User, error)
	Create(ctx context.Context, user *User) error
}

type LaravelUserRepository struct{}

func NewLaravelUserRepository() *LaravelUserRepository {
	return &LaravelUserRepository{}
}

func (r *LaravelUserRepository) FindByEmail(ctx context.Context, email string) (*User, error) {
	u, err := db.SelectOne[User](ctx,
		`SELECT id, name, email, password, role FROM users WHERE email = ? LIMIT 1`,
		email,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrUserNotFound
	}
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (r *LaravelUserRepository) FindByID(ctx context.Context, id int64) (*User, error) {
	u, err := db.SelectOne[User](ctx,
		`SELECT id, name, email, password, role FROM users WHERE id = ? LIMIT 1`,
		id,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrUserNotFound
	}
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (r *LaravelUserRepository) Create(ctx context.Context, user *User) error {
	_, err := db.Exec(ctx,
		`INSERT INTO users (name, email, password, role, created_at, updated_at) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
		user.Name, user.Email, user.Password, user.Role,
	)
	if err != nil {
		return err
	}
	created, err := r.FindByEmail(ctx, user.Email)
	if err == nil {
		user.ID = created.ID
	}
	return err
}
