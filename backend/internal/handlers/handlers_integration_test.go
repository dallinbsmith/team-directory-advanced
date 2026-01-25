//go:build integration
// +build integration

package handlers

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/smith-dallin/manager-dashboard/internal/database"
	"github.com/smith-dallin/manager-dashboard/internal/middleware"
	"github.com/smith-dallin/manager-dashboard/internal/models"
	testutil "github.com/smith-dallin/manager-dashboard/internal/testing"
)

func TestGetCurrentUser_Integration(t *testing.T) {
	// Setup test database
	testDB := testutil.SetupTestDB(t)
	defer testDB.Cleanup()

	ctx := context.Background()

	// Seed test data
	testutil.SeedTestDepartment(ctx, testDB.DB, "Engineering")

	userID, err := testutil.SeedTestUser(ctx, testDB.DB, "test@example.com", "John", "Doe", "admin")
	testutil.AssertNoError(t, err, "Failed to seed test user")

	// Create repositories
	userRepo := database.NewUserRepository(testDB.DB)

	// Create handlers
	handlers := NewHandlers(userRepo, nil, nil, nil, nil, nil)

	// Create test request with user in context
	user, err := userRepo.GetByID(ctx, userID)
	testutil.AssertNoError(t, err, "Failed to get test user")

	req := httptest.NewRequest("GET", "/api/me", nil)
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserContextKey, user))

	// Execute request
	rr := httptest.NewRecorder()
	handlers.GetCurrentUser(rr, req)

	// Assert response
	testutil.AssertEqual(t, rr.Code, http.StatusOK, "Status code")

	var response models.User
	err = json.NewDecoder(rr.Body).Decode(&response)
	testutil.AssertNoError(t, err, "Failed to decode response")

	testutil.AssertEqual(t, response.Email, "test@example.com", "Email")
	testutil.AssertEqual(t, response.FirstName, "John", "FirstName")
	testutil.AssertEqual(t, response.LastName, "Doe", "LastName")
}

func TestGetEmployees_Integration(t *testing.T) {
	// Setup test database
	testDB := testutil.SetupTestDB(t)
	defer testDB.Cleanup()

	ctx := context.Background()

	// Seed test data
	testutil.SeedTestDepartment(ctx, testDB.DB, "Engineering")

	// Create supervisor
	supervisorID, err := testutil.SeedTestUser(ctx, testDB.DB, "supervisor@example.com", "Super", "Visor", "supervisor")
	testutil.AssertNoError(t, err, "Failed to seed supervisor")

	// Create employee reporting to supervisor
	_, err = testutil.SeedTestUser(ctx, testDB.DB, "employee@example.com", "Emp", "Loyee", "employee")
	testutil.AssertNoError(t, err, "Failed to seed employee")

	// Update employee's supervisor
	_, err = testDB.DB.Exec(ctx, "UPDATE users SET supervisor_id = $1 WHERE email = $2", supervisorID, "employee@example.com")
	testutil.AssertNoError(t, err, "Failed to set supervisor")

	// Create repositories
	userRepo := database.NewUserRepository(testDB.DB)

	// Create handlers
	handlers := NewHandlers(userRepo, nil, nil, nil, nil, nil)

	// Create test request with supervisor in context
	supervisor, err := userRepo.GetByID(ctx, supervisorID)
	testutil.AssertNoError(t, err, "Failed to get supervisor")

	req := httptest.NewRequest("GET", "/api/employees", nil)
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserContextKey, supervisor))

	// Execute request
	rr := httptest.NewRecorder()
	handlers.GetEmployees(rr, req)

	// Assert response
	testutil.AssertEqual(t, rr.Code, http.StatusOK, "Status code")

	var response []models.User
	err = json.NewDecoder(rr.Body).Decode(&response)
	testutil.AssertNoError(t, err, "Failed to decode response")

	// Supervisor should see their direct reports
	if len(response) == 0 {
		t.Error("Expected at least one employee")
	}
}

func TestGetAllUsers_RequiresAdmin_Integration(t *testing.T) {
	// Setup test database
	testDB := testutil.SetupTestDB(t)
	defer testDB.Cleanup()

	ctx := context.Background()

	// Seed test data
	testutil.SeedTestDepartment(ctx, testDB.DB, "Engineering")

	// Create regular employee (not admin)
	employeeID, err := testutil.SeedTestUser(ctx, testDB.DB, "employee@example.com", "Emp", "Loyee", "employee")
	testutil.AssertNoError(t, err, "Failed to seed employee")

	// Create repositories
	userRepo := database.NewUserRepository(testDB.DB)

	// Create handlers
	handlers := NewHandlers(userRepo, nil, nil, nil, nil, nil)

	// Create test request with non-admin user
	employee, err := userRepo.GetByID(ctx, employeeID)
	testutil.AssertNoError(t, err, "Failed to get employee")

	req := httptest.NewRequest("GET", "/api/users", nil)
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserContextKey, employee))

	// Execute request
	rr := httptest.NewRecorder()
	handlers.GetAllUsers(rr, req)

	// Assert 403 Forbidden for non-admin
	testutil.AssertEqual(t, rr.Code, http.StatusForbidden, "Status code should be 403 for non-admin")
}

func TestGetAllUsers_AdminCanAccess_Integration(t *testing.T) {
	// Setup test database
	testDB := testutil.SetupTestDB(t)
	defer testDB.Cleanup()

	ctx := context.Background()

	// Seed test data
	testutil.SeedTestDepartment(ctx, testDB.DB, "Engineering")

	// Create admin user
	adminID, err := testutil.SeedTestUser(ctx, testDB.DB, "admin@example.com", "Admin", "User", "admin")
	testutil.AssertNoError(t, err, "Failed to seed admin")

	// Create another user to see in the list
	_, err = testutil.SeedTestUser(ctx, testDB.DB, "user2@example.com", "Second", "User", "employee")
	testutil.AssertNoError(t, err, "Failed to seed second user")

	// Create repositories
	userRepo := database.NewUserRepository(testDB.DB)

	// Create handlers
	handlers := NewHandlers(userRepo, nil, nil, nil, nil, nil)

	// Create test request with admin user
	admin, err := userRepo.GetByID(ctx, adminID)
	testutil.AssertNoError(t, err, "Failed to get admin")

	req := httptest.NewRequest("GET", "/api/users", nil)
	req = req.WithContext(context.WithValue(req.Context(), middleware.UserContextKey, admin))

	// Execute request
	rr := httptest.NewRecorder()
	handlers.GetAllUsers(rr, req)

	// Assert success for admin
	testutil.AssertEqual(t, rr.Code, http.StatusOK, "Status code should be 200 for admin")

	var response []models.User
	err = json.NewDecoder(rr.Body).Decode(&response)
	testutil.AssertNoError(t, err, "Failed to decode response")

	// Admin should see all users
	if len(response) < 2 {
		t.Errorf("Expected at least 2 users, got %d", len(response))
	}
}
