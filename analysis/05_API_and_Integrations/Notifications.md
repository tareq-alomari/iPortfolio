# استراتيجية الإشعارات — Tareq Al-Omari Portfolio

> **النطاق:** مشروع Portfolio شخصي — لا حاجة لإشعارات SMS/WhatsApp/Push.  
> **التركيز:** إشعارات لوحة التحكم (Dashboard) + البريد الإلكتروني (مستقبلي).

---

## 1. الإشعارات داخل لوحة التحكم (In-Dashboard)

### 1.1 عداد الرسائل غير المقروءة

**المصدر:** `GET /api/messages/unread/count`  
**التكرار:** كل 30 ثانية (polling) أو عند فتح Dashboard.

```mermaid
sequenceDiagram
    participant Dashboard
    participant API as Express API
    participant DB as PostgreSQL

    Dashboard->>API: GET /api/messages/unread/count
    Note over Dashboard: setInterval 30s
    API->>DB: SELECT COUNT(*) FROM messages WHERE is_read = false
    DB-->>API: { count: 3 }
    API-->>Dashboard: { count: 3 }
    Dashboard->>Dashboard: تحديث شارة العداد (Badge)
```

**مكونات الواجهة:**

```
┌─────────────────────────────────────┐
│  Dashboard                          │
│  ┌──────────────────────────────┐   │
│  │ 💬 الرسائل         (3) 🔴   │   │
│  │                              │   │
│  │  • أحمد محمد  - مرحباً...   │   │
│  │  • سارة علي   - استفسار...  │   │
│  │  • خالد عمر   - تعاون...    │   │
│  └──────────────────────────────┘   │
└─────────────────────────────────────┘
```

- العداد يظهر في شريط التنقل (Navbar) بجانب رابط "الرسائل".
- اللون الأحمر للعداد + عدد غير مقروء.
- يختفي العداد عندما يكون `count === 0`.

### 1.2 حالة القراءة

| الحالة | اللون | الأيقونة | الإجراء |
|--------|-------|----------|---------|
| غير مقروءة | خلفية زرقاء فاتحة | ● (دائرة زرقاء) | `PUT /:id/read` ← إزالة التمييز |
| مقروءة | عادية | — | لا شيء |

### 1.3 الإشعارات اللحظية (Toast)

**عند نجاح/failure عمليات CRUD في لوحة التحكم:**

| العملية | نوع الـ Toast | الرسالة | المدة |
|---------|---------------|---------|-------|
| إنشاء مشروع/مشاركة | نجاح (أخضر) | "تم الإنشاء بنجاح ✅" | 3s |
| تحديث مشروع/مشاركة | نجاح (أخضر) | "تم التحديث بنجاح ✅" | 3s |
| حذف مشروع/مشاركة | نجاح (أخضر) | "تم الحذف بنجاح ✅" | 3s |
| رفع ملف | نجاح (أخضر) | "تم رفع الملف بنجاح" | 3s |
| خطأ في العملية | خطأ (أحمر) | "حدث خطأ: {message}" | 5s |
| تغيير كلمة المرور | نجاح (أخضر) | "تم تغيير كلمة المرور" | 3s |

```mermaid
sequenceDiagram
    participant Admin
    participant Dashboard
    participant API
    participant DB

    Admin->>Dashboard: الضغط على "حذف المشروع"
    Dashboard->>API: DELETE /api/projects/5
    API->>DB: DELETE FROM projects WHERE id = 5
    DB-->>API: { message: "Project deleted" }
    API-->>Dashboard: 200 { message: "Project deleted" }
    Dashboard->>Admin: 🟢 Toast "تم الحذف بنجاح" (3s)
    Dashboard->>Admin: تحديث قائمة المشاريع
```

**هيكل مكون Toast (React):**

```jsx
// مكون Toast المقترح (Frontend)
<Toast
  type="success"    // success | error | info
  message="تم الحذف بنجاح"
  duration={3000}
  onClose={() => {}}
/>
```

---

## 2. الإشعارات البريدية (مستقبلي)

### 2.1 إشعار برسالة جديدة

عند إرسال زائر لنموذج الاتصال:

```mermaid
sequenceDiagram
    participant Visitor
    participant API as Express API
    participant DB as PostgreSQL
    participant Email as Resend/SendGrid
    participant Admin

    Visitor->>API: POST /api/messages { name, email, message }
    API->>DB: INSERT INTO messages ...
    DB-->>API: { id: 1, ... }
    
    par إشعار البريد (async)
        API->>Email: sendContactNotification(data)
        Email-->>Admin: 📧 "رسالة جديدة من {name}"
    and استجابة للزائر
        API-->>Visitor: 201 { id: 1, message: "..." }
    end

    Note over API: Fire & forget — لا ينتظر API<br/>اكتمال إرسال البريد
    Admin->>API: GET /api/messages/unread/count
    API-->>Admin: { count: +1 }
```

### 2.2 قالب البريد الإلكتروني

```
┌──────────────────────────────────────┐
│  📬 رسالة جديدة من موقعك الشخصي      │
│                                      │
│  ┌──────────────────────────────────┐│
│  │  المرسل:  أحمد محمد              │
│  │  البريد:  ahmed@example.com      │
│  │  الموضوع: استفسار عن مشروع       │
│  │  التاريخ: 3 يوليو 2026           │
│  │  ──────────────────────────────  ││
│  │  "مرحباً، لدي استفسار بخصوص     ││
│  │   مشروع المطعم الذي في محفظتك،  ││
│  │   هل يمكننا مناقشة التعاون؟"    ││
│  └──────────────────────────────────┘│
│                                      │
│  [الرد على البريد] [عرض في لوحة    │
│   التحكم]                            │
│                                      │
│  — فريق Tareq Al-Omari Portfolio     │
└──────────────────────────────────────┘
```

### 2.3 دالة الإشعار (Backend)

```javascript
// services/notifications.js (مستقبلي)
const emailService = require('./email');

exports.notifyNewMessage = async (message) => {
  try {
    if (process.env.EMAIL_ENABLED === 'true') {
      await emailService.sendContactNotification(message);
    }
  } catch (err) {
    console.error('Failed to send email notification:', err.message);
    // لا رمي الخطأ — الإشعار غير حرجي
  }
};
```

استدعاؤها في `messageController.create`:

```javascript
// messageController.js (بعد res.status(201).json(...))
notifyNewMessage(result.rows[0]); // no await — fire & forget
```

---

## 3. قنوات غير مطلوبة

| القناة | السبب |
|--------|-------|
| SMS | مشروع Portfolio شخصي — لا حاجة لإشعارات فورية على الجوال |
| WhatsApp | تكلفة إضافية بدون فائدة حقيقية للمشروع |
| Push Notifications | المستخدمون لا يتوقعون إشعارات متصفح من موقع محفظة |
| Slack/Discord | لا يوجد فريق — مشروع فردي |

---

## 4. تدفق الإشعارات الكامل

```mermaid
flowchart TD
    A[زائر يرسل رسالة] --> B{POST /api/messages}
    B --> C[(حفظ في PostgreSQL)]
    C --> D[إرجاع 201 للزائر]
    C --> E{EMAIL_ENABLED?}
    E -->|نعم| F[إرسال بريد للمسؤول]
    E -->|لا| G[تسجيل في console.log]
    
    H[مسؤول يفتح Dashboard] --> I[GET /unread/count]
    I --> J[(استعلام الرسائل غير المقروءة)]
    J --> K[تحديث عداد الـ Navbar]
    
    L[مسؤول يضغط على رسالة] --> M[PUT /:id/read]
    M --> N[تحديث is_read = true]
    N --> O[إزالة التمييز البصري]
    O --> P[تحديث العداد -1]
    
    Q[مسؤول ينفذ CRUD] --> R{نجاح؟}
    R -->|نعم| S[Toast أخضر + تحديث القائمة]
    R -->|لا| T[Toast أحمر + رسالة الخطأ]
```

---

## 5. هيكل جدول الإشعارات (مستقبلي)

إذا احتجنا جدول إشعارات داخلي بدلاً من البريد المباشر:

```sql
CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  type VARCHAR(50) NOT NULL,        -- 'new_message', 'error', 'system'
  title VARCHAR(255),
  message TEXT,
  is_read BOOLEAN DEFAULT false,
  related_id INTEGER,               -- message_id / project_id إلخ
  created_at TIMESTAMP DEFAULT NOW()
);
```

**نقاط النهاية المقترحة:**

| الطريقة | المسار | الوصف |
|---------|--------|-------|
| `GET` | `/api/notifications` | جلب الإشعارات (Auth) |
| `GET` | `/api/notifications/unread/count` | عدد غير المقروء (Auth) |
| `PUT` | `/api/notifications/:id/read` | تعيين كمقروء (Auth) |

> ملاحظة: هذا الجدول غير موجود حاليًا — تمت إضافته كخيار مستقبلي إذا استُبدل البريد كليًا بلوحة تحكم داخلية.

---

## 6. جدول المقارنة

| الخاصية | الحالة الحالية | الحالة المستقبلية |
|---------|---------------|-------------------|
| عداد الرسائل Dashboard | 🟢 موجود (Polling 30s) | إضافة WebSocket (Socket.IO) |
| Toast CRUD | 🟢 موجود | تحسين الرسائل + أيقونات |
| إشعار بريدي جديد | 🔴 غير مفعل | Resend API |
| SMS/WhatsApp | ❌ غير مطلوب | — |
| Push Notification | ❌ غير مطلوب | — |
| إشعارات داخلية (جدول) | ❌ غير موجود | اختياري |
| صوت الإشعار | ❌ غير مطلوب | — |

---

## 7. تحسين مستقبلي — WebSocket (Socket.IO)

لإشعارات لحظية بدلاً من polling كل 30 ثانية:

```javascript
// server-side (مستقبلي)
const io = require('socket.io')(server);

io.on('connection', (socket) => {
  socket.join('admin-room');
});

// عند وصول رسالة جديدة
io.to('admin-room').emit('new-message', { count: 5 });
```

```javascript
// client-side
const socket = io();
socket.on('new-message', (data) => {
  setUnreadCount(data.count);
  showToast(`📩 رسالة جديدة! (${data.count} غير مقروءة)`);
});
```

**التكلفة:** لا تكلفة إضافية — Socket.IO مفتوح المصدر ومجاني.  
**الأولوية:** منخفضة — Polling الحالي كافٍ لعدد زوار portfolio.
