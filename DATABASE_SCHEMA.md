# قاعدة البيانات - Abkdarrk IDE

## نظرة عامة
قاعدة بيانات PostgreSQL شاملة لتطبيق Abkdarrk IDE، تتضمن 30+ جدول مع فهارس محسّنة للأداء العالي.

---

## جداول النظام الأساسي

### 1. **جدول المستخدمين - `users`**
إدارة حسابات المستخدمين والمصادقة.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف فريد للمستخدم |
| `email` | VARCHAR(255) | البريد الإلكتروني (فريد) |
| `username` | VARCHAR(100) | اسم المستخدم (فريد) |
| `password_hash` | VARCHAR(255) | كلمة المرور المشفرة |
| `full_name` | VARCHAR(255) | الاسم الكامل |
| `avatar_url` | TEXT | رابط الصورة الرمزية |
| `role` | VARCHAR(50) | الدور: admin, user, guest |
| `status` | VARCHAR(50) | الحالة: active, inactive, suspended |
| `email_verified` | BOOLEAN | هل تم التحقق من البريد |
| `last_login_at` | TIMESTAMPTZ | آخر تسجيل دخول |
| `preferences` | JSONB | تفضيلات المستخدم |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |
| `updated_at` | TIMESTAMPTZ | تاريخ التحديث |

**الفهارس:**
- `idx_users_email` - البحث السريع بالبريد
- `idx_users_username` - البحث بالاسم
- `idx_users_status` - تصفية حسب الحالة

---

### 2. **جدول الجلسات - `sessions`**
إدارة جلسات المستخدم وحالة المصادقة.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف الجلسة |
| `user_id` | UUID | معرف المستخدم (Foreign Key) |
| `token` | VARCHAR(500) | رمز الجلسة الفريد |
| `expires_at` | TIMESTAMPTZ | تاريخ انتهاء الجلسة |
| `ip_address` | VARCHAR(45) | عنوان IP |
| `user_agent` | TEXT | بيانات المتصفح |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |

---

### 3. **جدول مساحات العمل - `workspaces`**
تنظيم المستخدمين والمشاريع في مساحات عمل منفصلة.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف مساحة العمل |
| `name` | VARCHAR(255) | اسم المساحة |
| `description` | TEXT | الوصف |
| `owner_id` | UUID | مالك المساحة (Foreign Key) |
| `visibility` | VARCHAR(50) | الرؤية: public, private, team |
| `settings` | JSONB | إعدادات المساحة |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |
| `updated_at` | TIMESTAMPTZ | تاريخ التحديث |

---

### 4. **جدول أعضاء مساحات العمل - `workspace_members`**
ربط المستخدمين بمساحات العمل مع أدوارهم.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف العضوية |
| `workspace_id` | UUID | معرف المساحة (Foreign Key) |
| `user_id` | UUID | معرف المستخدم (Foreign Key) |
| `role` | VARCHAR(50) | الدور: owner, admin, member, viewer |
| `joined_at` | TIMESTAMPTZ | تاريخ الانضمام |

**القيود:**
- UNIQUE(workspace_id, user_id) - عضو واحد فقط لكل مساحة

---

## جداول المشاريع والملفات

### 5. **جدول المشاريع - `projects`**
معلومات المشاريع الأساسية.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف المشروع |
| `workspace_id` | UUID | مساحة العمل (Foreign Key) |
| `name` | VARCHAR(255) | اسم المشروع |
| `description` | TEXT | الوصف |
| `status` | VARCHAR(50) | الحالة: active, paused, completed, archived |
| `framework` | VARCHAR(100) | الإطار (Next.js, Vue, React...) |
| `language` | VARCHAR(100) | اللغة (TypeScript, JavaScript...) |
| `repository_url` | TEXT | رابط المستودع |
| `settings` | JSONB | إعدادات المشروع |
| `created_by` | UUID | من أنشأه (Foreign Key) |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |
| `updated_at` | TIMESTAMPTZ | تاريخ التحديث |

**الفهارس:**
- `idx_projects_workspace_id` - البحث بمساحة العمل
- `idx_projects_status` - تصفية حسب الحالة
- `idx_projects_framework` - البحث بالإطار

---

### 6. **جدول أعضاء المشاريع - `project_members`**
ربط المستخدمين بالمشاريع.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف العضوية |
| `project_id` | UUID | معرف المشروع (Foreign Key) |
| `user_id` | UUID | معرف المستخدم (Foreign Key) |
| `role` | VARCHAR(50) | الدور: lead, developer, reviewer, viewer |
| `joined_at` | TIMESTAMPTZ | تاريخ الانضمام |

---

### 7. **جدول الملفات - `files`**
إدارة ملفات المشروع والمجلدات.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف الملف |
| `project_id` | UUID | معرف المشروع (Foreign Key) |
| `parent_id` | UUID | الملف الأب (لهيكل المجلدات) |
| `name` | VARCHAR(255) | اسم الملف |
| `type` | VARCHAR(50) | نوع: file أو folder |
| `content` | TEXT | محتوى الملف |
| `language` | VARCHAR(100) | لغة البرمجة |
| `mime_type` | VARCHAR(100) | نوع MIME |
| `size_bytes` | BIGINT | حجم الملف |
| `path` | TEXT | المسار الكامل للملف |
| `is_locked` | BOOLEAN | هل الملف مقفول للتحرير |
| `locked_by` | UUID | من قفله (Foreign Key) |
| `version` | INTEGER | رقم الإصدار الحالي |
| `created_by` | UUID | من أنشأه (Foreign Key) |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |
| `updated_at` | TIMESTAMPTZ | تاريخ التحديث |

**الفهارس:**
- `idx_files_project_id` - البحث بالمشروع
- `idx_files_path` - البحث بالمسار
- `idx_files_language` - البحث بلغة البرمجة

---

### 8. **جدول إصدارات الملفات - `file_versions`**
الاحتفاظ بنسخة من كل تغيير على الملفات.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف الإصدار |
| `file_id` | UUID | معرف الملف (Foreign Key) |
| `version` | INTEGER | رقم الإصدار |
| `content` | TEXT | محتوى الإصدار |
| `change_summary` | TEXT | ملخص التغيير |
| `created_by` | UUID | من عمل التغيير (Foreign Key) |
| `created_at` | TIMESTAMPTZ | تاريخ التغيير |

---

## جداول إدارة المهام

### 9. **جدول التسميات - `labels`**
تسميات لتصنيف المهام.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف التسمية |
| `project_id` | UUID | معرف المشروع (Foreign Key) |
| `name` | VARCHAR(100) | اسم التسمية |
| `color` | VARCHAR(20) | اللون (hex) |
| `description` | TEXT | الوصف |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |

---

### 10. **جدول المهام - `tasks`**
إدارة المهام والقضايا.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف المهمة |
| `project_id` | UUID | معرف المشروع (Foreign Key) |
| `title` | VARCHAR(500) | عنوان المهمة |
| `description` | TEXT | الوصف |
| `status` | VARCHAR(50) | الحالة: todo, in-progress, review, done, blocked |
| `priority` | VARCHAR(50) | الأولوية: low, medium, high, urgent |
| `assignee_id` | UUID | المسؤول عن المهمة (Foreign Key) |
| `reporter_id` | UUID | من أبلغ عنها (Foreign Key) |
| `due_date` | TIMESTAMPTZ | تاريخ الاستحقاق |
| `estimated_hours` | DECIMAL(10,2) | الساعات المتوقعة |
| `actual_hours` | DECIMAL(10,2) | الساعات الفعلية |
| `parent_task_id` | UUID | المهمة الأب (للمهام الفرعية) |
| `order_index` | INTEGER | ترتيب العرض |
| `completed_at` | TIMESTAMPTZ | تاريخ الإكمال |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |
| `updated_at` | TIMESTAMPTZ | تاريخ التحديث |

**الفهارس:**
- `idx_tasks_project_id` - البحث بالمشروع
- `idx_tasks_status` - تصفية حسب الحالة
- `idx_tasks_assignee_id` - المهام المخصصة للمستخدم
- `idx_tasks_due_date` - البحث بتاريخ الاستحقاق

---

### 11. **جدول تسميات المهام - `task_labels`**
ربط المهام بالتسميات (علاقة many-to-many).

| العمود | النوع | الوصف |
|-------|-------|--------|
| `task_id` | UUID | معرف المهمة (Foreign Key) |
| `label_id` | UUID | معرف التسمية (Foreign Key) |

---

### 12. **جدول تعليقات المهام - `task_comments`**
التعليقات على المهام.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف التعليق |
| `task_id` | UUID | معرف المهمة (Foreign Key) |
| `user_id` | UUID | معرف المستخدم (Foreign Key) |
| `content` | TEXT | محتوى التعليق |
| `is_edited` | BOOLEAN | هل تم تعديله |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |
| `updated_at` | TIMESTAMPTZ | تاريخ التحديث |

---

### 13. **جدول مرفقات المهام - `task_attachments`**
الملفات المرفقة بالمهام.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف المرفق |
| `task_id` | UUID | معرف المهمة (Foreign Key) |
| `name` | VARCHAR(255) | اسم الملف |
| `url` | TEXT | رابط التحميل |
| `mime_type` | VARCHAR(100) | نوع الملف |
| `size_bytes` | BIGINT | الحجم بالبايت |
| `uploaded_by` | UUID | من رفعه (Foreign Key) |
| `created_at` | TIMESTAMPTZ | تاريخ الرفع |

---

## جداول إدارة المحتوى (CMS)

### 14. **جدول مجموعات المحتوى - `content_collections`**
مجموعات المحتوى القابلة للتخصيص.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف المجموعة |
| `project_id` | UUID | معرف المشروع (Foreign Key) |
| `name` | VARCHAR(255) | اسم المجموعة |
| `slug` | VARCHAR(255) | الرابط الودي (slug) |
| `description` | TEXT | الوصف |
| `schema` | JSONB | مخطط الحقول |
| `settings` | JSONB | الإعدادات |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |
| `updated_at` | TIMESTAMPTZ | تاريخ التحديث |

---

### 15. **جدول عناصر المحتوى - `content_items`**
عناصر المحتوى الفردية.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف العنصر |
| `collection_id` | UUID | معرف المجموعة (Foreign Key) |
| `title` | VARCHAR(500) | العنوان |
| `slug` | VARCHAR(500) | الرابط الودي |
| `type` | VARCHAR(50) | النوع: page, post, component, asset, template |
| `status` | VARCHAR(50) | الحالة: draft, published, archived, scheduled |
| `content` | TEXT | المحتوى |
| `metadata` | JSONB | البيانات الوصفية |
| `seo_title` | VARCHAR(255) | عنوان SEO |
| `seo_description` | TEXT | وصف SEO |
| `featured_image_url` | TEXT | صورة مميزة |
| `published_at` | TIMESTAMPTZ | تاريخ النشر |
| `scheduled_for` | TIMESTAMPTZ | موعد النشر المجدول |
| `author_id` | UUID | المؤلف (Foreign Key) |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |
| `updated_at` | TIMESTAMPTZ | تاريخ التحديث |

**الفهارس:**
- `idx_content_items_status` - تصفية حسب الحالة
- `idx_content_items_published_at` - الفرز بتاريخ النشر

---

### 16. **جدول وسوم المحتوى - `content_tags`**
وسوم لتصنيف عناصر المحتوى.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف الوسم |
| `project_id` | UUID | معرف المشروع (Foreign Key) |
| `name` | VARCHAR(100) | اسم الوسم |
| `slug` | VARCHAR(100) | الرابط الودي |
| `description` | TEXT | الوصف |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |

---

### 17. **جدول وسوم عناصر المحتوى - `content_item_tags`**
ربط عناصر المحتوى بالوسوم.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `item_id` | UUID | معرف العنصر (Foreign Key) |
| `tag_id` | UUID | معرف الوسم (Foreign Key) |

---

### 18. **جدول نسخ المحتوى - `content_revisions`**
سجل تعديلات عناصر المحتوى.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف النسخة |
| `item_id` | UUID | معرف العنصر (Foreign Key) |
| `revision_number` | INTEGER | رقم النسخة |
| `title` | VARCHAR(500) | العنوان |
| `content` | TEXT | المحتوى |
| `metadata` | JSONB | البيانات الوصفية |
| `created_by` | UUID | من عمل التغيير (Foreign Key) |
| `created_at` | TIMESTAMPTZ | تاريخ التغيير |

---

## جداول إدارة المصدر (Git)

### 19. **جدول المستودعات - `repositories`**
معلومات مستودعات Git.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف المستودع |
| `project_id` | UUID | معرف المشروع (Foreign Key) |
| `name` | VARCHAR(255) | اسم المستودع |
| `remote_url` | TEXT | رابط المستودع البعيد |
| `default_branch` | VARCHAR(100) | الفرع الافتراضي |
| `is_initialized` | BOOLEAN | هل تم تهيئة المستودع |
| `settings` | JSONB | الإعدادات |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |
| `updated_at` | TIMESTAMPTZ | تاريخ التحديث |

---

### 20. **جدول الفروع - `branches`**
فروع المستودع.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف الفرع |
| `repository_id` | UUID | معرف المستودع (Foreign Key) |
| `name` | VARCHAR(255) | اسم الفرع |
| `is_default` | BOOLEAN | هل هو الفرع الافتراضي |
| `is_protected` | BOOLEAN | هل الفرع محمي |
| `last_commit_id` | UUID | آخر commit |
| `created_by` | UUID | من أنشأه (Foreign Key) |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |
| `updated_at` | TIMESTAMPTZ | تاريخ التحديث |

---

### 21. **جدول الـ Commits - `commits`**
سجل الـ commits.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف الـ commit |
| `repository_id` | UUID | معرف المستودع (Foreign Key) |
| `branch_id` | UUID | معرف الفرع (Foreign Key) |
| `sha` | VARCHAR(40) | معرف الـ commit الفريد |
| `message` | TEXT | رسالة الـ commit |
| `author_id` | UUID | المؤلف (Foreign Key) |
| `author_name` | VARCHAR(255) | اسم المؤلف |
| `author_email` | VARCHAR(255) | بريد المؤلف |
| `parent_sha` | VARCHAR(40) | الـ commit الأب |
| `files_changed` | JSONB | الملفات المتغيرة |
| `additions` | INTEGER | عدد الأسطر المضافة |
| `deletions` | INTEGER | عدد الأسطر المحذوفة |
| `committed_at` | TIMESTAMPTZ | تاريخ الـ commit |

**الفهارس:**
- `idx_commits_repository_id` - البحث بالمستودع
- `idx_commits_sha` - البحث السريع بـ SHA
- `idx_commits_committed_at` - الفرز بالتاريخ

---

### 22. **جدول التغييرات المرحلة - `staged_changes`**
التغييرات المعلقة في المساحة المرحلة.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف التغيير |
| `repository_id` | UUID | معرف المستودع (Foreign Key) |
| `file_id` | UUID | معرف الملف (Foreign Key) |
| `filename` | TEXT | اسم الملف |
| `status` | VARCHAR(50) | الحالة: added, modified, deleted, renamed |
| `is_staged` | BOOLEAN | هل في المرحلة |
| `diff_content` | TEXT | محتوى الاختلاف |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |

---

## جداول مساعد الذكاء الاصطناعي

### 23. **جدول محادثات الـ AI - `ai_conversations`**
محادثات الذكاء الاصطناعي.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف المحادثة |
| `user_id` | UUID | المستخدم (Foreign Key) |
| `project_id` | UUID | المشروع (Foreign Key) |
| `title` | VARCHAR(255) | عنوان المحادثة |
| `model` | VARCHAR(100) | نموذج الـ AI المستخدم |
| `context` | JSONB | السياق |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |
| `updated_at` | TIMESTAMPTZ | تاريخ التحديث |

---

### 24. **جدول رسائل الـ AI - `ai_messages`**
الرسائل في محادثات الـ AI.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف الرسالة |
| `conversation_id` | UUID | معرف المحادثة (Foreign Key) |
| `role` | VARCHAR(50) | الدور: user, assistant, system |
| `content` | TEXT | محتوى الرسالة |
| `code_blocks` | JSONB | كتل الأكواد |
| `tokens_used` | INTEGER | عدد الـ tokens المستخدمة |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |

---

### 25. **جدول اقتراحات الـ AI - `ai_suggestions`**
الاقتراحات المُنتجة بواسطة الـ AI.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف الاقتراح |
| `user_id` | UUID | المستخدم (Foreign Key) |
| `file_id` | UUID | الملف (Foreign Key) |
| `suggestion_type` | VARCHAR(50) | النوع: completion, refactor, fix, explain, generate |
| `original_code` | TEXT | الكود الأصلي |
| `suggested_code` | TEXT | الكود المقترح |
| `explanation` | TEXT | الشرح |
| `was_accepted` | BOOLEAN | هل تم قبوله |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |

---

## جداول السجلات والإشعارات

### 26. **جدول سجل النشاط - `activity_log`**
تسجيل جميع الأنشطة.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف السجل |
| `user_id` | UUID | المستخدم (Foreign Key) |
| `project_id` | UUID | المشروع (Foreign Key) |
| `action` | VARCHAR(100) | الإجراء |
| `entity_type` | VARCHAR(100) | نوع الكيان |
| `entity_id` | UUID | معرف الكيان |
| `details` | JSONB | التفاصيل |
| `ip_address` | VARCHAR(45) | عنوان IP |
| `created_at` | TIMESTAMPTZ | تاريخ الحدث |

**الفهارس:**
- `idx_activity_log_user_id` - أنشطة المستخدم
- `idx_activity_log_project_id` - أنشطة المشروع
- `idx_activity_log_created_at` - الفرز بالتاريخ

---

### 27. **جدول الإشعارات - `notifications`**
إشعارات النظام.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف الإشعار |
| `user_id` | UUID | المستخدم (Foreign Key) |
| `type` | VARCHAR(100) | نوع الإشعار |
| `title` | VARCHAR(255) | العنوان |
| `message` | TEXT | الرسالة |
| `link` | TEXT | الرابط |
| `is_read` | BOOLEAN | هل تم قراءته |
| `metadata` | JSONB | البيانات الإضافية |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |

**الفهارس:**
- `idx_notifications_user_id` - إشعارات المستخدم
- `idx_notifications_is_read` - الإشعارات غير المقروءة

---

## جداول الإعدادات والوصول

### 28. **جدول إعدادات المستخدم - `user_settings`**
إعدادات المستخدم الشخصية.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف الإعدادات |
| `user_id` | UUID | المستخدم (Foreign Key, فريد) |
| `theme` | VARCHAR(50) | المظهر: dark, light |
| `language` | VARCHAR(10) | اللغة: ar, en, ... |
| `editor_settings` | JSONB | إعدادات المحرر |
| `notification_settings` | JSONB | إعدادات الإشعارات |
| `keyboard_shortcuts` | JSONB | اختصارات لوحة المفاتيح |
| `updated_at` | TIMESTAMPTZ | تاريخ التحديث |

---

### 29. **جدول مفاتيح API - `api_keys`**
مفاتيح الوصول للـ API.

| العمود | النوع | الوصف |
|-------|-------|--------|
| `id` | UUID | معرف المفتاح |
| `user_id` | UUID | المستخدم (Foreign Key) |
| `name` | VARCHAR(255) | اسم المفتاح |
| `key_hash` | VARCHAR(255) | المفتاح المشفر |
| `last_four` | VARCHAR(4) | آخر 4 أحرف |
| `scopes` | JSONB | الصلاحيات |
| `expires_at` | TIMESTAMPTZ | تاريخ الانتهاء |
| `last_used_at` | TIMESTAMPTZ | آخر استخدام |
| `created_at` | TIMESTAMPTZ | تاريخ الإنشاء |

---

## إحصائيات قاعدة البيانات

| العنصر | العدد |
|--------|-------|
| عدد الجداول | 29 |
| عدد الفهارس | 74+ |
| المفاتيح الأجنبية | 40+ |
| علاقات Many-to-Many | 3 |
| أعمدة JSONB | 15+ |

---

## أفضل الممارسات

### 1. الاستعلامات الشائعة
```sql
-- الحصول على جميع مهام المستخدم
SELECT * FROM tasks 
WHERE assignee_id = $1 
ORDER BY due_date ASC;

-- الحصول على ملفات المشروع
SELECT * FROM files 
WHERE project_id = $1 
ORDER BY path ASC;

-- آخر النشاطات
SELECT * FROM activity_log 
WHERE user_id = $1 
ORDER BY created_at DESC 
LIMIT 10;
```

### 2. الأداء
- تم استخدام فهارس ذكية على جميع الأعمدة المستخدمة في البحث والفرز
- استخدام JSONB للبيانات المرنة
- فهارس مركبة للاستعلامات المعقدة

### 3. الأمان
- استخدام UUID بدلاً من auto-increment
- Foreign Keys مع ON DELETE CASCADE
- معالجة كلمات المرور بـ bcrypt

---

## ملاحظات مهمة

1. **التسلسل الزمني**: جميع التاريخ والأوقات باستخدام TIMESTAMPTZ
2. **Unicode**: دعم كامل للعربية والعديد من اللغات
3. **الأداء**: فهارس محسّنة للاستعلامات الشائعة
4. **المرونة**: استخدام JSONB للبيانات القابلة للتوسع
