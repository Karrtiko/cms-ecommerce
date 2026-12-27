package service

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"sync"

	"golang.org/x/crypto/bcrypt"

	"app/internal/repository"
)

var (
	ErrEmailAlreadyUsed = errors.New("email already registered")
	ErrInvalidCreds     = errors.New("invalid email or password")
	ErrUnauthorized     = errors.New("unauthorized")
)

type AuthService struct {
	users    repository.UserRepository
	mu       sync.RWMutex
	sessions map[string]int64
}

func NewAuthService(users repository.UserRepository) *AuthService {
	return &AuthService{
		users:    users,
		sessions: make(map[string]int64),
	}
}

func (s *AuthService) Register(ctx context.Context, name, email, password string) (*repository.User, string, error) {
	if _, err := s.users.FindByEmail(ctx, email); err == nil {
		return nil, "", ErrEmailAlreadyUsed
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, "", err
	}

	user := &repository.User{
		Name:     name,
		Email:    email,
		Password: string(hash),
		Role:     "customer",
	}
	if err := s.users.Create(ctx, user); err != nil {
		return nil, "", err
	}

	token, err := s.createSession(user.ID)
	if err != nil {
		return nil, "", err
	}
	return user, token, nil
}

func (s *AuthService) Login(ctx context.Context, email, password string) (*repository.User, string, error) {
	user, err := s.users.FindByEmail(ctx, email)
	if err != nil {
		return nil, "", ErrInvalidCreds
	}
	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password)); err != nil {
		return nil, "", ErrInvalidCreds
	}

	token, err := s.createSession(user.ID)
	if err != nil {
		return nil, "", err
	}
	return user, token, nil
}

func (s *AuthService) Logout(token string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	delete(s.sessions, token)
}

func (s *AuthService) CurrentUser(ctx context.Context, token string) (*repository.User, error) {
	s.mu.RLock()
	userID, ok := s.sessions[token]
	s.mu.RUnlock()
	if !ok {
		return nil, ErrUnauthorized
	}
	return s.users.FindByID(ctx, userID)
}

func (s *AuthService) createSession(userID int64) (string, error) {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	token := hex.EncodeToString(b)
	s.mu.Lock()
	s.sessions[token] = userID
	s.mu.Unlock()
	return token, nil
}
