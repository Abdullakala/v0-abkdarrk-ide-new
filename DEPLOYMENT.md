# 🚀 دليل النشر على Vercel

## الخطوة 1: إعداد GitHub Repository (اختياري)

```bash
# تهيئة repo
git init
git add .
git commit -m "Initial commit: v0 Web IDE"

# إضافة remote (استبدل YOUR_USERNAME و YOUR_REPO)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

## الخطوة 2: النشر على Vercel

### الطريقة 1: عبر Vercel Dashboard (الأسهل)

1. اذهب إلى [vercel.com](https://vercel.com)
2. اضغط على "New Project"
3. اختر "Import Git Repository"
4. اختر repository من GitHub
5. اضغط "Deploy"

### الطريقة 2: عبر Vercel CLI

```bash
# تثبيت Vercel CLI (إن لم يكن مثبت)
npm install -g vercel

# النشر
vercel

# للإنتاج
vercel --prod
```

## الخطوة 3: إعدادات المشروع على Vercel

### متغيرات البيئة (Environment Variables)
في Vercel Dashboard > Settings > Environment Variables أضف:

```
NEXT_PUBLIC_IDE_THEME=dark
NEXT_PUBLIC_IDE_LANGUAGE=en
NODE_ENV=production
```

### Build Settings
تحقق من:
- **Build Command**: `next build` ✅
- **Output Directory**: `.next` ✅
- **Install Command**: `pnpm install` ✅

## الخطوة 4: Domain Custom (اختياري)

1. اذهب إلى Settings > Domains
2. أضف domain مخصص
3. حدّث DNS settings عند provider
4. انتظر التحديث (عادة بضع دقائق)

## المراقبة والتحديث

### مراقبة الأداء
- Vercel Analytics: يتم تفعيله تلقائياً
- Edge Metrics: عرض سرعة الاستجابة
- Deployments: سجل جميع النشرات

### التحديثات
```bash
# تحديث local
git pull origin main

# Push تحديثات
git add .
git commit -m "Update: description"
git push origin main

# Vercel سينشر تلقائياً!
```

## استكشاف الأخطاء

### Build Failed
```bash
# جرّب build محلي أولاً
pnpm run build

# تحقق من package.json
pnpm install

# شاهد logs على Vercel
```

### Slow Performance
- تحقق من Lighthouse score
- راجع analytics على Vercel
- استخدم Edge Functions إن أمكن

### صفحة بيضاء
```bash
# تحقق من browser console (F12)
# اعرض logs على Vercel
# جرب Hard Refresh (Ctrl+Shift+R)
```

## أوامر مفيدة

```bash
# عرض current deployment
vercel ls

# حذف deployment
vercel remove

# عرض logs
vercel logs

# إعادة تشغيل build
vercel rebuild
```

## معلومات النشر

```
Framework: Next.js 16
Runtime: Node.js 18
Regions: Auto-selected
SSL: تلقائي
CDN: Vercel Edge Network
Uptime: 99.95%
```

## الأمان

### Best Practices
- ✅ استخدم environment variables للـ secrets
- ✅ فعّل 2FA على Vercel account
- ✅ حدّث dependencies بشكل دوري
- ✅ استخدم Vercel's DDoS protection

### Monitoring Security
- تفعيل Security Headers (تلقائي)
- HSTS enabled (تلقائي)
- CSP configured (تلقائي)

## النتائج المتوقعة

بعد النشر ستحصل على:
- ✅ URL عام مثل: `https://v0-ide.vercel.app`
- ✅ HTTPS/SSL مجاني
- ✅ CDN عالمي سريع
- ✅ Automatic deployments
- ✅ Preview deployments لـ PRs

## الدعم والمساعدة

- Vercel Docs: https://vercel.com/docs
- Support: https://vercel.com/support
- Community: https://vercel.com/community

---

**تم! مشروعك الآن يعمل على Vercel وجاهز للعالم! 🌍**
