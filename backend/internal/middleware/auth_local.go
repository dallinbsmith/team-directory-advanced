package middleware

import (
	"context"
	"net/http"

	"github.com/smith-dallin/manager-dashboard/internal/database"
	"github.com/smith-dallin/manager-dashboard/internal/models"
)

// LocalAuthMiddleware provides a mock authentication middleware for local development
// It bypasses all JWT validation and injects a hardcoded admin user into the request context
type LocalAuthMiddleware struct {
	userRepo *database.UserRepository
}

// NewLocalAuthMiddleware creates a new local auth middleware
func NewLocalAuthMiddleware(userRepo *database.UserRepository) *LocalAuthMiddleware {
	return &LocalAuthMiddleware{userRepo: userRepo}
}

// Authenticate is the middleware function that injects a mock admin user
func (m *LocalAuthMiddleware) Authenticate(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ctx := r.Context()

		user, err := m.getOrCreateLocalAdmin(ctx)
		if err != nil {
			http.Error(w, "Failed to get/create local admin user: "+err.Error(), http.StatusInternalServerError)
			return
		}

		ctx = context.WithValue(ctx, RealUserContextKey, user)
		ctx = context.WithValue(ctx, UserContextKey, user)
		ctx = context.WithValue(ctx, ImpersonationContextKey, false)

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

// getOrCreateLocalAdmin gets or creates the local admin user
func (m *LocalAuthMiddleware) getOrCreateLocalAdmin(ctx context.Context) (*models.User, error) {
	const localAdminEmail = "admin@localhost.dev"
	const localAdminAuth0ID = "local|admin"

	user, err := m.userRepo.GetByAuth0ID(ctx, localAdminAuth0ID)
	if err == nil {
		return user, nil
	}

	user, err = m.userRepo.GetByEmail(ctx, localAdminEmail)
	if err == nil {
		return user, nil
	}

	user, err = m.userRepo.CreateOrUpdate(ctx, localAdminAuth0ID, localAdminEmail, "Local", "Admin")
	if err != nil {
		return nil, err
	}

	adminRole := models.RoleAdmin
	user, err = m.userRepo.Update(ctx, user.ID, &models.UpdateUserRequest{
		Role: &adminRole,
	})
	if err != nil {
		return nil, err
	}

	return user, nil
}
