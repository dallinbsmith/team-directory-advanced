package services

import (
	"context"
	"fmt"

	"github.com/smith-dallin/manager-dashboard/internal/apperrors"
	"github.com/smith-dallin/manager-dashboard/internal/models"
	"github.com/smith-dallin/manager-dashboard/internal/repository"
)

// Action represents a permission action type
type Action string

const (
	ActionView    Action = "view"
	ActionCreate  Action = "create"
	ActionUpdate  Action = "update"
	ActionDelete  Action = "delete"
	ActionReview  Action = "review"
	ActionManage  Action = "manage"
	ActionPublish Action = "publish"
)

// Resource represents a resource type for permission checks
type Resource string

const (
	ResourceUser        Resource = "user"
	ResourceTimeOff     Resource = "time_off"
	ResourceSquad       Resource = "squad"
	ResourceDepartment  Resource = "department"
	ResourceInvitation  Resource = "invitation"
	ResourceJira        Resource = "jira"
	ResourceOrgChart    Resource = "org_chart"
	ResourceMeeting     Resource = "meeting"
	ResourceCalendar    Resource = "calendar"
)

// PermissionContext provides context for permission checks
type PermissionContext struct {
	Actor          *models.User
	Resource       Resource
	TargetUserID   int64
	TargetUser     *models.User
	TimeOffRequest *models.TimeOffRequest
	Meeting        *models.Meeting
}

// AuthorizationService handles authorization logic across the application
type AuthorizationService struct {
	userRepo repository.UserRepository
}

// NewAuthorizationService creates a new authorization service
func NewAuthorizationService(userRepo repository.UserRepository) *AuthorizationService {
	return &AuthorizationService{
		userRepo: userRepo,
	}
}

// isDirectReport checks if targetUserID is a direct report of supervisorID.
// Returns the target user, whether they are a direct report, and any error.
func (s *AuthorizationService) isDirectReport(ctx context.Context, supervisorID, targetUserID int64) (*models.User, bool, error) {
	targetUser, err := s.userRepo.GetByID(ctx, targetUserID)
	if err != nil {
		return nil, false, apperrors.NewInternalError("failed to get user", err)
	}
	if targetUser == nil {
		return nil, false, apperrors.NewNotFoundError("User")
	}
	isReport := targetUser.SupervisorID != nil && *targetUser.SupervisorID == supervisorID
	return targetUser, isReport, nil
}

// CanViewUser checks if the current user can view another user's details
func (s *AuthorizationService) CanViewUser(ctx context.Context, currentUser *models.User, targetUserID int64) error {
	// Guard: Admin can view anyone
	if currentUser.IsAdmin() {
		return nil
	}

	// Guard: Users can view themselves
	if currentUser.ID == targetUserID {
		return nil
	}

	// Guard: Supervisors can view their direct reports
	if currentUser.IsSupervisor() {
		_, isReport, err := s.isDirectReport(ctx, currentUser.ID, targetUserID)
		if err != nil {
			return err
		}
		if isReport {
			return nil
		}
	}

	return apperrors.NewForbiddenError("You do not have permission to view this user")
}

// CanUpdateUser checks if the current user can update another user
func (s *AuthorizationService) CanUpdateUser(ctx context.Context, currentUser *models.User, targetUserID int64) error {
	// Guard: Admin can update anyone
	if currentUser.IsAdmin() {
		return nil
	}

	// Guard: Users can update themselves (limited fields handled by handler)
	if currentUser.ID == targetUserID {
		return nil
	}

	// Guard: Supervisors can update their direct reports
	if currentUser.IsSupervisor() {
		_, isReport, err := s.isDirectReport(ctx, currentUser.ID, targetUserID)
		if err != nil {
			return err
		}
		if isReport {
			return nil
		}
	}

	return apperrors.NewForbiddenError("You do not have permission to update this user")
}

// CanDeleteUser checks if the current user can delete another user
func (s *AuthorizationService) CanDeleteUser(ctx context.Context, currentUser *models.User, targetUserID int64) error {
	// Guard: Nobody can delete themselves
	if currentUser.ID == targetUserID {
		return apperrors.NewForbiddenError("Cannot delete yourself")
	}

	// Guard: Admin can delete anyone (except themselves, checked above)
	if currentUser.IsAdmin() {
		return nil
	}

	// Guard: Supervisors can delete their direct reports
	if currentUser.IsSupervisor() {
		_, isReport, err := s.isDirectReport(ctx, currentUser.ID, targetUserID)
		if err != nil {
			return err
		}
		if isReport {
			return nil
		}
	}

	return apperrors.NewForbiddenError("You do not have permission to delete this user")
}

// CanManageSquads checks if the current user can create/delete squads
func (s *AuthorizationService) CanManageSquads(currentUser *models.User) error {
	if currentUser.IsAdmin() || currentUser.IsSupervisor() {
		return nil
	}
	return apperrors.NewForbiddenError("Only admins and supervisors can manage squads")
}

// CanManageDepartments checks if the current user can create/delete departments
func (s *AuthorizationService) CanManageDepartments(currentUser *models.User) error {
	if currentUser.IsAdmin() || currentUser.IsSupervisor() {
		return nil
	}
	return apperrors.NewForbiddenError("Only admins and supervisors can manage departments")
}

// CanManageInvitations checks if the current user can manage invitations
func (s *AuthorizationService) CanManageInvitations(currentUser *models.User) error {
	if currentUser.IsAdmin() {
		return nil
	}
	return apperrors.NewForbiddenError("Only admins can manage invitations")
}

// CanConfigureJira checks if the current user can configure Jira integration
func (s *AuthorizationService) CanConfigureJira(currentUser *models.User) error {
	if currentUser.IsAdmin() {
		return nil
	}
	return apperrors.NewForbiddenError("Only admins can configure Jira integration")
}

// CanViewTimeOffRequest checks if the current user can view a time-off request
func (s *AuthorizationService) CanViewTimeOffRequest(currentUser *models.User, request *models.TimeOffRequest) error {
	// Admin can view all
	if currentUser.IsAdmin() {
		return nil
	}

	// Owner can view their own
	if request.UserID == currentUser.ID {
		return nil
	}

	// Supervisor can view their direct reports' requests
	if currentUser.IsSupervisor() && request.User != nil && request.User.SupervisorID != nil {
		if *request.User.SupervisorID == currentUser.ID {
			return nil
		}
	}

	return apperrors.NewForbiddenError("You do not have permission to view this time-off request")
}

// CanReviewTimeOffRequest checks if the current user can review a time-off request
func (s *AuthorizationService) CanReviewTimeOffRequest(ctx context.Context, currentUser *models.User, requestingUserID int64) error {
	// Only supervisors and admins can review
	if !currentUser.IsSupervisorOrAdmin() {
		return apperrors.NewForbiddenError("Only supervisors and admins can review time-off requests")
	}

	// Admin can review all
	if currentUser.IsAdmin() {
		return nil
	}

	// Supervisor can only review their direct reports
	requestingUser, err := s.userRepo.GetByID(ctx, requestingUserID)
	if err != nil {
		return apperrors.NewInternalError("failed to get user", err)
	}
	if requestingUser == nil {
		return apperrors.NewNotFoundError("User")
	}

	if requestingUser.SupervisorID == nil || *requestingUser.SupervisorID != currentUser.ID {
		return apperrors.NewForbiddenError("Can only review direct reports' requests")
	}

	return nil
}

// CanCreateTimeOffForOther checks if the current user can create time-off for another user
func (s *AuthorizationService) CanCreateTimeOffForOther(ctx context.Context, currentUser *models.User, targetUserID int64) error {
	// Only supervisors and admins can create for others
	if !currentUser.IsSupervisorOrAdmin() {
		return apperrors.NewForbiddenError("Only supervisors and admins can create time off for others")
	}

	// Admin can create for anyone
	if currentUser.IsAdmin() {
		return nil
	}

	// Supervisor can only create for their direct reports
	targetUser, err := s.userRepo.GetByID(ctx, targetUserID)
	if err != nil {
		return apperrors.NewInternalError("failed to get user", err)
	}
	if targetUser == nil {
		return apperrors.NewNotFoundError("User")
	}

	if targetUser.SupervisorID == nil || *targetUser.SupervisorID != currentUser.ID {
		return apperrors.NewForbiddenError("Can only create time off for direct reports")
	}

	return nil
}

// CanManageOrgChart checks if the current user can manage org chart drafts
func (s *AuthorizationService) CanManageOrgChart(currentUser *models.User) error {
	if currentUser.IsAdmin() || currentUser.IsSupervisor() {
		return nil
	}
	return apperrors.NewForbiddenError("Only admins and supervisors can manage org chart drafts")
}

// CanPublishOrgChart checks if the current user can publish org chart changes
func (s *AuthorizationService) CanPublishOrgChart(currentUser *models.User) error {
	if currentUser.IsAdmin() {
		return nil
	}
	return apperrors.NewForbiddenError("Only admins can publish org chart changes")
}

// Can performs a centralized permission check based on action and context
func (s *AuthorizationService) Can(ctx context.Context, action Action, pc PermissionContext) error {
	if pc.Actor == nil {
		return apperrors.NewUnauthorizedError("Authentication required")
	}

	switch pc.Resource {
	case ResourceUser:
		return s.canUser(ctx, action, pc)
	case ResourceTimeOff:
		return s.canTimeOff(ctx, action, pc)
	case ResourceSquad:
		return s.canSquad(action, pc)
	case ResourceDepartment:
		return s.canDepartment(action, pc)
	case ResourceInvitation:
		return s.canInvitation(action, pc)
	case ResourceJira:
		return s.canJira(action, pc)
	case ResourceOrgChart:
		return s.canOrgChart(action, pc)
	case ResourceMeeting:
		return s.canMeeting(action, pc)
	case ResourceCalendar:
		return s.canCalendar(action, pc)
	default:
		return apperrors.NewForbiddenError(fmt.Sprintf("Unknown resource: %s", pc.Resource))
	}
}

func (s *AuthorizationService) canUser(ctx context.Context, action Action, pc PermissionContext) error {
	switch action {
	case ActionView:
		return s.CanViewUser(ctx, pc.Actor, pc.TargetUserID)
	case ActionUpdate:
		return s.CanUpdateUser(ctx, pc.Actor, pc.TargetUserID)
	case ActionDelete:
		return s.CanDeleteUser(ctx, pc.Actor, pc.TargetUserID)
	case ActionCreate:
		// Only admins can create users (via invitations)
		if pc.Actor.IsAdmin() {
			return nil
		}
		return apperrors.NewForbiddenError("Only admins can create users")
	default:
		return apperrors.NewForbiddenError(fmt.Sprintf("Unknown action %s for user", action))
	}
}

func (s *AuthorizationService) canTimeOff(ctx context.Context, action Action, pc PermissionContext) error {
	switch action {
	case ActionView:
		if pc.TimeOffRequest != nil {
			return s.CanViewTimeOffRequest(pc.Actor, pc.TimeOffRequest)
		}
		// Viewing time-off list: users see their own, supervisors see team
		return nil
	case ActionCreate:
		// Creating for self is always allowed
		if pc.TargetUserID == 0 || pc.TargetUserID == pc.Actor.ID {
			return nil
		}
		// Creating for others requires supervisor check
		return s.CanCreateTimeOffForOther(ctx, pc.Actor, pc.TargetUserID)
	case ActionUpdate:
		// Users can update their own pending requests
		if pc.TimeOffRequest != nil && pc.TimeOffRequest.UserID == pc.Actor.ID {
			if pc.TimeOffRequest.Status != models.TimeOffStatusPending {
				return apperrors.NewForbiddenError("Cannot update non-pending time off requests")
			}
			return nil
		}
		// Supervisors/admins can update their reports' requests
		if pc.Actor.IsSupervisorOrAdmin() {
			return nil
		}
		return apperrors.NewForbiddenError("You do not have permission to update this time-off request")
	case ActionDelete:
		// Users can delete their own pending requests
		if pc.TimeOffRequest != nil && pc.TimeOffRequest.UserID == pc.Actor.ID {
			if pc.TimeOffRequest.Status != models.TimeOffStatusPending {
				return apperrors.NewForbiddenError("Cannot delete non-pending time off requests")
			}
			return nil
		}
		// Admins can delete any request
		if pc.Actor.IsAdmin() {
			return nil
		}
		return apperrors.NewForbiddenError("You do not have permission to delete this time-off request")
	case ActionReview:
		if pc.TargetUserID > 0 {
			return s.CanReviewTimeOffRequest(ctx, pc.Actor, pc.TargetUserID)
		}
		// General review permission check
		if !pc.Actor.IsSupervisorOrAdmin() {
			return apperrors.NewForbiddenError("Only supervisors and admins can review time-off requests")
		}
		return nil
	default:
		return apperrors.NewForbiddenError(fmt.Sprintf("Unknown action %s for time_off", action))
	}
}

func (s *AuthorizationService) canSquad(_ Action, pc PermissionContext) error {
	return s.CanManageSquads(pc.Actor)
}

func (s *AuthorizationService) canDepartment(_ Action, pc PermissionContext) error {
	return s.CanManageDepartments(pc.Actor)
}

func (s *AuthorizationService) canInvitation(_ Action, pc PermissionContext) error {
	return s.CanManageInvitations(pc.Actor)
}

func (s *AuthorizationService) canJira(action Action, pc PermissionContext) error {
	switch action {
	case ActionManage:
		return s.CanConfigureJira(pc.Actor)
	case ActionView:
		// Supervisors and admins can view Jira data
		if pc.Actor.IsSupervisorOrAdmin() {
			return nil
		}
		return apperrors.NewForbiddenError("Jira integration is only available for supervisors and admins")
	default:
		return s.CanConfigureJira(pc.Actor)
	}
}

func (s *AuthorizationService) canOrgChart(action Action, pc PermissionContext) error {
	switch action {
	case ActionPublish:
		return s.CanPublishOrgChart(pc.Actor)
	default:
		return s.CanManageOrgChart(pc.Actor)
	}
}

func (s *AuthorizationService) canMeeting(action Action, pc PermissionContext) error {
	switch action {
	case ActionView:
		// Users can view their own meetings or meetings they're invited to
		if pc.Meeting != nil {
			if pc.Meeting.CreatedByID == pc.Actor.ID {
				return nil
			}
			for _, attendee := range pc.Meeting.Attendees {
				if attendee.UserID == pc.Actor.ID {
					return nil
				}
			}
			// Supervisors can view their reports' meetings
			if pc.Actor.IsSupervisor() {
				for _, attendee := range pc.Meeting.Attendees {
					if attendee.User != nil && attendee.User.SupervisorID != nil && *attendee.User.SupervisorID == pc.Actor.ID {
						return nil
					}
				}
			}
			// Admins can view all
			if pc.Actor.IsAdmin() {
				return nil
			}
			return apperrors.NewForbiddenError("You do not have permission to view this meeting")
		}
		return nil
	case ActionCreate, ActionUpdate, ActionDelete:
		// Users can manage their own meetings
		if pc.Meeting != nil && pc.Meeting.CreatedByID == pc.Actor.ID {
			return nil
		}
		// Admins can manage all meetings
		if pc.Actor.IsAdmin() {
			return nil
		}
		if pc.Meeting == nil {
			// Creating new meeting - always allowed
			return nil
		}
		return apperrors.NewForbiddenError("You do not have permission to modify this meeting")
	default:
		return apperrors.NewForbiddenError(fmt.Sprintf("Unknown action %s for meeting", action))
	}
}

func (s *AuthorizationService) canCalendar(action Action, pc PermissionContext) error {
	switch action {
	case ActionView:
		// Users can view their own calendar
		if pc.TargetUserID == 0 || pc.TargetUserID == pc.Actor.ID {
			return nil
		}
		// Supervisors can view their reports' calendars
		if pc.Actor.IsSupervisor() && pc.TargetUser != nil {
			if pc.TargetUser.SupervisorID != nil && *pc.TargetUser.SupervisorID == pc.Actor.ID {
				return nil
			}
		}
		// Admins can view all
		if pc.Actor.IsAdmin() {
			return nil
		}
		return apperrors.NewForbiddenError("You do not have permission to view this calendar")
	default:
		return apperrors.NewForbiddenError(fmt.Sprintf("Unknown action %s for calendar", action))
	}
}
