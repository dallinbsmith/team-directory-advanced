package jira

import (
	"github.com/smith-dallin/manager-dashboard/internal/models"
)

// JiraClient is the interface for Jira API clients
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
type ClientFactory struct{}

// NewClientFactory creates a new client factory
func NewClientFactory() *ClientFactory {
	return &ClientFactory{}
}

// CreateFromUser creates a Jira client from user credentials
func (f *ClientFactory) CreateFromUser(user *models.User) (JiraClient, error) {
	return NewClientFromUser(user)
}

// CreateFromOrgSettings creates a Jira client from organization settings
func (f *ClientFactory) CreateFromOrgSettings(settings *models.OrgJiraSettings) JiraClient {
	return NewOAuthClient(settings.OAuthAccessToken, settings.CloudID, settings.SiteURL)
}
