import { neon } from '@neondatabase/serverless'

const sql = neon(process.env.DATABASE_URL!)

/**
 * أمثلة على استخدام قاعدة البيانات
 * Database Usage Examples - Abkdarrk IDE
 */

// ====== جداول المستخدمين ======

/**
 * إنشاء مستخدم جديد
 */
export async function createUser(email: string, username: string, passwordHash: string, fullName: string) {
  const result = await sql`
    INSERT INTO users (email, username, password_hash, full_name, email_verified)
    VALUES (${email}, ${username}, ${passwordHash}, ${fullName}, false)
    RETURNING id, email, username, full_name, created_at
  `
  return result[0]
}

/**
 * الحصول على المستخدم بالبريد الإلكتروني
 */
export async function getUserByEmail(email: string) {
  const result = await sql`
    SELECT * FROM users WHERE email = ${email}
  `
  return result[0]
}

/**
 * تحديث آخر وقت تسجيل دخول
 */
export async function updateLastLogin(userId: string) {
  await sql`
    UPDATE users 
    SET last_login_at = NOW(), updated_at = NOW()
    WHERE id = ${userId}
  `
}

// ====== جداول مساحات العمل ======

/**
 * إنشاء مساحة عمل جديدة
 */
export async function createWorkspace(name: string, description: string, ownerId: string) {
  const result = await sql`
    INSERT INTO workspaces (name, description, owner_id, visibility)
    VALUES (${name}, ${description}, ${ownerId}, 'private')
    RETURNING *
  `
  return result[0]
}

/**
 * الحصول على مساحات عمل المستخدم
 */
export async function getUserWorkspaces(userId: string) {
  const result = await sql`
    SELECT w.* FROM workspaces w
    INNER JOIN workspace_members wm ON w.id = wm.workspace_id
    WHERE wm.user_id = ${userId}
    ORDER BY w.created_at DESC
  `
  return result
}

/**
 * إضافة عضو لمساحة عمل
 */
export async function addWorkspaceMember(workspaceId: string, userId: string, role: 'owner' | 'admin' | 'member' | 'viewer') {
  const result = await sql`
    INSERT INTO workspace_members (workspace_id, user_id, role)
    VALUES (${workspaceId}, ${userId}, ${role})
    ON CONFLICT (workspace_id, user_id) DO UPDATE SET role = ${role}
    RETURNING *
  `
  return result[0]
}

// ====== جداول المشاريع ======

/**
 * إنشاء مشروع جديد
 */
export async function createProject(
  workspaceId: string,
  name: string,
  description: string,
  framework: string,
  language: string,
  createdBy: string
) {
  const result = await sql`
    INSERT INTO projects (workspace_id, name, description, framework, language, created_by, status)
    VALUES (${workspaceId}, ${name}, ${description}, ${framework}, ${language}, ${createdBy}, 'active')
    RETURNING *
  `
  return result[0]
}

/**
 * الحصول على مشاريع مساحة العمل
 */
export async function getWorkspaceProjects(workspaceId: string) {
  const result = await sql`
    SELECT p.*, 
      (SELECT COUNT(*) FROM project_members WHERE project_id = p.id) as member_count,
      (SELECT COUNT(*) FROM tasks WHERE project_id = p.id) as task_count
    FROM projects p
    WHERE p.workspace_id = ${workspaceId}
    ORDER BY p.created_at DESC
  `
  return result
}

/**
 * إضافة عضو للمشروع
 */
export async function addProjectMember(projectId: string, userId: string, role: 'lead' | 'developer' | 'reviewer' | 'viewer') {
  const result = await sql`
    INSERT INTO project_members (project_id, user_id, role)
    VALUES (${projectId}, ${userId}, ${role})
    ON CONFLICT (project_id, user_id) DO UPDATE SET role = ${role}
    RETURNING *
  `
  return result[0]
}

// ====== جداول الملفات ======

/**
 * إنشاء ملف أو مجلد
 */
export async function createFile(
  projectId: string,
  name: string,
  type: 'file' | 'folder',
  path: string,
  content: string | null,
  language: string | null,
  createdBy: string,
  parentId: string | null = null
) {
  const result = await sql`
    INSERT INTO files (project_id, parent_id, name, type, content, language, path, created_by)
    VALUES (${projectId}, ${parentId}, ${name}, ${type}, ${content}, ${language}, ${path}, ${createdBy})
    RETURNING *
  `
  return result[0]
}

/**
 * الحصول على ملفات المشروع
 */
export async function getProjectFiles(projectId: string) {
  const result = await sql`
    SELECT * FROM files 
    WHERE project_id = ${projectId}
    ORDER BY type DESC, name ASC
  `
  return result
}

/**
 * الحصول على محتوى الملف
 */
export async function getFileContent(fileId: string) {
  const result = await sql`
    SELECT id, name, content, language, version, updated_at
    FROM files WHERE id = ${fileId}
  `
  return result[0]
}

/**
 * تحديث محتوى الملف
 */
export async function updateFileContent(fileId: string, content: string, updatedBy: string, summary: string) {
  // الحصول على رقم الإصدار الحالي
  const file = await sql`SELECT version FROM files WHERE id = ${fileId}`
  const currentVersion = file[0]?.version || 1
  const newVersion = currentVersion + 1

  // تحديث الملف
  await sql`
    UPDATE files 
    SET content = ${content}, version = ${newVersion}, updated_at = NOW()
    WHERE id = ${fileId}
  `

  // حفظ إصدار قديم
  await sql`
    INSERT INTO file_versions (file_id, version, content, change_summary, created_by)
    VALUES (${fileId}, ${currentVersion}, ${content}, ${summary}, ${updatedBy})
  `
}

/**
 * قفل الملف للتحرير
 */
export async function lockFile(fileId: string, userId: string) {
  await sql`
    UPDATE files
    SET is_locked = true, locked_by = ${userId}
    WHERE id = ${fileId}
  `
}

/**
 * فتح قفل الملف
 */
export async function unlockFile(fileId: string) {
  await sql`
    UPDATE files
    SET is_locked = false, locked_by = NULL
    WHERE id = ${fileId}
  `
}

// ====== جداول المهام ======

/**
 * إنشاء مهمة جديدة
 */
export async function createTask(
  projectId: string,
  title: string,
  description: string,
  priority: 'low' | 'medium' | 'high' | 'urgent',
  assigneeId?: string,
  reporterId?: string,
  dueDate?: Date
) {
  const result = await sql`
    INSERT INTO tasks (project_id, title, description, priority, assignee_id, reporter_id, due_date, status)
    VALUES (${projectId}, ${title}, ${description}, ${priority}, ${assigneeId || null}, ${reporterId || null}, ${dueDate || null}, 'todo')
    RETURNING *
  `
  return result[0]
}

/**
 * الحصول على مهام المشروع
 */
export async function getProjectTasks(projectId: string, status?: string) {
  let query = sql`
    SELECT t.*, 
      u.full_name as assignee_name,
      json_agg(DISTINCT l.name) as labels
    FROM tasks t
    LEFT JOIN users u ON t.assignee_id = u.id
    LEFT JOIN task_labels tl ON t.id = tl.task_id
    LEFT JOIN labels l ON tl.label_id = l.id
    WHERE t.project_id = ${projectId}
  `
  
  if (status) {
    query = sql`${query} AND t.status = ${status}`
  }
  
  return sql`${query} GROUP BY t.id, u.full_name ORDER BY t.due_date ASC, t.priority DESC`
}

/**
 * تحديث حالة المهمة
 */
export async function updateTaskStatus(taskId: string, status: 'todo' | 'in-progress' | 'review' | 'done' | 'blocked') {
  const result = await sql`
    UPDATE tasks
    SET status = ${status}, 
        updated_at = NOW(),
        completed_at = CASE WHEN ${status} = 'done' THEN NOW() ELSE NULL END
    WHERE id = ${taskId}
    RETURNING *
  `
  return result[0]
}

/**
 * إضافة تعليق على مهمة
 */
export async function addTaskComment(taskId: string, userId: string, content: string) {
  const result = await sql`
    INSERT INTO task_comments (task_id, user_id, content)
    VALUES (${taskId}, ${userId}, ${content})
    RETURNING *
  `
  return result[0]
}

/**
 * الحصول على تعليقات المهمة
 */
export async function getTaskComments(taskId: string) {
  const result = await sql`
    SELECT tc.*, u.full_name, u.avatar_url
    FROM task_comments tc
    INNER JOIN users u ON tc.user_id = u.id
    WHERE tc.task_id = ${taskId}
    ORDER BY tc.created_at DESC
  `
  return result
}

/**
 * إضافة تسمية لمهمة
 */
export async function addTaskLabel(taskId: string, labelId: string) {
  await sql`
    INSERT INTO task_labels (task_id, label_id)
    VALUES (${taskId}, ${labelId})
    ON CONFLICT DO NOTHING
  `
}

// ====== جداول إدارة المحتوى ======

/**
 * إنشاء مجموعة محتوى
 */
export async function createContentCollection(
  projectId: string,
  name: string,
  slug: string,
  schema: Record<string, any>
) {
  const result = await sql`
    INSERT INTO content_collections (project_id, name, slug, schema)
    VALUES (${projectId}, ${name}, ${slug}, ${JSON.stringify(schema)})
    RETURNING *
  `
  return result[0]
}

/**
 * إنشاء عنصر محتوى
 */
export async function createContentItem(
  collectionId: string,
  title: string,
  slug: string,
  content: string,
  status: 'draft' | 'published' | 'archived' | 'scheduled',
  authorId: string,
  metadata?: Record<string, any>
) {
  const result = await sql`
    INSERT INTO content_items (collection_id, title, slug, content, status, author_id, metadata)
    VALUES (${collectionId}, ${title}, ${slug}, ${content}, ${status}, ${authorId}, ${JSON.stringify(metadata || {})})
    RETURNING *
  `
  return result[0]
}

/**
 * الحصول على عناصر المحتوى المنشورة
 */
export async function getPublishedContentItems(collectionId: string) {
  const result = await sql`
    SELECT ci.*, 
      u.full_name as author_name,
      json_agg(DISTINCT ct.name) as tags
    FROM content_items ci
    LEFT JOIN users u ON ci.author_id = u.id
    LEFT JOIN content_item_tags cit ON ci.id = cit.item_id
    LEFT JOIN content_tags ct ON cit.tag_id = ct.id
    WHERE ci.collection_id = ${collectionId} AND ci.status = 'published'
    GROUP BY ci.id, u.full_name
    ORDER BY ci.published_at DESC
  `
  return result
}

// ====== جداول Git ======

/**
 * إنشاء commit
 */
export async function createCommit(
  repositoryId: string,
  branchId: string | null,
  sha: string,
  message: string,
  authorId: string,
  filesChanged: Record<string, any>
) {
  const result = await sql`
    INSERT INTO commits (repository_id, branch_id, sha, message, author_id, files_changed)
    VALUES (${repositoryId}, ${branchId}, ${sha}, ${message}, ${authorId}, ${JSON.stringify(filesChanged)})
    RETURNING *
  `
  return result[0]
}

/**
 * الحصول على سجل commits الفرع
 */
export async function getBranchCommits(branchId: string, limit: number = 20) {
  const result = await sql`
    SELECT c.*, u.full_name, u.avatar_url
    FROM commits c
    LEFT JOIN users u ON c.author_id = u.id
    WHERE c.branch_id = ${branchId}
    ORDER BY c.committed_at DESC
    LIMIT ${limit}
  `
  return result
}

// ====== جداول الـ AI ======

/**
 * إنشاء محادثة AI جديدة
 */
export async function createAIConversation(
  userId: string,
  projectId: string | null,
  title: string,
  model: string = 'gpt-4'
) {
  const result = await sql`
    INSERT INTO ai_conversations (user_id, project_id, title, model)
    VALUES (${userId}, ${projectId}, ${title}, ${model})
    RETURNING *
  `
  return result[0]
}

/**
 * إضافة رسالة لمحادثة AI
 */
export async function addAIMessage(
  conversationId: string,
  role: 'user' | 'assistant' | 'system',
  content: string,
  tokensUsed?: number,
  codeBlocks?: any[]
) {
  const result = await sql`
    INSERT INTO ai_messages (conversation_id, role, content, tokens_used, code_blocks)
    VALUES (${conversationId}, ${role}, ${content}, ${tokensUsed || null}, ${JSON.stringify(codeBlocks || [])})
    RETURNING *
  `
  return result[0]
}

/**
 * الحصول على رسائل المحادثة
 */
export async function getConversationMessages(conversationId: string) {
  const result = await sql`
    SELECT * FROM ai_messages
    WHERE conversation_id = ${conversationId}
    ORDER BY created_at ASC
  `
  return result
}

/**
 * تسجيل اقتراح AI
 */
export async function logAISuggestion(
  userId: string,
  fileId: string | null,
  suggestionType: 'completion' | 'refactor' | 'fix' | 'explain' | 'generate',
  originalCode: string,
  suggestedCode: string,
  explanation: string
) {
  const result = await sql`
    INSERT INTO ai_suggestions (user_id, file_id, suggestion_type, original_code, suggested_code, explanation)
    VALUES (${userId}, ${fileId}, ${suggestionType}, ${originalCode}, ${suggestedCode}, ${explanation})
    RETURNING *
  `
  return result[0]
}

/**
 * تحديث قبول الاقتراح
 */
export async function updateSuggestionAcceptance(suggestionId: string, wasAccepted: boolean) {
  await sql`
    UPDATE ai_suggestions
    SET was_accepted = ${wasAccepted}
    WHERE id = ${suggestionId}
  `
}

// ====== جداول السجلات ======

/**
 * تسجيل نشاط
 */
export async function logActivity(
  userId: string | null,
  projectId: string | null,
  action: string,
  entityType: string,
  entityId: string | null,
  details: Record<string, any>,
  ipAddress?: string
) {
  await sql`
    INSERT INTO activity_log (user_id, project_id, action, entity_type, entity_id, details, ip_address)
    VALUES (${userId}, ${projectId}, ${action}, ${entityType}, ${entityId}, ${JSON.stringify(details)}, ${ipAddress || null})
  `
}

/**
 * الحصول على سجل نشاط المستخدم
 */
export async function getUserActivityLog(userId: string, limit: number = 50) {
  const result = await sql`
    SELECT * FROM activity_log
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
    LIMIT ${limit}
  `
  return result
}

/**
 * إنشاء إشعار
 */
export async function createNotification(
  userId: string,
  type: string,
  title: string,
  message: string,
  link?: string
) {
  const result = await sql`
    INSERT INTO notifications (user_id, type, title, message, link)
    VALUES (${userId}, ${type}, ${title}, ${message}, ${link || null})
    RETURNING *
  `
  return result[0]
}

/**
 * الحصول على إشعارات المستخدم غير المقروءة
 */
export async function getUnreadNotifications(userId: string) {
  const result = await sql`
    SELECT * FROM notifications
    WHERE user_id = ${userId} AND is_read = false
    ORDER BY created_at DESC
  `
  return result
}

/**
 * تحديد الإشعار كمقروء
 */
export async function markNotificationAsRead(notificationId: string) {
  await sql`
    UPDATE notifications
    SET is_read = true
    WHERE id = ${notificationId}
  `
}

// ====== استعلامات مركبة مفيدة ======

/**
 * الحصول على إحصائيات المشروع
 */
export async function getProjectStatistics(projectId: string) {
  const result = await sql`
    SELECT 
      (SELECT COUNT(*) FROM files WHERE project_id = ${projectId}) as total_files,
      (SELECT COUNT(*) FROM tasks WHERE project_id = ${projectId}) as total_tasks,
      (SELECT COUNT(*) FROM tasks WHERE project_id = ${projectId} AND status = 'done') as completed_tasks,
      (SELECT COUNT(*) FROM project_members WHERE project_id = ${projectId}) as team_members,
      (SELECT COUNT(*) FROM commits c INNER JOIN repositories r ON c.repository_id = r.id WHERE r.project_id = ${projectId}) as total_commits
  `
  return result[0]
}

/**
 * الحصول على أداء فريق المشروع
 */
export async function getTeamPerformance(projectId: string) {
  const result = await sql`
    SELECT 
      u.id,
      u.full_name,
      u.avatar_url,
      COUNT(DISTINCT t.id) as tasks_assigned,
      COUNT(DISTINCT CASE WHEN t.status = 'done' THEN t.id END) as tasks_completed,
      COUNT(DISTINCT tc.id) as comments_made,
      COUNT(DISTINCT c.id) as commits
    FROM project_members pm
    INNER JOIN users u ON pm.user_id = u.id
    LEFT JOIN tasks t ON t.assignee_id = u.id AND t.project_id = ${projectId}
    LEFT JOIN task_comments tc ON tc.user_id = u.id
    LEFT JOIN commits c ON c.author_id = u.id
    WHERE pm.project_id = ${projectId}
    GROUP BY u.id, u.full_name, u.avatar_url
    ORDER BY tasks_completed DESC
  `
  return result
}
