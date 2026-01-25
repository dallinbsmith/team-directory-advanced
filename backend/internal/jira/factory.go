package jira

import (
	"database/sql"

	"github.com/smith-dallin/manager-dashboard/internal/models"
)

// JiraClient is the interface that both real and mock clients implement
type JiraClient interface {
	TestConnection() error
	GetMyIssues(maxResults int) ([]models.JiraIssue, error)
	GetIssuesByProject(projectKey string, maxResults int) ([]models.JiraIssue, error)
	GetEpics(maxResults int) ([]models.JiraIssue, error)
	GetProjects() ([]models.JiraProject, error)
	GetIssuesByAccountID(accountID string, maxResults int) ([]models.JiraIssue, error)
	GetAllUsers(maxResults int) ([]models.JiraUser, error)
}

// ClientFactory creates Jira clients based on configuration
type ClientFactory struct {
	localDev bool
	db       *sql.DB
}

// NewClientFactory creates a new client factory
func NewClientFactory(localDev bool, db *sql.DB) *ClientFactory {
	return &ClientFactory{
		localDev: localDev,
		db:       db,
	}
}

// CreateFromUser creates a Jira client from user credentials
func (f *ClientFactory) CreateFromUser(user *models.User) (JiraClient, error) {
	if f.localDev && f.db != nil {
		return NewMockClient(f.db), nil
	}
	return NewClientFromUser(user)
}

// CreateFromOrgSettings creates a Jira client from organization settings
func (f *ClientFactory) CreateFromOrgSettings(settings *models.OrgJiraSettings) JiraClient {
	if f.localDev && f.db != nil {
		return NewMockClient(f.db)
	}
	return NewOAuthClient(settings.OAuthAccessToken, settings.CloudID, settings.SiteURL)
}

// CreateMock creates a mock client (for testing or local dev)
func (f *ClientFactory) CreateMock() JiraClient {
	return NewMockClient(f.db)
}
