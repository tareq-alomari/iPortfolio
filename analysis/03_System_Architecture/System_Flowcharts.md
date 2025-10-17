# 03 - خرائط تدفق النظام (System Flowcharts)

## ملخص

توثق هذه الوثيقة تدفقات البيانات والعمليات في نظام Portfolio طارق العمري باستخدام مخططات Mermaid. تشمل: مخطط سياق (DFD Level 0)، مخطط العمليات الرئيسية (DFD Level 1)، وخرائط تدفق تفصيلية للعمليات الأساسية.

---

## DFD المستوى 0 - مخطط السياق (Context Diagram)

```mermaid
graph TB
    subgraph "النظام الخارجي"
        V["زائر الموقع<br/>Visitor"]
        A["المشرف<br/>Admin"]
    end

    subgraph "نظام Portfolio"
        S["نظام طارق العمري<br/>Tareq Al-Omari Portfolio System"]
    end

    V -->|"تصفح المشاريع، المدونة<br/>إرسال رسائل الاتصال"| S
    S -->|"صفحات HTML/JSON<br/>تأكيد الإرسال"| V

    A -->|"تسجيل دخول JWT<br/>إدارة المحتوى (CRUD)<br/>رفع الملفات<br/>قراءة الرسائل"| S
    S -->|"لوحة التحكم<br/>إحصائيات<br/>قوائم البيانات"| A

    S -->|"استعلامات SQL"| DB[("قاعدة بيانات<br/>PostgreSQL")]
    DB -->|"نتائج استعلامات"| S

    S -->|"حفظ ملفات"| FS[("نظام الملفات<br/>uploads/")]
    FS -->|"قراءة ملفات"| S
```

---

## DFD المستوى 1 - العمليات الأساسية (Core Processes)

```mermaid
graph TB
    subgraph "الجهات الخارجية"
        V["زائر"]
        A["مشرف"]
    end

    subgraph "العمليات الرئيسية"
        BROWSE["1.0 تصفح المعرض<br/>Browse Portfolio"]
        SEARCH["2.0 بحث<br/>Search"]
        CONTACT["3.0 التواصل<br/>Contact"]
        ADMIN["4.0 إدارة المحتوى<br/>Admin CRUD"]
        AUTH["5.0 المصادقة<br/>Authentication"]
    end

    subgraph "مخازن البيانات"
        DB[("PostgreSQL<br/>8 جداول")]
        FS[("ملفات الرفع<br/>uploads/")]
    end

    V -->|"GET /"| BROWSE
    V -->|"GET /projects"| BROWSE
    V -->|"GET /blog"| BROWSE
    V -->|"GET /skills"| BROWSE
    V -->|"GET /api/..."| BROWSE

    V -->|"GET /search"| SEARCH
    SEARCH --> DB

    V -->|"POST /api/messages"| CONTACT
    CONTACT --> DB

    A -->|"POST /api/auth/login"| AUTH
    AUTH --> DB
    A -->|"JWT Token"| ADMIN

    ADMIN -->|"CRUD Projects"| DB
    ADMIN -->|"CRUD Blog"| DB
    ADMIN -->|"CRUD Skills"| DB
    ADMIN -->|"CRUD Settings"| DB
    ADMIN -->|"Read Messages"| DB
    ADMIN -->|"Upload Files"| FS

    BROWSE --> DB
    BROWSE --> FS
```

---

## خريطة تدفق تسجيل المستخدم والدخول (User Registration & Login Flow)

```mermaid
flowchart TD
    START(["بداية"]) --> LOGIN_PAGE["فتح صفحة /admin/login"]
    LOGIN_PAGE --> FORM["إدخال البريد الإلكتروني<br/>وكلمة المرور"]
    FORM --> VALIDATE_CLIENT["تحقق مبدئي (Frontend)"]
    VALIDATE_CLIENT --> CLIENT_OK{"الحقول<br/>صحيحة؟"}
    CLIENT_OK -->|"لا"| ERROR_CLIENT["عرض رسالة خطأ<br/>بالعربية"]
    ERROR_CLIENT --> FORM
    CLIENT_OK -->|"نعم"| API_CALL["POST /api/auth/login<br/>{ email, password }"]
    API_CALL --> VALIDATE_SERVER["تحقق الخادم<br/>express-validator"]
    VALIDATE_SERVER --> VALID_OK{"البيانات<br/>صحيحة؟"}
    VALID_OK -->|"لا"| ERROR_400["400 Bad Request"]
    ERROR_400 --> FORM
    VALID_OK -->|"نعم"| FIND_USER["البحث عن المستخدم<br/>في جدول users"]
    FIND_USER --> USER_EXISTS{"المستخدم<br/>موجود؟"}
    USER_EXISTS -->|"لا"| ERROR_401["401 Unauthorized<br/>'بيانات الدخول غير صحيحة'"]
    ERROR_401 --> FORM
    USER_EXISTS -->|"نعم"| COMPARE_PASSWORD["مقارنة كلمة المرور<br/>bcrypt.compare"]
    COMPARE_PASSWORD --> PASSWORD_OK{"كلمة المرور<br/>صحيحة؟"}
    PASSWORD_OK -->|"لا"| ERROR_401
    PASSWORD_OK -->|"نعم"| GENERATE_JWT["توليد JWT Token<br/>{ id, email, role }<br/>صلاحية: 24 ساعة"]
    GENERATE_JWT --> SEND_TOKEN["إرسال الرد:<br/>{ token, user: { name, email } }"]
    SEND_TOKEN --> STORE_TOKEN["تخزين التوكن<br/>في localStorage"]
    STORE_TOKEN --> REDIRECT["توجيه إلى<br/>لوحة التحكم"]
    REDIRECT --> END(["نهاية"]);
```

---

## خريطة تدفق دورة حياة المشروع (Project CRUD Lifecycle)

```mermaid
flowchart TD
    subgraph "إنشاء"
        A1["المشرف يضغط<br/>'إضافة مشروع جديد'"]
        A2["فتح نموذج الإضافة<br/>(title_en, title_ar, slug, ...)"]
        A3["تعبئة البيانات"]
        A4["POST /api/projects<br/>مع JWT في Header"]
        A5["التحقق من صحة<br/>الحقول الإلزامية"]
        A5 --> A5a{"العناوين<br/>موجودة؟"}
        A5a -->|"لا"| A5b["إرجاع 400<br/>مع رسالة خطأ"]
        A5b --> A2
        A5a -->|"نعم"| A6["INSERT INTO projects<br/>status = 'draft'"]
        A6 --> A7["إرجاع 201<br/>{ id, slug }"]
        A7 --> A8["إعادة توجيه إلى<br/>قائمة المشاريع"]
    end

    subgraph "عرض وتحرير"
        B1["المشرف يختار مشروعاً<br/>من القائمة"]
        B2["GET /api/projects/:slug"]
        B3["تعبئة النموذج بالبيانات<br/>الحالية"]
        B4["تعديل الحقول"]
        B5["PUT /api/projects/:id<br/>مع JWT"]
        B6["UPDATE projects SET ...<br/>WHERE id = $1"]
        B6 --> B7["إرجاع 200<br/>المشروع المحدّث"]
    end

    subgraph "نشر"
        C1["تغيير status<br/>من draft → published"]
        C1 --> C2["PUT /api/projects/:id<br/>{ status: 'published' }"]
        C2 --> C3["UPDATE projects<br/>SET status = 'published'"]
        C3 --> C4["المشروع يظهر<br/>في الموقع العام"]
    end

    subgraph "حذف"
        D1["المشرف يضغط<br/>'حذف المشروع'"]
        D2["تأكيد الحذف<br/>(confirm dialog)"]
        D2 --> D2a{"متأكد؟"}
        D2a -->|"لا"| D2b["إلغاء"]
        D2a -->|"نعم"| D3["DELETE FROM projects<br/>WHERE id = $1<br/>(CASCADE يحذف الصور)"]
        D3 --> D4["إرجاع 200<br/>حذف الملفات من uploads/"]
        D4 --> D5["تحديث القائمة"]
    end

    subgraph "إعادة ترتيب"
        E1["تغيير display_order<br/>عبر سحب وإفلات"]
        E1 --> E2["PUT /api/projects/reorder/batch<br/>{ orders: [{id, order}] }"]
        E2 --> E3["UPDATE projects<br/>SET display_order = $1<br/>WHERE id = $2"]
        E3 --> E4["إرجاع 200"]
    end

    A1 --> A2
    A3 --> A4
    A4 --> A5
    A5a --> A6
    A8 --> B1
    B1 --> B2
    B2 --> B3
    B4 --> B5
    B5 --> B6
    A6 --> C1
    B1 --> D1
    B1 --> E1
```

---

## خريطة تدفق نشر مقال في المدونة (Blog Publishing Pipeline)

```mermaid
flowchart LR
    subgraph "مرحلة التحرير"
        A["المشرف يفتح<br/>محرر المقالات"]
        B["كتابة العنوان<br/>(عربي + إنجليزي)"]
        C["كتابة المحتوى<br/>(عربي + إنجليزي)"]
        D["إضافة الصورة<br/>(cover_image)"]
        E["إضافة الوسوم<br/>(tags كـ JSONB)"]
        F["حفظ كمسودة<br/>(published = false)"]
    end

    subgraph "مرحلة المراجعة"
        G["معاينة المقال<br/>(Preview)"]
        H["تعديلات<br/>نهائية"]
    end

    subgraph "مرحلة النشر"
        I["الضغط على<br/>'نشر'"]
        J["PUT /api/blog/:id<br/>{ published: true, published_at: now }"]
        K["UPDATE blog_posts<br/>SET published = true<br/>published_at = NOW()"]
        L["المقال يظهر<br/>في الموقع العام"]
        M["المقال يظهر في<br/>RSS/SEO Sitemap"]
    end

    subgraph "مرحلة ما بعد النشر"
        N["تحديث المقال<br/>(edit)"]
        O["إلغاء النشر<br/>(unpublish)"]
        P["حذف المقال"]
    end

    A --> B
    A --> C
    A --> D
    A --> E
    B --> F
    C --> F
    D --> F
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
    K --> M
    L --> N
    L --> O
    L --> P
```

---

## خريطة تدفق دورة حياة رسالة الاتصال (Contact Message Lifecycle)

```mermaid
flowchart TD
    START(["زائر يفتح صفحة الاتصال"]) --> FORM["نموذج الاتصال<br/>الاسم، البريد، الموضوع، الرسالة"]
    FORM --> CLIENT_VALID["التحقق من صحة<br/>المدخلات (Frontend)"]
    CLIENT_VALID --> CLIENT_OK{"صالح؟"}
    CLIENT_OK -->|"لا"| CLIENT_ERR["عرض رسالة خطأ<br/>باللغة العربية"]
    CLIENT_ERR --> FORM
    CLIENT_OK -->|"نعم"| SUBMIT["POST /api/messages<br/>{ name, email, subject, message }"]
    SUBMIT --> SERVER_VALID["التحقق من صحة<br/>الخادم (express-validator)"]
    SERVER_VALID --> SERVER_OK{"name && email<br/>(isEmail) && message?"}
    SERVER_OK -->|"لا"| VALID_ERR["400 Bad Request<br/>رسالة خطأ"]
    VALID_ERR --> FORM
    SERVER_OK -->|"نعم"| INSERT["INSERT INTO messages<br/>(name, email, subject, message, is_read=false)"]
    INSERT --> SUCCESS["201 Created<br/>{ message: 'تم إرسال رسالتك بنجاح' }"]
    SUCCESS --> CONFIRM["عرض تأكيد للزائر<br/>'شكراً لتواصلك معي'"]
    CONFIRM --> END_VISITOR(["نهاية رحلة الزائر"])

    ADMIN_VIEW["المشرف يفتح<br/>صندوق الوارد"] --> FETCH["GET /api/messages<br/>مع JWT"]
    FETCH --> DB_FETCH["SELECT * FROM messages<br/>ORDER BY created_at DESC"]
    DB_FETCH --> LIST["عرض قائمة الرسائل<br/>(غير المقروءة أولاً)"]
    LIST --> OPEN["فتح رسالة"]
    OPEN --> MARK_READ["PUT /api/messages/:id/read"]
    MARK_READ --> DB_READ["UPDATE messages<br/>SET is_read = true"]
    DB_READ --> ACTIONS["خيارات المشرف"]
    ACTIONS --> DELETE_MSG["حذف الرسالة"]
    ACTIONS --> REPLY_OUTSIDE["الرد خارجياً<br/>(بريد إلكتروني)"]
    ACTIONS --> MARK_REPLIED["تحديد replied = true<br/>(اختياري)"]
    DELETE_MSG --> DB_DELETE["DELETE FROM messages<br/>WHERE id = $1"]
```
