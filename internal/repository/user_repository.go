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

// UserRepository defines the contract for user and token persistence (DIP).
type UserRepository interface {
	List(ctx context.Context) ([]User, error)
	FindByEmail(ctx context.Context, email string) (*User, error)
	FindByID(ctx context.Context, id int64) (*User, error)
	Create(ctx context.Context, user *User) error
	UpdateProfile(ctx context.Context, id int64, name, email, passwordHash string) error
	SaveToken(ctx context.Context, userID int64, token string) error
	FindUserIDByToken(ctx context.Context, token string) (int64, error)
	DeleteToken(ctx context.Context, token string) error
}

type LaravelUserRepository struct{}

func NewLaravelUserRepository() *LaravelUserRepository {
	return &LaravelUserRepository{}
}

func (r *LaravelUserRepository) List(ctx context.Context) ([]User, error) {
	return db.Select[User](ctx,
		`SELECT id, name, email, '' as password, role FROM users ORDER BY id DESC`,
	)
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

func (r *LaravelUserRepository) UpdateProfile(ctx context.Context, id int64, name, email, passwordHash string) error {
	if passwordHash != "" {
		_, err := db.Exec(ctx,
			`UPDATE users SET name = ?, email = ?, password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
			name, email, passwordHash, id,
		)
		return err
	}
	_, err := db.Exec(ctx,
		`UPDATE users SET name = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
		name, email, id,
	)
	return err
}

func (r *LaravelUserRepository) SaveToken(ctx context.Context, userID int64, token string) error {
	_, err := db.Exec(ctx,
		`INSERT INTO api_tokens (user_id, token, created_at, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
		userID, token,
	)
	return err
}

func (r *LaravelUserRepository) FindUserIDByToken(ctx context.Context, token string) (int64, error) {
	type tokenRow struct {
		UserID int64 `json:"user_id"`
	}
	row, err := db.SelectOne[tokenRow](ctx,
		`SELECT user_id FROM api_tokens WHERE token = ? LIMIT 1`,
		token,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return 0, ErrUserNotFound
	}
	if err != nil {
		return 0, err
	}
	return row.UserID, nil
}

func (r *LaravelUserRepository) DeleteToken(ctx context.Context, token string) error {
	_, err := db.Exec(ctx, `DELETE FROM api_tokens WHERE token = ?`, token)
	return err
}
