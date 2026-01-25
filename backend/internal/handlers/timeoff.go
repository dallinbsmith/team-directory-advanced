package handlers

import (
	"fmt"
	"net/http"

	"github.com/smith-dallin/manager-dashboard/internal/middleware"
	"github.com/smith-dallin/manager-dashboard/internal/models"
	"github.com/smith-dallin/manager-dashboard/internal/repository"
	"github.com/smith-dallin/manager-dashboard/internal/services"
)

type TimeOffHandlers struct {
	timeOffRepo repository.TimeOffRepository
	userRepo    repository.UserRepository
}

func NewTimeOffHandlers(timeOffRepo repository.TimeOffRepository, userRepo repository.UserRepository) *TimeOffHandlers {
	return &TimeOffHandlers{
		timeOffRepo: timeOffRepo,
		userRepo:    userRepo,
	}
}

// Create creates a new time off request
func (h *TimeOffHandlers) Create(w http.ResponseWriter, r *http.Request) {
	currentUser := requireAuth(w, r)
	if currentUser == nil {
		return
	}

	var req models.CreateTimeOffRequestInput
	if !decodeJSON(w, r, &req) || !validateRequest(w, &req) {
		return
	}

	// Determine the target user ID
	targetUserID := currentUser.ID
	var targetUser *models.User

	// If user_id is provided, this is a supervisor/admin creating for another user
	if req.UserID != nil && *req.UserID != currentUser.ID {
		authz := middleware.GetAuthorizationService(r.Context())
		if authz == nil {
			respondError(w, http.StatusInternalServerError, "Authorization service unavailable")
			return
		}

		// Use centralized authorization for creating time-off for others
		if err := authz.Can(r.Context(), services.ActionCreate, services.PermissionContext{
			Actor:        currentUser,
			Resource:     services.ResourceTimeOff,
			TargetUserID: *req.UserID,
		}); err != nil {
			respondError(w, http.StatusForbidden, err.Error())
			return
		}

		// Get the target user for the response
		var err error
		targetUser, err = h.userRepo.GetByID(r.Context(), *req.UserID)
		if err != nil || targetUser == nil {
			respondError(w, http.StatusBadRequest, "Invalid user ID")
			return
		}

		targetUserID = *req.UserID
	} else {
		targetUser = currentUser
	}

	timeOff, err := h.timeOffRepo.Create(r.Context(), targetUserID, &req)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to create time off request")
		return
	}

	// If auto_approve is set and requester is supervisor/admin creating for another user
	if req.AutoApprove && req.UserID != nil && *req.UserID != currentUser.ID && currentUser.IsSupervisorOrAdmin() {
		approveReq := &models.ReviewTimeOffRequestInput{
			Status: models.TimeOffStatusApproved,
		}
		if err := h.timeOffRepo.Review(r.Context(), timeOff.ID, currentUser.ID, approveReq); err != nil {
			// Request created but approval failed - log but don't fail the request
			// The request will remain in pending status
		} else {
			timeOff.Status = models.TimeOffStatusApproved
			timeOff.ReviewerID = &currentUser.ID
		}
	}

	// Add user info to response
	timeOff.User = targetUser

	respondJSON(w, http.StatusCreated, timeOff)
}

// GetMyRequests returns time off requests visible to the current user:
// - Employees: only their own requests
// - Supervisors/Admins: their own + their direct reports' requests
func (h *TimeOffHandlers) GetMyRequests(w http.ResponseWriter, r *http.Request) {
	currentUser := requireAuth(w, r)
	if currentUser == nil {
		return
	}

	// Optional status filter
	var statusFilter *models.TimeOffStatus
	statusStr := r.URL.Query().Get("status")
	if statusStr != "" {
		status := models.TimeOffStatus(statusStr)
		if models.ValidTimeOffStatuses[status] {
			statusFilter = &status
		}
	}

	// Use GetVisibleRequests which returns role-appropriate results
	requests, err := h.timeOffRepo.GetVisibleRequests(r.Context(), currentUser, statusFilter)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch time off requests")
		return
	}

	if requests == nil {
		requests = []models.TimeOffRequest{}
	}

	respondJSON(w, http.StatusOK, requests)
}

// GetByID returns a specific time off request
func (h *TimeOffHandlers) GetByID(w http.ResponseWriter, r *http.Request) {
	currentUser := requireAuth(w, r)
	if currentUser == nil {
		return
	}

	id, err := parseIDParam(r, "id")
	if err != nil {
		respondError(w, http.StatusBadRequest, "Invalid time off request ID")
		return
	}

	timeOff, err := h.timeOffRepo.GetByIDWithUser(r.Context(), id)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch time off request")
		return
	}
	if timeOff == nil {
		respondError(w, http.StatusNotFound, "Time off request not found")
		return
	}

	// Check permission using centralized authorization
	authz := middleware.GetAuthorizationService(r.Context())
	if authz == nil {
		respondError(w, http.StatusInternalServerError, "Authorization service unavailable")
		return
	}

	if err := authz.Can(r.Context(), services.ActionView, services.PermissionContext{
		Actor:          currentUser,
		Resource:       services.ResourceTimeOff,
		TimeOffRequest: timeOff,
	}); err != nil {
		respondError(w, http.StatusForbidden, err.Error())
		return
	}

	respondJSON(w, http.StatusOK, timeOff)
}

// Cancel cancels a pending time off request
func (h *TimeOffHandlers) Cancel(w http.ResponseWriter, r *http.Request) {
	currentUser := requireAuth(w, r)
	if currentUser == nil {
		return
	}

	id, err := parseIDParam(r, "id")
	if err != nil {
		respondError(w, http.StatusBadRequest, "Invalid time off request ID")
		return
	}

	err = h.timeOffRepo.Cancel(r.Context(), id, currentUser.ID)
	if err != nil {
		respondError(w, http.StatusBadRequest, fmt.Sprintf("Failed to cancel time off request: %v", err))
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

// GetPending returns pending time off requests for review
func (h *TimeOffHandlers) GetPending(w http.ResponseWriter, r *http.Request) {
	currentUser := requireAuth(w, r)
	if currentUser == nil {
		return
	}

	// Use centralized authorization - only supervisors and admins can review
	authz := middleware.GetAuthorizationService(r.Context())
	if authz == nil {
		respondError(w, http.StatusInternalServerError, "Authorization service unavailable")
		return
	}

	if err := authz.Can(r.Context(), services.ActionReview, services.PermissionContext{
		Actor:    currentUser,
		Resource: services.ResourceTimeOff,
	}); err != nil {
		respondError(w, http.StatusForbidden, err.Error())
		return
	}

	var requests []models.TimeOffRequest
	var err error

	if currentUser.IsAdmin() {
		// Admin sees all pending
		requests, err = h.timeOffRepo.GetAllPending(r.Context())
	} else {
		// Supervisor sees only direct reports
		requests, err = h.timeOffRepo.GetPendingForSupervisor(r.Context(), currentUser.ID)
	}

	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch pending requests")
		return
	}

	if requests == nil {
		requests = []models.TimeOffRequest{}
	}

	// Support optional pagination
	if shouldPaginate(r) {
		p := parsePagination(r)
		paginated, total := paginateSlice(requests, p)
		respondPaginated(w, paginated, total, p)
		return
	}

	respondJSON(w, http.StatusOK, requests)
}

// Review approves or rejects a time off request
func (h *TimeOffHandlers) Review(w http.ResponseWriter, r *http.Request) {
	currentUser := requireAuth(w, r)
	if currentUser == nil {
		return
	}

	id, err := parseIDParam(r, "id")
	if err != nil {
		respondError(w, http.StatusBadRequest, "Invalid time off request ID")
		return
	}

	// Get the request to check authorization
	timeOff, err := h.timeOffRepo.GetByIDWithUser(r.Context(), id)
	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch time off request")
		return
	}
	if timeOff == nil {
		respondError(w, http.StatusNotFound, "Time off request not found")
		return
	}

	// Use centralized authorization for review permission
	authz := middleware.GetAuthorizationService(r.Context())
	if authz == nil {
		respondError(w, http.StatusInternalServerError, "Authorization service unavailable")
		return
	}

	if err := authz.Can(r.Context(), services.ActionReview, services.PermissionContext{
		Actor:        currentUser,
		Resource:     services.ResourceTimeOff,
		TargetUserID: timeOff.UserID,
	}); err != nil {
		respondError(w, http.StatusForbidden, err.Error())
		return
	}

	var req models.ReviewTimeOffRequestInput
	if !decodeJSON(w, r, &req) || !validateRequest(w, &req) {
		return
	}

	err = h.timeOffRepo.Review(r.Context(), id, currentUser.ID, &req)
	if err != nil {
		respondError(w, http.StatusBadRequest, fmt.Sprintf("Failed to review time off request: %v", err))
		return
	}

	// Return updated request
	updated, _ := h.timeOffRepo.GetByIDWithUser(r.Context(), id)
	respondJSON(w, http.StatusOK, updated)
}

// GetTeamTimeOff returns approved time off for supervisor's team
func (h *TimeOffHandlers) GetTeamTimeOff(w http.ResponseWriter, r *http.Request) {
	currentUser := requireAuth(w, r)
	if currentUser == nil {
		return
	}

	// Use centralized authorization - supervisors and admins can view team time off
	authz := middleware.GetAuthorizationService(r.Context())
	if authz == nil {
		respondError(w, http.StatusInternalServerError, "Authorization service unavailable")
		return
	}

	if err := authz.Can(r.Context(), services.ActionView, services.PermissionContext{
		Actor:    currentUser,
		Resource: services.ResourceTimeOff,
	}); err != nil {
		// For team time off, we need to check supervisor role explicitly
		if !currentUser.IsSupervisorOrAdmin() {
			respondError(w, http.StatusForbidden, "Forbidden: supervisor or admin access required")
			return
		}
	}

	var requests []models.TimeOffRequest
	var err error

	if currentUser.IsAdmin() {
		// Admin can see all approved time off
		requests, err = h.timeOffRepo.GetAllApproved(r.Context())
	} else {
		// Supervisor sees only direct reports
		requests, err = h.timeOffRepo.GetTeamTimeOff(r.Context(), currentUser.ID)
	}

	if err != nil {
		respondError(w, http.StatusInternalServerError, "Failed to fetch team time off")
		return
	}

	if requests == nil {
		requests = []models.TimeOffRequest{}
	}

	// Support optional pagination
	if shouldPaginate(r) {
		p := parsePagination(r)
		paginated, total := paginateSlice(requests, p)
		respondPaginated(w, paginated, total, p)
		return
	}

	respondJSON(w, http.StatusOK, requests)
}

