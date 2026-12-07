# 🍽️ بيت الكرم (Beit El Karam) - Full-Stack Architecture Guide
# بيت الكرم 🍽️
🔗 **الموقع المباشر:** https://beit-el-karam.vercel.app
"Full-stack restaurant website built by Eng. Abdelaziz Ghrainy."

مرحبًا بك في مشروع **بيت الكرم**!  
هذا الدليل مصمم خصيصاً للمبتدئين لشرح الهيكلية المعمارية (Architecture)، قواعد البيانات (Database Schema)، وتقسيم المجلدات وكيف تتواصل الأجزاء المختلفة للموقع معاً خطوة بخطوة وبطريقة مبسطة جداً.

---

## 📑 الفهرس (Table of Contents)
1. [نظرة عامة على المشروع (Project Overview)](#1-نظرة-عامة-على-المشروع-project-overview)
2. [الهيكل العام للمشروع (Full-Stack Architecture)](#2-الهيكل-العام-للمشروع-full-stack-architecture)
3. [اختيار التقنيات ولماذا اخترناها؟ (Tech Stack Decisions)](#3-اختيار-التقنيات-ولماذا-اخترناها-tech-stack-decisions)
4. [هيكل المجلدات (Folder Structure Breakdown)](#4-هيكل-المجلدات-folder-structure-breakdown)
5. [مخطط قاعدة البيانات (Database Schema Design)](#5-مخطط-قاعدة-البيانات-database-schema-design)
6. [تصميم الواجهة ودعم العربية والوضع الليلي (UI, RTL & Dark Mode)](#6-تصميم-الواجهة-ودعم-العربية-والوضع-الليلي-ui-rtl--dark-mode)
7. [خارطة الطريق للخطوات القادمة (Next Steps Roadmap)](#7-خارطة-الطريق-للخطوات-القادمة-next-steps-roadmap)

---

## 1. نظرة عامة على المشروع (Project Overview)

موقع **بيت الكرم (Beit El Karam)** هو منصة ويب متكاملة لمطعم مصري أصيل يقدم أشهى الأطباق (فطار مصري، كشري، مشويات، طواجن، حلويات، مشروبات).

### المميزات الأساسية:
- **واجهة عربية أولاً (Arabic-First) بالكامل من اليمين لليسار (RTL)** باستخدام خط عربي مميز (**Cairo** أو **Tajawal**).
- **تصميم مخصص للموبايل أولاً (Mobile-First)** لأن أكثر من 85% من عملاء المطاعم يطلبون الأكل عبر الهواتف الذكية.
- **الوضع الليلي والنهاري (Dark/Light Mode)**: يقرأ إعداد هاتف العميل تلقائياً، مع زر يدوي للتبديل وحفظ الاختيار في المتصفح.
- **بيانات التواصل المباشرة**:
  - الاتصال الهاتفي السريع: `tel:+201141857599` (01141857599).
  - زر محادثة واتساب مباشر: `https://wa.me/201141857599`.
  - العنوان وخريطة جوجل مدمجة: التجمع الخامس، شارع التسعين، القاهرة الجديدة.
- **قائمة الطعام (Menu)**: مقسمة لأقسام مع صور عالية الجودة والأسعار بالجنيه المصري (EGP).
- **سلة مشتريات وطلب أونلاين**: دعم خياري (توصيل للمنزل Delivery أو استلام من المطعم Pickup).
- **نظام حجز طاولات (Table Reservation)**.
- **تسجيل دخول ومصادقة (JWT Auth)** للعملاء والإدارة.
- **لوحة تحكم للإدارة (Admin Dashboard)**: إدارة الأصناف، ومتابعة الطلبات وتحديث حالاتها بالمصطلحات المصرية:
  - `جديد` (طلب جديد وصل)
  - `بيتحضر` (المطبخ يجهز الطلب)
  - `في الطريق` (مع الطيار/مندوب التوصيل)
  - `اتسلم` (تم استلام الطلب بنجاح)
  - `ملغي`

---

## 2. الهيكل العام للمشروع (Full-Stack Architecture)

المشروع مبني وفق معمارية **Client-Server Architecture** الكلاسيكية، وتتكون من 3 طبقات رئيسية:

```
+-------------------------------------------------------------+
|                العميل (Browser / Mobile)                    |
|       React + Vite Frontend (UI, State, Theme, RTL)         |
+------------------------------+------------------------------+
                               |
                               |  طلبات HTTP (JSON REST API)
                               v
+-------------------------------------------------------------+
|               الخادم الخلفي (Backend Server)                 |
|             Node.js + Express API + JWT Auth                |
+------------------------------+------------------------------+
                               |
                               |  استعلامات SQL (pg Pool)
                               v
+-------------------------------------------------------------+
|             قاعدة البيانات (Database Layer)                  |
|               PostgreSQL (Tables & Relations)               |
+-------------------------------------------------------------+
```

### كيف تتكامل الطبقات معاً؟ (Simple Explanation for Beginners):
1. **الواجهة الأمامية (Frontend - `/client`)**:  
   هو ما يراه المستخدم على شاشته. عندما يضغط العميل على "إضافة للكشري إلى السلة" ثم "تأكيد الطلب"، يقوم كود React بتجميع بيانات الطلب ويرسلها كرسالة خفية (HTTP Request) عبر الإنترنت بتنسيق JSON.
2. **الخادم الخلفي (Backend - `/server`)**:  
   هو "المطبخ الخلفي للموقع". يستقبل طلب العميل، ويتأكد من صحة البيانات (هل رقم الهاتف صحيح؟ هل الأسعار مطابقة؟)، وإذا كان كل شيء سليماً، يطلب من قاعدة البيانات تسجيل هذا الطلب.
3. **قاعدة البيانات (Database - PostgreSQL)**:  
   هي "الدفتر الرقمي الآمن". تحفظ بيانات المستخدمين، وقائمة الطعام، والطلبات، والحجوزات حتى لو تم إطفاء السيرفر وإعادة تشغيله.

---

## 3. اختيار التقنيات ولماذا اخترناها؟ (Tech Stack Decisions)

| التقنية | الدور | لماذا اخترناها؟ (تبسيط للمبتدئين) |
| :--- | :--- | :--- |
| **React (Vite)** | Frontend Framework | **Vite** هو البديل الأسرع والأحدث لأداة Create React App القديمة. يبدأ المشروع في ثوانٍ معدودة، ويوفر سرعة تحميل فائقة وتجربة تطوير مريحة للمبتدئ. |
| **Tailwind CSS** | Styling | يتيح تنسيق العناصر مباشرة، ويدعم الوضع الليلي (`dark:`) واللغة العربية (`rtl:`) بسهولة تامة بدون الحاجة لكتابة مئات أسطر CSS المعقدة. |
| **Node.js & Express** | Backend Framework | مبني على لغة JavaScript التي تتعلمها في Frontend، مما يعني أنك تكتب لغة واحدة (JS) في الواجهة والسيرفر معاً دون الحاجة لتعلم لغة جديدة كالـ Python أو PHP. |
| **PostgreSQL** | Database | قاعدة بيانات علائقية (Relational SQL) قوية جداً. الأطعمة والأقسام والطلبات وعناصر الطلب ترتبط ببعضها بعلاقات واضحة (Foreign Keys)، مما يضمن عدم وجود أخطاء في الأسعار أو فقدان لبيانات الفواتير. |
| **JWT (JSON Web Tokens)** | Authentication | وسيلة آمنة وعصرية لتسجيل الدخول بدون الحاجة لحفظ جلسة (Session) على السيرفر. المتصفح يحفظ الرمز المشفر ويرسله مع كل طلب للتأكد من هوية المستخدم أو هل هو مدير (Admin). |

---

## 4. هيكل المجلدات (Folder Structure Breakdown)

تم فصل المشروع بالكامل إلى مجلدين رئيسيين: `client` و `server`، بحيث يمكن تشغيل كل واحد منهما بشكل مستقل ونظيف:

```
new project/
├── client/                     # واجهة المستخدم (React + Vite)
│   ├── public/                 # الملفات العامة (أيقونات، صور ثابتة، Favicon)
│   ├── src/
│   │   ├── assets/             # الصور والخطوط المحلية والرسومات
│   │   ├── components/         # مكونات واجهة المستخدم القابلة لإعادة الاستخدام
│   │   │   ├── common/         # أزرار، شريط التنقل (Navbar)، الفوتر، زر الثيم
│   │   │   ├── menu/           # بطاقة الوجبة (MenuItemCard)، شريط الأقسام
│   │   │   ├── cart/           # درج السلة (CartDrawer)، عناصر السلة
│   │   │   ├── reservation/    # نموذج حجز الطاولة
│   │   │   └── admin/          # جداول لوحة التحكم وتحديث حالات الطلبات
│   │   ├── context/            # إدارة الحالة العامة (AuthContext, CartContext, ThemeContext)
│   │   ├── hooks/              # خطافات مخصصة (Custom Hooks) مثل useTheme, useCart
│   │   ├── pages/              # الصفحات الرئيسية (الرئيسية، المنيو، الحجز، الدخول، لوحة التحكم)
│   │   ├── services/           # دوال الاتصال بالسيرفر (API Calls بواسطة Axios أو Fetch)
│   │   ├── utils/              # دوال مساعدة (تنسيق الجنيه المصري، التواريخ)
│   │   ├── App.jsx             # موجه الصفحات (Routes Setup)
│   │   ├── main.jsx            # نقطة انطلاق التطبيق في المتصفح
│   │   └── index.css           # ملف التنسيقات الرئيسي وإعدادات الخط والوضع الليلي
│   ├── .env.example            # متغيرات بيئة الواجهة الأمامية
│   └── package.json
│
├── server/                     # الخادم وقواعد البيانات (Node.js + Express + Postgres)
│   ├── db/
│   │   ├── schema.sql          # كود إنشاء الجداول والقيود والفهارس
│   │   └── seed.sql            # الأقسام الـ 6 و 22 طبقاً مصرياً أصيلاً بأسعار واقعية
│   ├── src/
│   │   ├── config/             # إعدادات الاتصال بقاعدة البيانات والمتغيرات (db.js)
│   │   ├── controllers/        # المنطق البرمجي لكل عملية (Business Logic)
│   │   │   ├── authController.js        # تسجيل الدخول وإنشاء الحساب
│   │   │   ├── menuController.js        # جلب الأصناف وإضافتها وتعديلها
│   │   │   ├── orderController.js       # إنشاء الطلب وتغيير حالته
│   │   │   └── reservationController.js # تسجيل الحجوزات وإدارتها
│   │   ├── middlewares/        # الفلاتر الأمنية (التحقق من التوكن وصلاحيات المدير)
│   │   │   ├── authMiddleware.js        # حماية المسارات المسجلة
│   │   │   └── adminMiddleware.js       # حصر الوصول للمدير فقط
│   │   ├── routes/             # روابط السيرفر (API Endpoints)
│   │   │   ├── authRoutes.js            # /api/auth/*
│   │   │   ├── menuRoutes.js            # /api/menu/*
│   │   │   ├── orderRoutes.js           # /api/orders/*
│   │   │   └── reservationRoutes.js     # /api/reservations/*
│   │   ├── utils/              # دوال التشفير وتوليد الـ JWT
│   │   └── app.js              # إعداد خادم Express ودمج المسارات
│   ├── .env.example            # متغيرات بيئة السيرفر وقاعدة البيانات
│   └── package.json
│
└── README.md                   # دليل المشروع والمعمارية (هذا الملف)
```

---

## 5. مخطط قاعدة البيانات (Database Schema Design)

تم تصميم وتجهيز قاعدة البيانات في ملفين:
- [`server/db/schema.sql`](file:///c:/Users/Target/OneDrive%20-%20Lotus%20University%20in%20Minya/Desktop/new%20project/server/db/schema.sql) لإنشاء الجداول والقيود.
- [`server/db/seed.sql`](file:///c:/Users/Target/OneDrive%20-%20Lotus%20University%20in%20Minya/Desktop/new%20project/server/db/seed.sql) للبيانات التجريبية الأولية.

### الرسم التوضيحي للعلاقات (Entity Relationship):

```mermaid
erDiagram
    USERS ||--o{ ORDERS : "places"
    USERS ||--o{ RESERVATIONS : "books"
    CATEGORIES ||--|{ MENU_ITEMS : "contains"
    ORDERS ||--|{ ORDER_ITEMS : "includes"
    MENU_ITEMS ||--o{ ORDER_ITEMS : "ordered_in"

    USERS {
        int id PK
        string name
        string email UK
        string phone
        string password_hash
        string role "customer / admin"
        timestamp created_at
    }

    CATEGORIES {
        int id PK
        string name_ar
        string slug UK
        int display_order
    }

    MENU_ITEMS {
        int id PK
        int category_id FK
        string name_ar
        text description_ar
        decimal price
        string image_url
        boolean is_available
    }

    ORDERS {
        int id PK
        int user_id FK "nullable"
        string customer_name
        string customer_phone
        string order_type "delivery / pickup"
        text delivery_address
        decimal total_price
        string status "جديد / بيتحضر / في الطريق / اتسلم / ملغي"
        text notes
        timestamp created_at
    }

    ORDER_ITEMS {
        int id PK
        int order_id FK
        int menu_item_id FK
        int quantity
        decimal unit_price
        decimal subtotal
    }

    RESERVATIONS {
        int id PK
        int user_id FK "nullable"
        string customer_name
        string customer_phone
        date reservation_date
        time reservation_time
        int guest_count
        string status "معلق / مؤكد / مكتمل / ملغي"
        text special_requests
    }
```

### شرح الجداول للمبتدئ (Table by Table Explanation):

1. **جدول المستخدمين (`users`)**:
   - يحفظ بيانات العميل والمدير (الاسم، البريد، الهاتف، وكلمة المرور المشفرة بواسطة `bcrypt`).
   - حقل `role`: يحدد هل المستخدم زبون عادي (`customer`) أم مدير مطعم (`admin`).
2. **جدول الأقسام (`categories`)**:
   - يحتوي على الأقسام الـ 6 المطلوبة: (فطار مصري، كشري، مشويات، طواجن، حلويات، مشروبات).
   - حقل `display_order` لترتيب ظهورها في الموقع.
3. **جدول قائمة الوجبات (`menu_items`)**:
   - يحتوي على الاسم بالعربي، الوصف، رابط الصورة، والسعر بالجنيه المصري.
   - حقل `is_available`: يسمح للمدير بإخفاء طبق مؤقتاً إذا نفدت مكوناته في المطبخ دون حذفه.
4. **جدول الطلبات (`orders`)**:
   - يخزن الطلب ككل (اسم العميل، هاتفه، نوع الطلب: دليفري أو استلام، العنوان، والإجمالي).
   - حقل `status`: الحالات المصرية الشهيرة (`جديد`، `بيتحضر`، `في الطريق`، `اتسلم`).
5. **جدول عناصر الطلب (`order_items`)**:
   - **لماذا لم نضع الأصناف داخل جدول الطلبات مباشرة؟**  
     لأن الطلب الواحد قد يحتوي على 3 أطباق كشري و2 طاجن عكاوي. فصل الأصناف في جدول مستقل (العلاقة 1 إلى متعدد One-to-Many) هو المبدأ الأساسي لقواعد البيانات المنظمة.
   - نسجل `unit_price` وقت الشراء، حتى لو تغير سعر الطبق مستقبلاً في قائمة الطعام تظل فواتير الطلبات القديمة صحيحة وثابتة.
6. **جدول الحجوزات (`reservations`)**:
   - يسجل موعد حجز الطاولة، وتاريخها، وعدد الأفراد، والملاحظات الخاصة.

---

## 6. تصميم الواجهة ودعم العربية والوضع الليلي (UI, RTL & Dark Mode)

### أ. دعم اللغة العربية والـ RTL:
- في ملف `index.html`: سيتم ضبط `<html lang="ar" dir="rtl">`.
- استخدام خط **Cairo** من Google Fonts الذي يمنح قراءة مريحة وهوية مصرية دافئة.
- استخدام خصائص الاتجاهات المنطقية (Logical Properties) في Tailwind مثل `start`, `end`, `ms-`, `me-` لضمان محاذاة الأيقونات والأزرار بسلاسة من اليمين لليسار.

### ب. الوضع الليلي والنهاري (Theme Toggle Logic):
1. **الوضع الافتراضي**: يتحقق المتصفح من إعداد نظام تشغيل جهاز المستخدم:
   ```javascript
   window.matchMedia('(prefers-color-scheme: dark)').matches
   ```
2. **التبديل اليدوي**: زر في الهيدر (أيقونة شمس / قمر) يسمح للمستخدم بالتبديل بضغطة واحدة.
3. **الحفظ المستمر**: يتم حفظ الاختيار في `localStorage` حتى يظل محفوظاً عند إعادة فتح المتصفح.

### ج. التواصل والموقع الجغرافي:
- **الهاتف**: رابط مباشر `tel:+201141857599` يبدأ الاتصال بضغطة واحدة من الهاتف.
- **واتساب**: زر عائم أو في الهيدر ينقلك مباشرة للدردشة مع رقم المطعم `https://wa.me/201141857599` برسالة ترحيبية جاهزة.
- **الخريطة**: تضمين خريطة تفاعلية (Google Maps Embed) لموقع المطعم في شارع التسعين بالتجمع الخامس.

---

## 7. خارطة الطريق للخطوات القادمة (Next Steps Roadmap)

عندما تعطي الإشارة للبدء في كتابة الكود الفعلي، سنمشي خطوة بخطوة وفق هذا الترتيب:

1. **الخطوة 1 - إعداد بيئة العمل (Setup)**:
   - إنشاء تطبيق React باستخدام Vite وتثبيت Tailwind CSS وتفعيل خط Cairo ودعم RTL.
   - تهيئة خادم Express وربطه بقاعدة بيانات PostgreSQL.
2. **الخطوة 2 - بناء الـ Backend APIs**:
   - مسار المصادقة (Auth: Register, Login, JWT).
   - مسار قائمة الطعام (Menu: Get items, Add/Edit/Delete by Admin).
   - مسار الطلبات (Orders: Create, List, Update status).
   - مسار الحجوزات (Reservations: Create, View by Admin).
3. **الخطوة 3 - بناء واجهة المستخدم (Frontend UI)**:
   - رأس الصفحة (Header)، شريط التنقل، زر الوضع الليلي/النهاري، وأزرار التواصل المباشر.
   - صفحة المنيو مع الفلترة بالأقسام والبحث وسلة المشتريات التفاعلية.
   - نافذة إتمام الطلب واختيار التوصيل أو الاستلام.
   - نموذج حجز الطاولة الذكي.
4. **الخطوة 4 - بناء لوحة تحكم الإدارة (Admin Dashboard)**:
   - إدارة وجبات الطعام وتحديث الأسعار وتوفر الأصناف.
   - متابعة الطلبات الواردة لحظة بلحظة وتغيير الحالات (جديد -> بيتحضر -> في الطريق -> اتسلم).
   - متابعة وتأكيد حجوزات الطاولات.

---
**صُنع بكل كرم لـ بيت الكرم 🇪🇬**
