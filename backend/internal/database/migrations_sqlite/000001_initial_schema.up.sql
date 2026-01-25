-- SQLite version of the complete database schema
-- Converted from PostgreSQL for local development

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    auth0_id TEXT UNIQUE,
    email TEXT NOT NULL UNIQUE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'employee',
    title TEXT NOT NULL DEFAULT '',
    department TEXT NOT NULL DEFAULT '',
    avatar_url TEXT,
    supervisor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    date_started TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    -- Jira integration fields
    jira_domain TEXT,
    jira_email TEXT,
    jira_api_token TEXT,
    jira_account_id TEXT,
    -- Jira OAuth fields
    jira_oauth_access_token TEXT,
    jira_oauth_refresh_token TEXT,
    jira_oauth_token_expires_at TEXT,
    jira_cloud_id TEXT,
    jira_site_url TEXT,
    -- Timestamps
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_users_auth0_id ON users(auth0_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_supervisor_id ON users(supervisor_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);

-- Squads table
CREATE TABLE IF NOT EXISTS squads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- User-squads junction table
CREATE TABLE IF NOT EXISTS user_squads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    squad_id INTEGER NOT NULL REFERENCES squads(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, squad_id)
);

CREATE INDEX IF NOT EXISTS idx_user_squads_user_id ON user_squads(user_id);
CREATE INDEX IF NOT EXISTS idx_user_squads_squad_id ON user_squads(squad_id);

-- Invitations table
CREATE TABLE IF NOT EXISTS invitations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,
    role TEXT NOT NULL,
    token TEXT NOT NULL UNIQUE,
    invited_by_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending',
    department TEXT,
    squad_ids TEXT,
    expires_at TEXT NOT NULL,
    accepted_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_invitations_email ON invitations(email);
CREATE INDEX IF NOT EXISTS idx_invitations_token ON invitations(token);
CREATE INDEX IF NOT EXISTS idx_invitations_status ON invitations(status);

-- Departments table
CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_departments_name ON departments(name);

-- Org chart drafts table
CREATE TABLE IF NOT EXISTS org_chart_drafts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    created_by_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'draft',
    published_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_org_chart_drafts_created_by_id ON org_chart_drafts(created_by_id);
CREATE INDEX IF NOT EXISTS idx_org_chart_drafts_status ON org_chart_drafts(status);

-- Org chart draft changes table
CREATE TABLE IF NOT EXISTS org_chart_draft_changes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    draft_id INTEGER NOT NULL REFERENCES org_chart_drafts(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    original_supervisor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    original_department TEXT,
    original_role TEXT,
    original_squad TEXT,
    original_squad_ids TEXT,
    new_supervisor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    new_department TEXT,
    new_role TEXT,
    new_squad TEXT,
    new_squad_ids TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(draft_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_org_chart_draft_changes_draft_id ON org_chart_draft_changes(draft_id);
CREATE INDEX IF NOT EXISTS idx_org_chart_draft_changes_user_id ON org_chart_draft_changes(user_id);

-- Organization Jira settings table
CREATE TABLE IF NOT EXISTS org_jira_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    oauth_access_token TEXT NOT NULL,
    oauth_refresh_token TEXT NOT NULL,
    oauth_token_expires_at TEXT NOT NULL,
    cloud_id TEXT NOT NULL,
    site_url TEXT NOT NULL,
    site_name TEXT,
    configured_by_id INTEGER NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    due_date TEXT NOT NULL,
    start_time TEXT,
    end_time TEXT,
    all_day INTEGER NOT NULL DEFAULT 1,
    created_by_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assignment_type TEXT NOT NULL DEFAULT 'user',
    assigned_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    assigned_supervisor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    assigned_department TEXT,
    assigned_squad_id INTEGER REFERENCES squads(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_tasks_created_by_id ON tasks(created_by_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned_user_id ON tasks(assigned_user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);

-- Meetings table
CREATE TABLE IF NOT EXISTS meetings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    created_by_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recurrence_type TEXT,
    recurrence_interval INTEGER DEFAULT 1,
    recurrence_end_date TEXT,
    recurrence_days_of_week TEXT,
    recurrence_day_of_month INTEGER,
    parent_meeting_id INTEGER REFERENCES meetings(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_meetings_created_by_id ON meetings(created_by_id);
CREATE INDEX IF NOT EXISTS idx_meetings_start_time ON meetings(start_time);
CREATE INDEX IF NOT EXISTS idx_meetings_end_time ON meetings(end_time);

-- Meeting attendees table
CREATE TABLE IF NOT EXISTS meeting_attendees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    meeting_id INTEGER NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    response_status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(meeting_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_meeting_attendees_meeting_id ON meeting_attendees(meeting_id);
CREATE INDEX IF NOT EXISTS idx_meeting_attendees_user_id ON meeting_attendees(user_id);

-- Time off requests table
CREATE TABLE IF NOT EXISTS time_off_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    request_type TEXT NOT NULL,
    reason TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    reviewer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    reviewer_notes TEXT,
    reviewed_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_time_off_user_id ON time_off_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_time_off_status ON time_off_requests(status);
CREATE INDEX IF NOT EXISTS idx_time_off_dates ON time_off_requests(start_date, end_date);

-- OAuth states table
CREATE TABLE IF NOT EXISTS oauth_states (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    state TEXT NOT NULL UNIQUE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_oauth_states_state ON oauth_states(state);
CREATE INDEX IF NOT EXISTS idx_oauth_states_expires_at ON oauth_states(expires_at);

-- Mock Jira issues table for local development
CREATE TABLE IF NOT EXISTS mock_jira_issues (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    issue_key TEXT NOT NULL UNIQUE,
    project_key TEXT NOT NULL,
    project_name TEXT NOT NULL,
    summary TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'To Do',
    priority TEXT DEFAULT 'Medium',
    issue_type TEXT NOT NULL DEFAULT 'Task',
    assignee_account_id TEXT,
    assignee_name TEXT,
    reporter_account_id TEXT,
    reporter_name TEXT,
    labels TEXT,
    epic_key TEXT,
    epic_summary TEXT,
    start_date TEXT,
    due_date TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_mock_jira_issues_project_key ON mock_jira_issues(project_key);
CREATE INDEX IF NOT EXISTS idx_mock_jira_issues_assignee ON mock_jira_issues(assignee_account_id);
CREATE INDEX IF NOT EXISTS idx_mock_jira_issues_status ON mock_jira_issues(status);
