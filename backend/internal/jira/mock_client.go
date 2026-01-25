package jira

import (
	"context"
	"database/sql"
	"fmt"
	"strings"
	"time"

	"github.com/smith-dallin/manager-dashboard/internal/models"
)

// MockClient provides mock Jira functionality for local development
type MockClient struct {
	db *sql.DB
}

// NewMockClient creates a new mock Jira client
func NewMockClient(db *sql.DB) *MockClient {
	return &MockClient{db: db}
}

// TestConnection always returns success for mock client
func (c *MockClient) TestConnection() error {
	return nil
}

// GetMyIssues returns mock issues from the database
func (c *MockClient) GetMyIssues(maxResults int) ([]models.JiraIssue, error) {
	return c.getIssuesFromDB("", "", maxResults)
}

// GetIssuesByProject returns mock issues for a specific project
func (c *MockClient) GetIssuesByProject(projectKey string, maxResults int) ([]models.JiraIssue, error) {
	return c.getIssuesFromDB(projectKey, "", maxResults)
}

// GetEpics returns mock epics
func (c *MockClient) GetEpics(maxResults int) ([]models.JiraIssue, error) {
	return c.getIssuesFromDBByType("Epic", maxResults)
}

// GetProjects returns mock projects
func (c *MockClient) GetProjects() ([]models.JiraProject, error) {
	query := `SELECT DISTINCT project_key, project_name FROM mock_jira_issues ORDER BY project_key`
	rows, err := c.db.QueryContext(context.Background(), query)
	if err != nil {
		return nil, fmt.Errorf("failed to query mock projects: %w", err)
	}
	defer rows.Close()

	var projects []models.JiraProject
	id := 1
	for rows.Next() {
		var p models.JiraProject
		if err := rows.Scan(&p.Key, &p.Name); err != nil {
			return nil, err
		}
		p.ID = fmt.Sprintf("%d", id)
		id++
		projects = append(projects, p)
	}
	return projects, nil
}

// GetIssuesByAccountID returns mock issues assigned to a specific account
func (c *MockClient) GetIssuesByAccountID(accountID string, maxResults int) ([]models.JiraIssue, error) {
	return c.getIssuesFromDB("", accountID, maxResults)
}

// GetAllUsers returns mock Jira users
func (c *MockClient) GetAllUsers(maxResults int) ([]models.JiraUser, error) {
	query := `SELECT DISTINCT assignee_account_id, assignee_name
		FROM mock_jira_issues
		WHERE assignee_account_id IS NOT NULL AND assignee_account_id != ''
		LIMIT ?`
	rows, err := c.db.QueryContext(context.Background(), query, maxResults)
	if err != nil {
		return nil, fmt.Errorf("failed to query mock users: %w", err)
	}
	defer rows.Close()

	var users []models.JiraUser
	for rows.Next() {
		var u models.JiraUser
		if err := rows.Scan(&u.AccountID, &u.DisplayName); err != nil {
			return nil, err
		}
		u.Email = fmt.Sprintf("%s@localhost.dev", strings.ToLower(strings.ReplaceAll(u.DisplayName, " ", ".")))
		users = append(users, u)
	}
	return users, nil
}

func (c *MockClient) getIssuesFromDB(projectKey, accountID string, maxResults int) ([]models.JiraIssue, error) {
	query := `SELECT issue_key, project_key, project_name, summary, description,
		status, priority, issue_type, assignee_account_id, assignee_name,
		reporter_account_id, reporter_name, labels, epic_key, epic_summary,
		start_date, due_date, created_at, updated_at
		FROM mock_jira_issues WHERE 1=1`
	args := []any{}

	if projectKey != "" {
		query += " AND project_key = ?"
		args = append(args, projectKey)
	}
	if accountID != "" {
		query += " AND assignee_account_id = ?"
		args = append(args, accountID)
	}

	query += " ORDER BY updated_at DESC LIMIT ?"
	args = append(args, maxResults)

	rows, err := c.db.QueryContext(context.Background(), query, args...)
	if err != nil {
		return nil, fmt.Errorf("failed to query mock issues: %w", err)
	}
	defer rows.Close()

	return c.scanIssues(rows)
}

func (c *MockClient) getIssuesFromDBByType(issueType string, maxResults int) ([]models.JiraIssue, error) {
	query := `SELECT issue_key, project_key, project_name, summary, description,
		status, priority, issue_type, assignee_account_id, assignee_name,
		reporter_account_id, reporter_name, labels, epic_key, epic_summary,
		start_date, due_date, created_at, updated_at
		FROM mock_jira_issues WHERE issue_type = ?
		ORDER BY updated_at DESC LIMIT ?`

	rows, err := c.db.QueryContext(context.Background(), query, issueType, maxResults)
	if err != nil {
		return nil, fmt.Errorf("failed to query mock issues: %w", err)
	}
	defer rows.Close()

	return c.scanIssues(rows)
}

func (c *MockClient) scanIssues(rows *sql.Rows) ([]models.JiraIssue, error) {
	var issues []models.JiraIssue
	for rows.Next() {
		var issue models.JiraIssue
		var description, priority, labels, epicKey, epicSummary sql.NullString
		var assigneeAccountID, assigneeName, reporterAccountID, reporterName sql.NullString
		var startDate, dueDate sql.NullString
		var createdAt, updatedAt string

		err := rows.Scan(
			&issue.Key, &issue.Project.Key, &issue.Project.Name, &issue.Summary, &description,
			&issue.Status, &priority, &issue.IssueType, &assigneeAccountID, &assigneeName,
			&reporterAccountID, &reporterName, &labels, &epicKey, &epicSummary,
			&startDate, &dueDate, &createdAt, &updatedAt,
		)
		if err != nil {
			return nil, err
		}

		issue.ID = issue.Key
		issue.Project.ID = issue.Project.Key
		if description.Valid {
			issue.Description = description.String
		}
		if priority.Valid {
			issue.Priority = priority.String
		}
		if labels.Valid && labels.String != "" {
			issue.Labels = strings.Split(strings.Trim(labels.String, "{}"), ",")
		}

		if assigneeAccountID.Valid && assigneeAccountID.String != "" {
			issue.Assignee = &models.JiraUser{
				AccountID:   assigneeAccountID.String,
				DisplayName: assigneeName.String,
			}
		}
		if reporterAccountID.Valid && reporterAccountID.String != "" {
			issue.Reporter = &models.JiraUser{
				AccountID:   reporterAccountID.String,
				DisplayName: reporterName.String,
			}
		}

		if epicKey.Valid && epicKey.String != "" {
			issue.Epic = &models.JiraEpicLink{
				Key:     epicKey.String,
				Summary: epicSummary.String,
			}
		}

		if startDate.Valid {
			if t, err := time.Parse("2006-01-02", startDate.String); err == nil {
				issue.StartDate = &t
			}
		}
		if dueDate.Valid {
			if t, err := time.Parse("2006-01-02", dueDate.String); err == nil {
				issue.DueDate = &t
			}
		}

		issue.Created, _ = time.Parse(time.RFC3339, createdAt)
		issue.Updated, _ = time.Parse(time.RFC3339, updatedAt)
		issue.URL = fmt.Sprintf("#mock-issue/%s", issue.Key)

		issues = append(issues, issue)
	}
	return issues, nil
}
