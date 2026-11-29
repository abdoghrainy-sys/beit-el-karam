# 🚀 دليل نشر وتشغيل مشروع "بيت الكرم" على السحابة (Deployment Guide)

مرحباً بك! هذا الدليل مصمم خصيصاً ليأخذك خطوة بخطوة لنشر مشروع **بيت الكرم (Beit El Karam)** مجاناً على أفضل المنصات السحابية الحديثة:

```
[قاعدة البيانات: Neon PostgreSQL] 
           ▲
           │ استعلامات SQL عبر SSL
           ▼
[الخادم الخلفي: Render Web Service] (Express API)
           ▲
           │ طلبات JSON REST API (CORS مقيد حصرياً)
           ▼
[الواجهة الأمامية: Vercel] (React + Vite)
```

---

## 📋 الفهرس
1. [نظرة عامة والمنصات المستخدمة](#1-نظرة-عامة-والمنصات-المستخدمة)
2. [قائمة بجميع متغيرات البيئة (Environment Variables)](#2-قائمة-بجميع-متغيرات-البيئة-environment-variables)
3. [الخطوة الأولى: إعداد قاعدة البيانات على Neon](#الخطوة-الأولى-إعداد-قاعدة-البيانات-على-neon)
4. [الخطوة الثانية: نشر الخادم الخلفي (Backend) على Render](#الخطوة-الثانية-نشر-الخادم-الخلفي-backend-على-render)
5. [الخطوة الثالثة: نشر الواجهة الأمامية (Frontend) على Vercel](#الخطوة-الثالثة-نشر-الواجهة-الأمامية-frontend-على-vercel)
6. [الخطوة الرابعة: ربط النطاقات وتفعيل أمان CORS النهائي](#الخطوة-الرابعة-ربط-النطاقات-وتفعيل-أمان-cors-النهائي)
7. [حل المشاكل الشائعة للمبتدئين (Troubleshooting)](#حل-المشاكل-الشائعة-للمبتدئين-troubleshooting)

---

## 1. نظرة عامة والمنصات المستخدمة

| المكون | المنصة | الرابط | لماذا اخترناها؟ |
| :--- | :--- | :--- | :--- |
| **قاعدة البيانات (Database)** | **Neon** | [neon.tech](https://neon.tech) | خادم PostgreSQL سحابي مجاني وسريع جداً مع محرر SQL مباشر ودعم SSL تلقائي. |
| **الخادم الخلفي (Backend)** | **Render** | [render.com](https://render.com) | يدعم تشغيل تطبيقات Node.js و Express بكل سهولة مع شهادات SSL مجانية وتحديث تلقائي عند عمل Git Push. |
| **الواجهة الأمامية (Frontend)** | **Vercel** | [vercel.com](https://vercel.com) | المنصة الأفضل عالمياً لنشر تطبيقات React و Vite بسرعة فائقة وشبكة CDN عالمية. |

---

## 2. قائمة بجميع متغيرات البيئة (Environment Variables)

### أ. المتغيرات المطلوبة على منصة Render (الخادم الخلفي):

| اسم المتغير | الوصف | مثال لقيمة الإنتاج |
| :--- | :--- | :--- |
| `NODE_ENV` | وضع التشغيل | `production` |
| `PORT` | المنفذ الداخلي في Render | `10000` (أو اتركه فارغاً وسيضبطه Render تلقائياً) |
| `DATABASE_URL` | رابط اتصال قاعدة بيانات Neon | `postgresql://user:pass@ep-xyz.us-east-2.aws.neon.tech/neondb?sslmode=require` |
| `JWT_SECRET` | مفتاح تشفير التوكن (سلسلة عشوائية قوية) | `random_32_characters_secret_key_here_secure` |
| `JWT_EXPIRES_IN` | مدة صلاحية تسجيل الدخول | `7d` |
| `CLIENT_URL` | رابط موقعك على Vercel (بدون سلاش نهائي) | `https://beit-el-karam.vercel.app` |
| `AUTO_FALLBACK_MEMORY_DB` | إيقاف المحرك التجريبي في الإنتاج | `false` |

> ⚠️ **ملاحظة أمنية هامة**: سياسة **CORS** في السيرفر مضبوطة بحيث **ترفض أي موقع غريب** وتقبل فقط الطلبات القادمة من الرابط المحدد في `CLIENT_URL`.

---

### ب. المتغيرات المطلوبة على منصة Vercel (الواجهة الأمامية):

| اسم المتغير | الوصف | مثال لقيمة الإنتاج |
| :--- | :--- | :--- |
| `VITE_API_URL` | رابط الـ API على Render متبوعاً بـ `/api` | `https://beit-el-karam-api.onrender.com/api` |
| `VITE_RESTAURANT_PHONE` | رقم هاتف المطعم | `01141857599` |
| `VITE_RESTAURANT_TEL` | رابط الاتصال الفوري | `tel:+201141857599` |
| `VITE_WHATSAPP_URL` | رابط واتساب المباشر | `https://wa.me/201141857599` |
| `VITE_RESTAURANT_ADDRESS` | عنوان الفرع | `التجمع الخامس، شارع التسعين، القاهرة الجديدة` |

---

## الخطوة الأولى: إعداد قاعدة البيانات على Neon

1. قم بإنشاء حساب مجاني على موقع [Neon.tech](https://neon.tech).
2. اضغط على **"New Project"**:
   - الاسم: `beit-el-karam`
   - المنطقة (Region): اختر الأقرب لمصر (مثل `Frankfurt (eu-central-1)`).
   - اضغط **"Create Project"**.
3. ستظهر لك نافذة تحتوي على **Connection Details**:
   - اختر **Node.js** أو **Parameters**.
   - انسخ رابط الـ **Connection String** بالكامل (يبدأ بـ `postgresql://...` وينتهي بـ `?sslmode=require`).
   - احفظ هذا الرابط لأننا سنضعه في Render تحت اسم `DATABASE_URL`.
4. إنشاء الجداول وتعبئة الأكلات المصرية:
   - في لوحة تحكم Neon، افتح قائمة **"SQL Editor"** من الشريط الجانبي.
   - افتح ملف [`server/db/schema.sql`](file:///c:/Users/Target/OneDrive%20-%20Lotus%20University%20in%20Minya/Desktop/new%20project/server/db/schema.sql) وانسخ محتواه والصقه في محرر Neon واضغط **Run**. (سيتم إنشاء الجداول الـ 6).
   - افتح ملف [`server/db/seed.sql`](file:///c:/Users/Target/OneDrive%20-%20Lotus%20University%20in%20Minya/Desktop/new%20project/server/db/seed.sql) وانسخ محتواه والصقه في المحرر واضغط **Run**. (سيتم إدراج الأقسام الستة والـ 22 أكلة مصرية والمستخدمين التجريبيين).

---

## الخطوة الثانية: نشر الخادم الخلفي (Backend) على Render

1. ارفع كود المشروع إلى مستودعك على **GitHub** (تأكد أن مجلد `node_modules` وملفات `.env` مستثناة تلقائياً عبر `.gitignore`).
2. أنشئ حساباً مجانياً على [Render.com](https://render.com).
3. اضغط على زر **"New +"** واختر **"Web Service"**.
4. اربط مستودع الـ GitHub الخاص بك واختره.
5. املأ بيانات الخدمة كالتالي:
   - **Name**: `beit-el-karam-api`
   - **Region**: نفس منطقة قاعدة البيانات (مثلاً `Frankfurt`).
   - **Root Directory**: اكتب: `server`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
6. في قسم **"Environment Variables"** اضغط **"Add Environment Variable"** وأضف:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = *(الصق رابط اتصال Neon الذي نسخته في الخطوة الأولى)*
   - `JWT_SECRET` = *(اكتب أي نص عشوائي قوي مثل: `BeitElKaram_Jwt_Secret_Prod_2026_Secure!`)*
   - `JWT_EXPIRES_IN` = `7d`
   - `AUTO_FALLBACK_MEMORY_DB` = `false`
   - `CLIENT_URL` = `https://temporary.com` *(سنعدله بعد قليل برابط Vercel الحقيقي)*
7. اضغط **"Create Web Service"**.
8. انتظر دقيقتين حتى يكتمل البناء وتظهر رسالة:  
   `==> Your service is live 🎉`
9. انسخ رابط موقع السيرفر من أعلى الصفحة (مثال: `https://beit-el-karam-api.onrender.com`).
10. اختبر الرابط في المتصفح بفتح:  
    `https://beit-el-karam-api.onrender.com/api/health`  
    وستحصل على رد: `{"status":"ok", "restaurant":"بيت الكرم (Beit El Karam)"}`.

---

## الخطوة الثالثة: نشر الواجهة الأمامية (Frontend) على Vercel

1. أنشئ حساباً مجانياً على [Vercel.com](https://vercel.com).
2. اضغط على **"Add New..."** ثم **"Project"**.
3. اختر مستودع الـ GitHub نفسه واضغط **"Import"**.
4. في صفحة إعدادات المشروع (Configure Project):
   - **Framework Preset**: سيختاره Vercel تلقائياً: `Vite`.
   - **Root Directory**: اضغط **Edit** واختر مجلد: `client` ثم اضغط Continue.
   - **Build and Output Settings**: اتركها كما هي (`npm run build` و `dist`).
5. افتح قسم **"Environment Variables"** وأضف:
   - `VITE_API_URL` = `https://beit-el-karam-api.onrender.com/api`  
     *(ضع رابط السيرفر الخاص بك على Render متبوعاً بـ `/api` بدون سلاش نهائي)*
   - `VITE_RESTAURANT_PHONE` = `01141857599`
   - `VITE_RESTAURANT_TEL` = `tel:+201141857599`
   - `VITE_WHATSAPP_URL` = `https://wa.me/201141857599`
   - `VITE_RESTAURANT_ADDRESS` = `التجمع الخامس، شارع التسعين، القاهرة الجديدة`
6. اضغط **"Deploy"**.
7. بعد حوالي 30 ثانية سيكتمل النشر وتظهر شاشة الاحتفال مع رابط موقعك الحي (مثال: `https://beit-el-karam.vercel.app`).

---

## الخطوة الرابعة: ربط النطاقات وتفعيل أمان CORS النهائي

الآن نربط الواجهة بالسيرفر ونقفل أمان الـ CORS:
1. انسخ رابط موقعك الذي حصلت عليه من Vercel (مثال: `https://beit-el-karam.vercel.app`).
2. اذهب إلى لوحة تحكم **Render** -> خدمة `beit-el-karam-api` -> صفحة **Environment**.
3. عدّل قيمة المتغير `CLIENT_URL` وضع رابط الـ Vercel الخاص بك.
4. اضغط **"Save Changes"**.
5. سيقوم Render تلقائياً بإعادة تشغيل السيرفر مع حصر قبول الاتصالات على موقعك فقط!

---

## 🔍 فحص الـ SEO ومشاركة الروابط

تم تجهيز ملف [`client/index.html`](file:///c:/Users/Target/OneDrive%20-%20Lotus%20University%20in%20Minya/Desktop/new%20project/client/index.html) بجميع معايير الـ SEO ومحركات البحث ومواقع التواصل:
- **العنوان ووصف جوجل**: باللغة العربية مع الكلمات المفتاحية لمطاعم التجمع الخامس والقاهرة الجديدة.
- **معاينة واتساب وفيسبوك (Open Graph)**: عند مشاركة رابط الموقع على واتساب أو فيسبوك، ستظهر صورة الأكلات المصرية الشهية مع العنوان المصري الجذاب.
- **أيقونة الفافيكون الفخارية (Favicon)**: تم تصميم أيقونة فكتوريا مخصصة في [`client/public/favicon.svg`](file:///c:/Users/Target/OneDrive%20-%20Lotus%20University%20in%20Minya/Desktop/new%20project/client/public/favicon.svg) تظهر بجوار عنوان المتصفح.

---

## حل المشاكل الشائعة للمبتدئين (Troubleshooting)

### 1. خطأ CORS Error في المتصفح:
- **السبب**: وجود اختلاف بين الرابط في المتصفح والمتغير `CLIENT_URL` في Render (مثلاً وجود سلاش إضافي في النهاية مثل `https://app.vercel.app/` أو استخدام `http` بدلاً من `https`).
- **الحل**: تأكد أن `CLIENT_URL` في Render يطابق تماماً رابط Vercel بدون سلاش في آخره.

### 2. أول طلب يستغرق حوالي 40 ثانية:
- **السبب**: الخطة المجانية على Render تقوم بإراحة السيرفر (Spin down) إذا لم يزره أحد لمدة 15 دقيقة لتوفير الموارد.
- **الحل**: هذا طبيعي تماماً في الاستضافة المجانية، وبمجرد أول زيارة يستيقظ السيرفر ويعمل بسرعة فائقة لبقية اليوم.

### 3. خطأ في شهادة SSL مع Neon (`no pg_hba.conf entry`):
- **السبب**: عدم تفعيل الـ SSL في كود الاتصال.
- **الحل**: تم حل هذه المشكلة تلقائياً في ملف `server/src/config/db.js` بإضافة `{ ssl: { rejectUnauthorized: false } }` عند استشعار اتصال Neon السحابي.

---
**صُنع بكل كرم لـ بيت الكرم 🇪🇬 جاهز للنشر بنجاح!**
