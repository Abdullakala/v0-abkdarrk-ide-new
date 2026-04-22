# تعليمات نشر Abkdarrk-IDE على Vercel

## المتطلبات الأساسية
- حساب Vercel مفعّل
- Git مثبت ومعدّ
- Project ID و Team ID محفوظ

## خطوات النشر

### 1. التحقق من التكوين
```bash
cd /vercel/share/v0-project
cat .vercel/project.json
```

يجب أن ترى:
```json
{
  "projectId":"prj_CO8gYDSrgMUDNviF4SSdwFwAwJbV",
  "orgId":"team_7N2tcdeA0TUBFyKL6RnYgXm9",
  "projectName":"abkdarrk-ide"
}
```

### 2. اختبار البناء محلياً
```bash
pnpm run build
```

يجب أن تقرأ:
```
✓ Compiled successfully in 5.1s
```

### 3. النشر على Vercel
```bash
# الطريقة الأولى: استخدام Vercel CLI مباشرة
vercel deploy --prod

# أو إذا كنت تريد Preview أولاً
vercel deploy
```

### 4. البديل: Push إلى GitHub
إذا كان المشروع مرتبطاً بـ GitHub:
```bash
git add .
git commit -m "Deploy Abkdarrk-IDE v1.0.0"
git push origin main
```

سيتم النشر تلقائياً عبر Vercel GitHub Integration.

## معلومات المشروع

- **Project Name:** abkdarrk-ide
- **Project ID:** prj_CO8gYDSrgMUDNviF4SSdwFwAwJbV
- **Team ID:** team_7N2tcdeA0TUBFyKL6RnYgXm9
- **Framework:** Next.js 16
- **Node Version:** 18.x

## رابط المشروع على Vercel
https://vercel.com/darrks-projects/abkdarrk-ide

## استكشاف الأخطاء

### خطأ: "Failed to get deployment URL"
- تأكد من أن `.vercel/project.json` يحتوي على بيانات صحيحة
- تأكد من اتصالك بالإنترنت
- جرّب: `vercel --scope team_7N2tcdeA0TUBFyKL6RnYgXm9 deploy --prod`

### خطأ: Build Failure
```bash
# امسح cache وأعد المحاولة
pnpm install
pnpm run build
```

### بطء في النشر
- تأكد من أن حجم node_modules صغير
- تحقق من سرعة الإنترنت
- استخدم `--prod` للنشر المباشر بدون preview

## التحقق من النشر

بعد النشر بنجاح:
1. افتح الرابط المعطى من Vercel
2. تحقق من أن الشعار يظهر بشكل صحيح
3. اختبر تبديل اللغة والمظهر
4. تأكد من عمل جميع الأيقونات

## الخطوات التالية

1. تفعيل Domain مخصص
2. إعداد SSL/TLS
3. تكوين Analytics
4. إعداد Monitoring
