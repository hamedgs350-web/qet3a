# قِطعة — دليل النشر خطوة بخطوة

## وش جاهز الحين
- ✅ قاعدة بيانات كاملة (المستخدمين، الإعلانات، التصنيفات) — ملف `supabase/schema.sql`
- ✅ نظام تسجيل عبر واتساب (بدون كتابة رقم يدوي) — `pages/api/auth/`
- ✅ استقبال رسائل واتساب الحقيقية (Webhook) — `pages/api/webhook/whatsapp.js`
- ✅ API كامل للإعلانات (عرض، إضافة، حذف، فلترة) — `pages/api/listings/`
- ✅ صفحة رئيسية تربط كل شي مع بعض — `pages/index.js`

## الخطوات المتبقية عشان يصير الموقع حي على الإنترنت

### 1) إنشاء قاعدة البيانات (Supabase)
1. روح [supabase.com](https://supabase.com) وسجّل حساب مجاني
2. أنشئ مشروع جديد
3. من القائمة الجانبية: SQL Editor → New query
4. انسخ محتوى ملف `supabase/schema.sql` كامل والصقه واضغط Run
5. من Project Settings → API، انسخ: Project URL، anon public key، service_role key

### 2) رفع الكود لـ GitHub
1. أنشئ حساب على [github.com](https://github.com) إذا ما عندك
2. أنشئ مستودع (Repository) جديد باسم `qet3a`
3. ارفع كل ملفات هذا المجلد له

### 3) النشر على Vercel
1. روح [vercel.com](https://vercel.com) وسجّل دخول بحساب GitHub
2. اضغط "Add New Project" واختر مستودع qet3a
3. قبل الضغط على Deploy، افتح قسم "Environment Variables" وأضف كل المتغيرات
   الموجودة بملف `.env.example` بقيمها الحقيقية (من Supabase وواتساب)
4. اضغط Deploy

### 4) ربط رابط الويبهوك بواتساب
1. بعد ما ينشر موقعك، بيديك Vercel رابط زي: `https://qet3a.vercel.app`
2. روح للوحة تطبيق واتساب (developers.facebook.com) → WhatsApp → Configuration
3. بخانة Webhook، حط: `https://qet3a.vercel.app/api/webhook/whatsapp`
4. بخانة Verify Token، حط نفس القيمة اللي كتبتها بـ `WHATSAPP_VERIFY_TOKEN`
5. اضغط Verify and Save
6. فعّل الاشتراك بحدث "messages"

### 5) اختبار حقيقي
افتح موقعك، اضغط "تسجيل / دخول"، وجرب الرحلة كاملة برقمك الحقيقي.

---

## بنية المشروع
```
qet3a-app/
├── supabase/schema.sql          → قاعدة البيانات
├── lib/supabase.js              → الاتصال بقاعدة البيانات
├── lib/whatsapp.js               → أدوات واتساب المساعدة
├── pages/index.js                → الصفحة الرئيسية
├── pages/api/auth/                → تسجيل الدخول
├── pages/api/webhook/whatsapp.js → استقبال رسائل واتساب
└── pages/api/listings/            → إدارة الإعلانات
```

## الأشياء اللي لسا ما بنيناها (المرحلة الجاية)
- تصميم الصفحات بشكل كامل (زي النموذج التفاعلي اللي شفته بالمحادثة)
- رفع الصور الفعلي لـ Supabase Storage مع التصغير التلقائي
- لوحة تحكم الإدارة (الموافقة على الإعلانات، تفعيل المميزات)
- صفحة "إعلاناتي" وحذف الإعلان
- الحذف التلقائي بعد 3 أشهر (يحتاج مهمة مجدولة/Cron على Vercel)
