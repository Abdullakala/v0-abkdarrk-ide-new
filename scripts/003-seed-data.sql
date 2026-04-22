-- =====================================================
-- Seed Data for Abkdarrk-IDE
-- Initial data to get started
-- =====================================================

-- =====================================================
-- SAMPLE USERS
-- =====================================================

-- Admin user (password: admin123 - bcrypt hash)
INSERT INTO users (id, email, username, password_hash, full_name, role, status, email_verified)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'admin@abkdarrk.dev',
    'admin',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.SHzCnwP9LJKWM.',
    'مدير النظام',
    'admin',
    'active',
    true
) ON CONFLICT (id) DO NOTHING;

-- Developer user (password: dev123)
INSERT INTO users (id, email, username, password_hash, full_name, role, status, email_verified)
VALUES (
    'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    'developer@abkdarrk.dev',
    'developer',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.SHzCnwP9LJKWM.',
    'مطور',
    'user',
    'active',
    true
) ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- DEFAULT WORKSPACE
-- =====================================================

INSERT INTO workspaces (id, name, description, owner_id, visibility)
VALUES (
    'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
    'مساحة العمل الرئيسية',
    'مساحة العمل الافتراضية للمشاريع',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'private'
) ON CONFLICT (id) DO NOTHING;

-- Add members to workspace
INSERT INTO workspace_members (workspace_id, user_id, role)
VALUES 
    ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'owner'),
    ('c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'member')
ON CONFLICT DO NOTHING;

-- =====================================================
-- SAMPLE PROJECT
-- =====================================================

INSERT INTO projects (id, workspace_id, name, description, status, framework, language, created_by)
VALUES (
    'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
    'c2eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
    'Abkdarrk IDE Project',
    'المشروع الرئيسي لتطوير IDE',
    'active',
    'Next.js',
    'TypeScript',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
) ON CONFLICT (id) DO NOTHING;

-- Add project members
INSERT INTO project_members (project_id, user_id, role)
VALUES 
    ('d3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'lead'),
    ('d3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'developer')
ON CONFLICT DO NOTHING;

-- =====================================================
-- SAMPLE FILES
-- =====================================================

-- Root folder - src
INSERT INTO files (id, project_id, parent_id, name, type, path, created_by)
VALUES (
    'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380a55',
    'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
    NULL,
    'src',
    'folder',
    '/src',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
) ON CONFLICT (id) DO NOTHING;

-- App.tsx file
INSERT INTO files (id, project_id, parent_id, name, type, content, language, path, created_by)
VALUES (
    'f5eebc99-9c0b-4ef8-bb6d-6bb9bd380a66',
    'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
    'e4eebc99-9c0b-4ef8-bb6d-6bb9bd380a55',
    'App.tsx',
    'file',
    'import React from ''react'';

export default function App() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">مرحباً بك في Abkdarrk IDE</h1>
      <p className="text-gray-600 mt-2">ابدأ البرمجة هنا...</p>
    </div>
  );
}',
    'typescript',
    '/src/App.tsx',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
) ON CONFLICT (id) DO NOTHING;

-- package.json file
INSERT INTO files (id, project_id, parent_id, name, type, content, language, path, created_by)
VALUES (
    'g6eebc99-9c0b-4ef8-bb6d-6bb9bd380a77',
    'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
    NULL,
    'package.json',
    'file',
    '{
  "name": "abkdarrk-ide",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "react": "^19.0.0",
    "next": "^16.0.0"
  }
}',
    'json',
    '/package.json',
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'
) ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- SAMPLE LABELS
-- =====================================================

INSERT INTO labels (id, project_id, name, color, description)
VALUES 
    ('h7eebc99-9c0b-4ef8-bb6d-6bb9bd380a88', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44', 'bug', '#ef4444', 'خطأ برمجي'),
    ('i8eebc99-9c0b-4ef8-bb6d-6bb9bd380a99', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44', 'feature', '#22c55e', 'ميزة جديدة'),
    ('j9eebc99-9c0b-4ef8-bb6d-6bb9bd380aaa', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44', 'enhancement', '#3b82f6', 'تحسين'),
    ('k0eebc99-9c0b-4ef8-bb6d-6bb9bd380abb', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44', 'documentation', '#a855f7', 'توثيق'),
    ('l1eebc99-9c0b-4ef8-bb6d-6bb9bd380acc', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44', 'urgent', '#f97316', 'عاجل')
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- SAMPLE TASKS
-- =====================================================

INSERT INTO tasks (id, project_id, title, description, status, priority, assignee_id, reporter_id, order_index)
VALUES 
    ('m2eebc99-9c0b-4ef8-bb6d-6bb9bd380add', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44', 
     'إعداد هيكل المشروع', 'تهيئة المشروع بالهيكل والإعدادات المناسبة', 
     'done', 'high', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 0),
    
    ('n3eebc99-9c0b-4ef8-bb6d-6bb9bd380aee', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
     'تنفيذ مستكشف الملفات', 'إنشاء مكون شجرة الملفات مع وظائف الإنشاء والحذف وإعادة التسمية',
     'done', 'high', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 1),
    
    ('o4eebc99-9c0b-4ef8-bb6d-6bb9bd380aff', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
     'دمج محرر Monaco', 'دمج محرر Monaco مع تمييز الصيغة والإكمال التلقائي',
     'in-progress', 'high', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 2),
    
    ('p5eebc99-9c0b-4ef8-bb6d-6bb9bd380b00', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
     'بناء لوحة المساعد الذكي', 'إنشاء واجهة الدردشة للمساعدة في البرمجة',
     'in-progress', 'medium', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 3),
    
    ('q6eebc99-9c0b-4ef8-bb6d-6bb9bd380b11', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
     'تنفيذ المعاينة المباشرة', 'إضافة وظيفة المعاينة في الوقت الفعلي لمكونات React',
     'todo', 'medium', NULL, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 4),
    
    ('r7eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
     'إضافة دعم الوضع الداكن', 'تنفيذ تبديل السمات مع الحفظ المناسب',
     'todo', 'low', NULL, 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 5),
    
    ('s8eebc99-9c0b-4ef8-bb6d-6bb9bd380b33', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
     'إنشاء قاعدة البيانات', 'تصميم وإنشاء مخطط قاعدة البيانات الشامل',
     'review', 'urgent', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 6)
ON CONFLICT (id) DO NOTHING;

-- Link tasks to labels
INSERT INTO task_labels (task_id, label_id)
VALUES 
    ('m2eebc99-9c0b-4ef8-bb6d-6bb9bd380add', 'i8eebc99-9c0b-4ef8-bb6d-6bb9bd380a99'),
    ('n3eebc99-9c0b-4ef8-bb6d-6bb9bd380aee', 'i8eebc99-9c0b-4ef8-bb6d-6bb9bd380a99'),
    ('o4eebc99-9c0b-4ef8-bb6d-6bb9bd380aff', 'i8eebc99-9c0b-4ef8-bb6d-6bb9bd380a99'),
    ('p5eebc99-9c0b-4ef8-bb6d-6bb9bd380b00', 'i8eebc99-9c0b-4ef8-bb6d-6bb9bd380a99'),
    ('q6eebc99-9c0b-4ef8-bb6d-6bb9bd380b11', 'i8eebc99-9c0b-4ef8-bb6d-6bb9bd380a99'),
    ('r7eebc99-9c0b-4ef8-bb6d-6bb9bd380b22', 'j9eebc99-9c0b-4ef8-bb6d-6bb9bd380aaa'),
    ('s8eebc99-9c0b-4ef8-bb6d-6bb9bd380b33', 'l1eebc99-9c0b-4ef8-bb6d-6bb9bd380acc')
ON CONFLICT DO NOTHING;

-- =====================================================
-- SAMPLE CMS COLLECTIONS
-- =====================================================

INSERT INTO content_collections (id, project_id, name, slug, description, schema)
VALUES 
    ('t9eebc99-9c0b-4ef8-bb6d-6bb9bd380b44', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
     'الصفحات', 'pages', 'صفحات الموقع',
     '[{"name": "title", "type": "text", "required": true}, {"name": "content", "type": "richtext", "required": true}]'),
    
    ('u0eebc99-9c0b-4ef8-bb6d-6bb9bd380b55', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
     'المقالات', 'posts', 'مقالات المدونة والأخبار',
     '[{"name": "title", "type": "text", "required": true}, {"name": "content", "type": "richtext", "required": true}, {"name": "excerpt", "type": "text", "required": false}]'),
    
    ('v1eebc99-9c0b-4ef8-bb6d-6bb9bd380b66', 'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
     'المكونات', 'components', 'مكونات واجهة المستخدم القابلة لإعادة الاستخدام',
     '[{"name": "name", "type": "text", "required": true}, {"name": "code", "type": "richtext", "required": true}]')
ON CONFLICT (id) DO NOTHING;

-- Sample content items
INSERT INTO content_items (id, collection_id, title, slug, type, status, content, author_id)
VALUES 
    ('w2eebc99-9c0b-4ef8-bb6d-6bb9bd380b77', 't9eebc99-9c0b-4ef8-bb6d-6bb9bd380b44',
     'الصفحة الرئيسية', 'home', 'page', 'published',
     '<h1>مرحباً بكم في موقعنا</h1><p>هذا هو محتوى الصفحة الرئيسية.</p>',
     'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'),
    
    ('x3eebc99-9c0b-4ef8-bb6d-6bb9bd380b88', 't9eebc99-9c0b-4ef8-bb6d-6bb9bd380b44',
     'من نحن', 'about', 'page', 'published',
     '<h1>من نحن</h1><p>تعرف على المزيد عن شركتنا.</p>',
     'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'),
    
    ('y4eebc99-9c0b-4ef8-bb6d-6bb9bd380b99', 'u0eebc99-9c0b-4ef8-bb6d-6bb9bd380b55',
     'البدء مع Abkdarrk IDE', 'getting-started', 'post', 'published',
     '<h1>البدء</h1><p>تعلم كيفية استخدام Abkdarrk IDE بفعالية.</p>',
     'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22')
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- SAMPLE REPOSITORY
-- =====================================================

INSERT INTO repositories (id, project_id, name, remote_url, default_branch, is_initialized)
VALUES (
    'z5eebc99-9c0b-4ef8-bb6d-6bb9bd380baa',
    'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
    'abkdarrk-ide',
    'https://github.com/abkdarrk/ide.git',
    'main',
    true
) ON CONFLICT (id) DO NOTHING;

-- Sample branches
INSERT INTO branches (id, repository_id, name, is_default, is_protected, created_by)
VALUES 
    ('a6eebc99-9c0b-4ef8-bb6d-6bb9bd380bbb', 'z5eebc99-9c0b-4ef8-bb6d-6bb9bd380baa', 'main', true, true, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'),
    ('b7eebc99-9c0b-4ef8-bb6d-6bb9bd380bcc', 'z5eebc99-9c0b-4ef8-bb6d-6bb9bd380baa', 'develop', false, false, 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'),
    ('c8eebc99-9c0b-4ef8-bb6d-6bb9bd380bdd', 'z5eebc99-9c0b-4ef8-bb6d-6bb9bd380baa', 'feature/database', false, false, 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22')
ON CONFLICT (id) DO NOTHING;

-- Sample commits
INSERT INTO commits (id, repository_id, branch_id, sha, message, author_id, author_name, author_email)
VALUES 
    ('d9eebc99-9c0b-4ef8-bb6d-6bb9bd380bee', 'z5eebc99-9c0b-4ef8-bb6d-6bb9bd380baa', 'a6eebc99-9c0b-4ef8-bb6d-6bb9bd380bbb',
     'abc123def456', 'Initial commit', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Admin', 'admin@abkdarrk.dev'),
    ('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380bff', 'z5eebc99-9c0b-4ef8-bb6d-6bb9bd380baa', 'a6eebc99-9c0b-4ef8-bb6d-6bb9bd380bbb',
     'def456ghi789', 'Add basic project structure', 'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Developer', 'developer@abkdarrk.dev')
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- SAMPLE AI CONVERSATION
-- =====================================================

INSERT INTO ai_conversations (id, user_id, project_id, title, model)
VALUES (
    'f1eebc99-9c0b-4ef8-bb6d-6bb9bd380c00',
    'b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
    'd3eebc99-9c0b-4ef8-bb6d-6bb9bd380a44',
    'مساعدة في إنشاء المكونات',
    'gpt-4'
) ON CONFLICT (id) DO NOTHING;

-- Sample AI messages
INSERT INTO ai_messages (id, conversation_id, role, content)
VALUES 
    ('g2eebc99-9c0b-4ef8-bb6d-6bb9bd380c11', 'f1eebc99-9c0b-4ef8-bb6d-6bb9bd380c00', 'assistant',
     'مرحباً! أنا مساعدك في البرمجة. يمكنني مساعدتك في كتابة الكود، تصحيح الأخطاء، شرح المفاهيم، والمزيد. ماذا تريد أن تبني اليوم؟'),
    ('h3eebc99-9c0b-4ef8-bb6d-6bb9bd380c22', 'f1eebc99-9c0b-4ef8-bb6d-6bb9bd380c00', 'user',
     'أريد إنشاء مكون Button بتصميم جميل'),
    ('i4eebc99-9c0b-4ef8-bb6d-6bb9bd380c33', 'f1eebc99-9c0b-4ef8-bb6d-6bb9bd380c00', 'assistant',
     'بالتأكيد! هذا مكون Button جاهز للاستخدام مع دعم للأنماط المختلفة.')
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- USER SETTINGS
-- =====================================================

INSERT INTO user_settings (user_id, theme, language, editor_settings)
VALUES 
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'dark', 'ar', '{
        "fontSize": 14,
        "tabSize": 2,
        "wordWrap": true,
        "minimap": true,
        "lineNumbers": true,
        "autoSave": true
    }'),
    ('b1eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'dark', 'ar', '{
        "fontSize": 16,
        "tabSize": 4,
        "wordWrap": false,
        "minimap": false,
        "lineNumbers": true,
        "autoSave": true
    }')
ON CONFLICT (user_id) DO NOTHING;
