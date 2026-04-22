-- =====================================================
-- Database Indexes for Abkdarrk-IDE
-- Optimized for common query patterns
-- =====================================================

-- =====================================================
-- USERS & AUTHENTICATION INDEXES
-- =====================================================

-- User lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at DESC);

-- Session lookups
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

-- =====================================================
-- WORKSPACES & PROJECTS INDEXES
-- =====================================================

-- Workspace queries
CREATE INDEX IF NOT EXISTS idx_workspaces_owner_id ON workspaces(owner_id);
CREATE INDEX IF NOT EXISTS idx_workspaces_visibility ON workspaces(visibility);
CREATE INDEX IF NOT EXISTS idx_workspaces_name ON workspaces(name);

-- Workspace members
CREATE INDEX IF NOT EXISTS idx_workspace_members_workspace_id ON workspace_members(workspace_id);
CREATE INDEX IF NOT EXISTS idx_workspace_members_user_id ON workspace_members(user_id);
CREATE INDEX IF NOT EXISTS idx_workspace_members_role ON workspace_members(role);

-- Project queries
CREATE INDEX IF NOT EXISTS idx_projects_workspace_id ON projects(workspace_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_created_by ON projects(created_by);
CREATE INDEX IF NOT EXISTS idx_projects_name ON projects(name);
CREATE INDEX IF NOT EXISTS idx_projects_framework ON projects(framework);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at DESC);

-- Project members
CREATE INDEX IF NOT EXISTS idx_project_members_project_id ON project_members(project_id);
CREATE INDEX IF NOT EXISTS idx_project_members_user_id ON project_members(user_id);

-- =====================================================
-- FILE SYSTEM INDEXES
-- =====================================================

-- File tree navigation
CREATE INDEX IF NOT EXISTS idx_files_project_id ON files(project_id);
CREATE INDEX IF NOT EXISTS idx_files_parent_id ON files(parent_id);
CREATE INDEX IF NOT EXISTS idx_files_type ON files(type);
CREATE INDEX IF NOT EXISTS idx_files_path ON files(path);
CREATE INDEX IF NOT EXISTS idx_files_name ON files(name);
CREATE INDEX IF NOT EXISTS idx_files_language ON files(language);
CREATE INDEX IF NOT EXISTS idx_files_created_by ON files(created_by);
CREATE INDEX IF NOT EXISTS idx_files_updated_at ON files(updated_at DESC);

-- Compound index for file tree queries
CREATE INDEX IF NOT EXISTS idx_files_project_parent ON files(project_id, parent_id);

-- File versions
CREATE INDEX IF NOT EXISTS idx_file_versions_file_id ON file_versions(file_id);
CREATE INDEX IF NOT EXISTS idx_file_versions_version ON file_versions(file_id, version DESC);
CREATE INDEX IF NOT EXISTS idx_file_versions_created_at ON file_versions(created_at DESC);

-- =====================================================
-- TASKS & PROJECT MANAGEMENT INDEXES
-- =====================================================

-- Labels
CREATE INDEX IF NOT EXISTS idx_labels_project_id ON labels(project_id);
CREATE INDEX IF NOT EXISTS idx_labels_name ON labels(name);

-- Tasks - Main queries
CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee_id ON tasks(assignee_id);
CREATE INDEX IF NOT EXISTS idx_tasks_reporter_id ON tasks(reporter_id);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_parent_task_id ON tasks(parent_task_id);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tasks_order ON tasks(project_id, order_index);

-- Compound index for kanban board queries
CREATE INDEX IF NOT EXISTS idx_tasks_project_status ON tasks(project_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee_status ON tasks(assignee_id, status);

-- Task comments
CREATE INDEX IF NOT EXISTS idx_task_comments_task_id ON task_comments(task_id);
CREATE INDEX IF NOT EXISTS idx_task_comments_user_id ON task_comments(user_id);
CREATE INDEX IF NOT EXISTS idx_task_comments_created_at ON task_comments(created_at DESC);

-- Task attachments
CREATE INDEX IF NOT EXISTS idx_task_attachments_task_id ON task_attachments(task_id);

-- =====================================================
-- CMS INDEXES
-- =====================================================

-- Collections
CREATE INDEX IF NOT EXISTS idx_content_collections_project_id ON content_collections(project_id);
CREATE INDEX IF NOT EXISTS idx_content_collections_slug ON content_collections(slug);

-- Content items - Main queries
CREATE INDEX IF NOT EXISTS idx_content_items_collection_id ON content_items(collection_id);
CREATE INDEX IF NOT EXISTS idx_content_items_status ON content_items(status);
CREATE INDEX IF NOT EXISTS idx_content_items_type ON content_items(type);
CREATE INDEX IF NOT EXISTS idx_content_items_slug ON content_items(slug);
CREATE INDEX IF NOT EXISTS idx_content_items_author_id ON content_items(author_id);
CREATE INDEX IF NOT EXISTS idx_content_items_published_at ON content_items(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_items_created_at ON content_items(created_at DESC);

-- Compound index for content listing
CREATE INDEX IF NOT EXISTS idx_content_items_collection_status ON content_items(collection_id, status);

-- Content tags
CREATE INDEX IF NOT EXISTS idx_content_tags_project_id ON content_tags(project_id);
CREATE INDEX IF NOT EXISTS idx_content_tags_slug ON content_tags(slug);

-- Content revisions
CREATE INDEX IF NOT EXISTS idx_content_revisions_item_id ON content_revisions(item_id);
CREATE INDEX IF NOT EXISTS idx_content_revisions_number ON content_revisions(item_id, revision_number DESC);

-- =====================================================
-- GIT & VERSION CONTROL INDEXES
-- =====================================================

-- Repositories
CREATE INDEX IF NOT EXISTS idx_repositories_project_id ON repositories(project_id);

-- Branches
CREATE INDEX IF NOT EXISTS idx_branches_repository_id ON branches(repository_id);
CREATE INDEX IF NOT EXISTS idx_branches_name ON branches(name);
CREATE INDEX IF NOT EXISTS idx_branches_is_default ON branches(repository_id, is_default);

-- Commits
CREATE INDEX IF NOT EXISTS idx_commits_repository_id ON commits(repository_id);
CREATE INDEX IF NOT EXISTS idx_commits_branch_id ON commits(branch_id);
CREATE INDEX IF NOT EXISTS idx_commits_sha ON commits(sha);
CREATE INDEX IF NOT EXISTS idx_commits_author_id ON commits(author_id);
CREATE INDEX IF NOT EXISTS idx_commits_committed_at ON commits(committed_at DESC);

-- Compound index for commit history
CREATE INDEX IF NOT EXISTS idx_commits_branch_date ON commits(branch_id, committed_at DESC);

-- Staged changes
CREATE INDEX IF NOT EXISTS idx_staged_changes_repository_id ON staged_changes(repository_id);
CREATE INDEX IF NOT EXISTS idx_staged_changes_file_id ON staged_changes(file_id);
CREATE INDEX IF NOT EXISTS idx_staged_changes_is_staged ON staged_changes(repository_id, is_staged);

-- =====================================================
-- AI ASSISTANT INDEXES
-- =====================================================

-- Conversations
CREATE INDEX IF NOT EXISTS idx_ai_conversations_user_id ON ai_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_project_id ON ai_conversations(project_id);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_created_at ON ai_conversations(created_at DESC);

-- Messages
CREATE INDEX IF NOT EXISTS idx_ai_messages_conversation_id ON ai_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_ai_messages_role ON ai_messages(role);
CREATE INDEX IF NOT EXISTS idx_ai_messages_created_at ON ai_messages(created_at DESC);

-- Suggestions
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_user_id ON ai_suggestions(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_file_id ON ai_suggestions(file_id);
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_type ON ai_suggestions(suggestion_type);
CREATE INDEX IF NOT EXISTS idx_ai_suggestions_created_at ON ai_suggestions(created_at DESC);

-- =====================================================
-- ACTIVITY & AUDIT LOG INDEXES
-- =====================================================

-- Activity log
CREATE INDEX IF NOT EXISTS idx_activity_log_user_id ON activity_log(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_project_id ON activity_log(project_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_action ON activity_log(action);
CREATE INDEX IF NOT EXISTS idx_activity_log_entity ON activity_log(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_created_at ON activity_log(created_at DESC);

-- Compound index for user activity feed
CREATE INDEX IF NOT EXISTS idx_activity_log_user_date ON activity_log(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_log_project_date ON activity_log(project_id, created_at DESC);

-- Notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

-- =====================================================
-- SETTINGS INDEXES
-- =====================================================

-- User settings (already unique on user_id)

-- API keys
CREATE INDEX IF NOT EXISTS idx_api_keys_user_id ON api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_key_hash ON api_keys(key_hash);
CREATE INDEX IF NOT EXISTS idx_api_keys_expires_at ON api_keys(expires_at);

-- =====================================================
-- FULL TEXT SEARCH INDEXES (GIN)
-- =====================================================

-- Full text search on files
CREATE INDEX IF NOT EXISTS idx_files_content_search ON files USING GIN (to_tsvector('english', COALESCE(content, '')));
CREATE INDEX IF NOT EXISTS idx_files_name_search ON files USING GIN (to_tsvector('english', name));

-- Full text search on tasks
CREATE INDEX IF NOT EXISTS idx_tasks_title_search ON tasks USING GIN (to_tsvector('english', title));
CREATE INDEX IF NOT EXISTS idx_tasks_description_search ON tasks USING GIN (to_tsvector('english', COALESCE(description, '')));

-- Full text search on content
CREATE INDEX IF NOT EXISTS idx_content_items_title_search ON content_items USING GIN (to_tsvector('english', title));
CREATE INDEX IF NOT EXISTS idx_content_items_content_search ON content_items USING GIN (to_tsvector('english', COALESCE(content, '')));

-- Full text search on commits
CREATE INDEX IF NOT EXISTS idx_commits_message_search ON commits USING GIN (to_tsvector('english', message));

-- Full text search on AI messages
CREATE INDEX IF NOT EXISTS idx_ai_messages_content_search ON ai_messages USING GIN (to_tsvector('english', content));

-- =====================================================
-- JSONB INDEXES (GIN)
-- =====================================================

-- User preferences
CREATE INDEX IF NOT EXISTS idx_users_preferences ON users USING GIN (preferences);

-- Project settings
CREATE INDEX IF NOT EXISTS idx_projects_settings ON projects USING GIN (settings);

-- Content metadata
CREATE INDEX IF NOT EXISTS idx_content_items_metadata ON content_items USING GIN (metadata);

-- Activity log details
CREATE INDEX IF NOT EXISTS idx_activity_log_details ON activity_log USING GIN (details);
