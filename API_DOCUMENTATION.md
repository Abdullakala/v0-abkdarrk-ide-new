# API Documentation - Abkdarrk IDE

## نظرة عامة
واجهة برمجية شاملة لبيئة التطوير المتكاملة Abkdarrk IDE مع دعم كامل للأمان والـ Rate Limiting والـ Validation.

## المصادقة

### POST /api/auth/register
تسجيل مستخدم جديد.

**Request:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "SecurePass123!",
  "fullName": "Full Name"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "username",
    "fullName": "Full Name"
  }
}
```

### POST /api/auth/login
تسجيل الدخول.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "username": "username",
      "role": "user",
      "settings": {}
    }
  }
}
```

### POST /api/auth/logout
تسجيل الخروج.

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

### GET /api/auth/session
التحقق من الجلسة الحالية.

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "isAuthenticated": true
  }
}
```

## المشاريع

### GET /api/projects
الحصول على قائمة المشاريع.

**Query Parameters:**
- `page`: رقم الصفحة (افتراضي: 1)
- `limit`: عدد النتائج (افتراضي: 20)

**Response:**
```json
{
  "success": true,
  "data": {
    "projects": [ ... ],
    "total": 10,
    "page": 1,
    "limit": 20
  }
}
```

### POST /api/projects
إنشاء مشروع جديد.

**Request:**
```json
{
  "name": "My Project",
  "description": "Project description",
  "framework": "Next.js",
  "language": "TypeScript"
}
```

### GET /api/projects/[id]
الحصول على تفاصيل مشروع محدد.

### PUT /api/projects/[id]
تحديث مشروع.

### DELETE /api/projects/[id]
حذف مشروع.

## الملفات

### GET /api/files?projectId=uuid
الحصول على ملفات المشروع.

### POST /api/files
إنشاء ملف أو مجلد جديد.

**Request:**
```json
{
  "projectId": "uuid",
  "name": "filename.ts",
  "type": "file",
  "content": "// code here",
  "language": "typescript"
}
```

### PUT /api/files/[id]
تحديث ملف.

### DELETE /api/files/[id]
حذف ملف.

## المهام

### GET /api/tasks?projectId=uuid
الحصول على مهام المشروع.

### POST /api/tasks
إنشاء مهمة جديدة.

**Request:**
```json
{
  "projectId": "uuid",
  "title": "Task title",
  "description": "Task description",
  "priority": "high",
  "dueDate": "2024-12-31T23:59:59Z"
}
```

### PUT /api/tasks/[id]
تحديث مهمة.

### DELETE /api/tasks/[id]
حذف مهمة.

## معالجة الأخطاء

جميع API responses تتبع الصيغة التالية:

**Success:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "error": "Error message"
}
```

### HTTP Status Codes
- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `429` - Too Many Requests
- `500` - Internal Server Error

## Rate Limiting

تم تفعيل Rate Limiting على جميع endpoints:
- **Login**: 5 محاولات لكل 15 دقيقة
- **API Endpoints**: 100 طلب لكل دقيقة
- **General**: 1000 طلب لكل ساعة

## الأمان

- جميع passwords يتم hash باستخدام SHA-256 (في الإنتاج استخدم bcrypt)
- جميع الجلسات يتم حفظها في قاعدة البيانات مع تتبع IP و User Agent
- جميع البيانات يتم التحقق منها باستخدام Zod schemas
- جميع العمليات الحساسة يتم تسجيلها في Logger

## استخدام الـ Cache

يتم caching النتائج التالية:
- بيانات المستخدمين: 5 دقائق
- بيانات المشاريع: 10 دقائق
- الملفات: 2 دقائق
