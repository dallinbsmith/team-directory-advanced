package database

import (
	"context"
	"testing"

	"github.com/smith-dallin/manager-dashboard/internal/database/dbx"
)

func TestInvitationRepository_Revoke(t *testing.T) {
	tests := []struct {
		name     string
		id       int64
		affected int64
		wantErr  bool
	}{
		{
			name:     "revokes pending invitation successfully",
			id:       1,
			affected: 1,
			wantErr:  false,
		},
		{
			name:     "returns error when invitation not found or already processed",
			id:       999,
			affected: 0,
			wantErr:  true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			db := &mockDB{
				execFunc: func(ctx context.Context, sql string, args ...interface{}) (dbx.Result, error) {
					return &mockResult{affected: tt.affected}, nil
				},
			}

			repo := NewInvitationRepository(db, 7)
			err := repo.Revoke(context.Background(), tt.id)

			if (err != nil) != tt.wantErr {
				t.Errorf("Revoke() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestInvitationRepository_ExpirePending(t *testing.T) {
	tests := []struct {
		name    string
		wantErr bool
	}{
		{
			name:    "expires pending invitations successfully",
			wantErr: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			db := &mockDB{
				execFunc: func(ctx context.Context, sql string, args ...interface{}) (dbx.Result, error) {
					return &mockResult{affected: 5}, nil
				},
			}

			repo := NewInvitationRepository(db, 7)
			err := repo.ExpirePending(context.Background())

			if (err != nil) != tt.wantErr {
				t.Errorf("ExpirePending() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestNewInvitationRepository(t *testing.T) {
	tests := []struct {
		name       string
		expiryDays int
		wantExpiry int
	}{
		{
			name:       "uses provided expiry days",
			expiryDays: 14,
			wantExpiry: 14,
		},
		{
			name:       "defaults to 7 days when 0",
			expiryDays: 0,
			wantExpiry: 7,
		},
		{
			name:       "defaults to 7 days when negative",
			expiryDays: -1,
			wantExpiry: 7,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			db := &mockDB{}
			repo := NewInvitationRepository(db, tt.expiryDays)

			if repo == nil {
				t.Error("NewInvitationRepository() returned nil")
				return
			}

			if repo.expiryDays != tt.wantExpiry {
				t.Errorf("NewInvitationRepository() expiryDays = %v, want %v", repo.expiryDays, tt.wantExpiry)
			}
		})
	}
}

func TestGenerateToken(t *testing.T) {
	token1, err := generateToken()
	if err != nil {
		t.Errorf("generateToken() error = %v", err)
		return
	}

	if len(token1) != 64 {
		t.Errorf("generateToken() length = %v, want 64", len(token1))
	}

	// Test uniqueness
	token2, _ := generateToken()
	if token1 == token2 {
		t.Error("generateToken() should generate unique tokens")
	}
}
