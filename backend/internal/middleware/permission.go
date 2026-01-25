package middleware

import (
	"context"
	"net/http"

	"github.com/smith-dallin/manager-dashboard/internal/services"
)

type authzContextKey struct{}

// AuthorizationMiddleware adds the authorization service to the request context
func AuthorizationMiddleware(authz *services.AuthorizationService) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			ctx := context.WithValue(r.Context(), authzContextKey{}, authz)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

// GetAuthorizationService retrieves the authorization service from context
func GetAuthorizationService(ctx context.Context) *services.AuthorizationService {
	if authz, ok := ctx.Value(authzContextKey{}).(*services.AuthorizationService); ok {
		return authz
	}
	return nil
}
