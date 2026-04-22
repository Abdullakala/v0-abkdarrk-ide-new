-- =====================================================
-- سكريبت تفعيل Row Level Security (RLS)
-- Enable Row Level Security Script
-- =====================================================

-- ملاحظة: هذا السكريبت يفعل RLS مع سياسات أساسية
-- يمكن تشغيله بعد إعداد نظام المصادقة

-- =====================================================
-- 1. تفعيل RLS على جميع الجداول
-- =====================================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE labels ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_labels ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_item_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE repositories ENABLE ROW LEVEL SECURITY;
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE commits ENABLE ROW LEVEL SECURITY;
ALTER TABLE staged_changes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 2. دالة مساعدة للحصول على معرف المستخدم الحالي
-- Helper function to get current user ID
-- =====================================================

-- ملاحظة: في Neon، نستخدم current_setting للحصول على معرف المستخدم
-- يجب تعيين هذا في كل اتصال: SET app.current_user_id = 'user-uuid';

CREATE OR REPLACE FUNCTION current_user_id() RETURNS UUID AS $$
BEGIN
  RETURN NULLIF(current_setting('app.current_user_id', true), '')::UUID;
EXCEPTION
  WHEN OTHERS THEN
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- 3. سياسات جدول المستخدمين (users)
-- =====================================================

-- المستخدم يرى بياناته فقط
CREATE POLICY "users_select_own" ON users
  FOR SELECT USING (id = current_user_id());

-- المستخدم يحدث بياناته فقط
CREATE POLICY "users_update_own" ON users
  FOR UPDATE USING (id = current_user_id());

-- المشرفون يرون جميع المستخدمين
CREATE POLICY "users_admin_all" ON users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = current_user_id() AND role = 'admin'
    )
  );

-- =====================================================
-- 4. سياسات جدول الجلسات (sessions)
-- =====================================================

CREATE POLICY "sessions_own" ON sessions
  FOR ALL USING (user_id = current_user_id());

-- =====================================================
-- 5. سياسات جدول إعدادات المستخدم (user_settings)
-- =====================================================

CREATE POLICY "user_settings_own" ON user_settings
  FOR ALL USING (user_id = current_user_id());

-- =====================================================
-- 6. سياسات جدول مساحات العمل (workspaces)
-- =====================================================

-- المالك أو العضو يرى المساحة
CREATE POLICY "workspaces_member_select" ON workspaces
  FOR SELECT USING (
    owner_id = current_user_id() OR
    id IN (SELECT workspace_id FROM workspace_members WHERE user_id = current_user_id())
  );

-- المالك فقط يحدث أو يحذف
CREATE POLICY "workspaces_owner_modify" ON workspaces
  FOR UPDATE USING (owner_id = current_user_id());

CREATE POLICY "workspaces_owner_delete" ON workspaces
  FOR DELETE USING (owner_id = current_user_id());

-- أي مستخدم مسجل يمكنه إنشاء مساحة
CREATE POLICY "workspaces_insert" ON workspaces
  FOR INSERT WITH CHECK (current_user_id() IS NOT NULL);

-- =====================================================
-- 7. سياسات جدول أعضاء مساحة العمل (workspace_members)
-- =====================================================

CREATE POLICY "workspace_members_view" ON workspace_members
  FOR SELECT USING (
    user_id = current_user_id() OR
    workspace_id IN (SELECT id FROM workspaces WHERE owner_id = current_user_id())
  );

CREATE POLICY "workspace_members_manage" ON workspace_members
  FOR ALL USING (
    workspace_id IN (SELECT id FROM workspaces WHERE owner_id = current_user_id())
  );

-- =====================================================
-- 8. سياسات جدول المشاريع (projects)
-- =====================================================

CREATE POLICY "projects_member_select" ON projects
  FOR SELECT USING (
    created_by = current_user_id() OR
    id IN (SELECT project_id FROM project_members WHERE user_id = current_user_id()) OR
    workspace_id IN (SELECT id FROM workspaces WHERE owner_id = current_user_id())
  );

CREATE POLICY "projects_member_insert" ON projects
  FOR INSERT WITH CHECK (
    workspace_id IN (
      SELECT id FROM workspaces WHERE owner_id = current_user_id()
      UNION
      SELECT workspace_id FROM workspace_members WHERE user_id = current_user_id() AND role IN ('owner', 'admin')
    )
  );

CREATE POLICY "projects_member_update" ON projects
  FOR UPDATE USING (
    created_by = current_user_id() OR
    id IN (SELECT project_id FROM project_members WHERE user_id = current_user_id() AND role IN ('lead', 'developer'))
  );

-- =====================================================
-- 9. سياسات جدول الملفات (files)
-- =====================================================

CREATE POLICY "files_project_member" ON files
  FOR ALL USING (
    project_id IN (
      SELECT p.id FROM projects p
      LEFT JOIN project_members pm ON pm.project_id = p.id
      WHERE p.created_by = current_user_id() OR pm.user_id = current_user_id()
    )
  );

-- =====================================================
-- 10. سياسات جدول المهام (tasks)
-- =====================================================

CREATE POLICY "tasks_project_member" ON tasks
  FOR ALL USING (
    project_id IN (
      SELECT p.id FROM projects p
      LEFT JOIN project_members pm ON pm.project_id = p.id
      WHERE p.created_by = current_user_id() OR pm.user_id = current_user_id()
    )
  );

-- =====================================================
-- 11. سياسات جدول الإشعارات (notifications)
-- =====================================================

CREATE POLICY "notifications_own" ON notifications
  FOR ALL USING (user_id = current_user_id());

-- =====================================================
-- 12. سياسات جدول محادثات الذكاء الاصطناعي (ai_conversations)
-- =====================================================

CREATE POLICY "ai_conversations_own" ON ai_conversations
  FOR ALL USING (user_id = current_user_id());

-- =====================================================
-- 13. سياسات جدول رسائل الذكاء الاصطناعي (ai_messages)
-- =====================================================

CREATE POLICY "ai_messages_own" ON ai_messages
  FOR ALL USING (
    conversation_id IN (
      SELECT id FROM ai_conversations WHERE user_id = current_user_id()
    )
  );

-- =====================================================
-- 14. سياسات جدول سجل النشاط (activity_log)
-- =====================================================

CREATE POLICY "activity_log_view" ON activity_log
  FOR SELECT USING (
    user_id = current_user_id() OR
    project_id IN (
      SELECT p.id FROM projects p
      LEFT JOIN project_members pm ON pm.project_id = p.id
      WHERE p.created_by = current_user_id() OR pm.user_id = current_user_id()
    )
  );

CREATE POLICY "activity_log_insert" ON activity_log
  FOR INSERT WITH CHECK (current_user_id() IS NOT NULL);

-- =====================================================
-- 15. سياسات مفاتيح API (api_keys)
-- =====================================================

CREATE POLICY "api_keys_own" ON api_keys
  FOR ALL USING (user_id = current_user_id());

-- =====================================================
-- ملاحظات الاستخدام
-- Usage Notes
-- =====================================================

-- لاستخدام RLS، يجب تعيين معرف المستخدم في كل اتصال:
-- To use RLS, set the user ID in each connection:
--
-- BEGIN;
-- SET LOCAL app.current_user_id = 'user-uuid-here';
-- SELECT * FROM projects; -- سيعرض فقط مشاريع المستخدم
-- COMMIT;

-- =====================================================
-- انتهى السكريبت
-- End of Script
-- =====================================================
