# 🌟 Alomari Portfolio - موقع شخصي احترافي متكامل

موقع شخصي احترافي متكامل مع نظام إدارة محتوى متقدم، مدونة تفاعلية، وإدارة شاملة للمشاريع.

## 🚀 الميزات الرئيسية

### 🔐 نظام المصادقة المتقدم
- ✅ تسجيل الدخول وإنشاء الحساب
- ✅ تأكيد البريد الإلكتروني
- ✅ إعادة تعيين كلمة المرور
- ✅ حماية من هجمات Brute Force
- ✅ نظام أدوار متقدم (مستخدم، مشرف، مدير)

### 📝 نظام المدونة المتكامل
- ✅ إنشاء وإدارة المقالات
- ✅ فئات المدونة مع الألوان والأيقونات
- ✅ نظام البحث والتصفية المتقدم
- ✅ إحصائيات المشاهدة والإعجاب
- ✅ نظام التعليقات التفاعلي
- ✅ مشاركة المقالات على وسائل التواصل

### 💼 إدارة المشاريع
- ✅ عرض المشاريع مع التصنيف
- ✅ معرض صور متقدم
- ✅ روابط المشاريع (Live, GitHub, Demo)
- ✅ إحصائيات التفاعل
- ✅ نظام الإعجاب والمشاركة

### 💬 نظام التعليقات والتقييمات
- ✅ تعليقات على المقالات والمشاريع
- ✅ نظام الردود على التعليقات
- ✅ إعجاب التعليقات
- ✅ إدارة التعليقات (موافقة/رفض)
- ✅ تثبيت التعليقات المهمة

### 🔔 نظام الإشعارات
- ✅ إشعارات فورية للتفاعلات
- ✅ إشعارات البريد الإلكتروني
- ✅ إدارة الإشعارات للمستخدمين
- ✅ عداد الإشعارات غير المقروءة
- ✅ تنظيف تلقائي للإشعارات المنتهية

### 📧 إدارة الرسائل
- ✅ استقبال الرسائل من نموذج الاتصال
- ✅ الرد على الرسائل من لوحة التحكم
- ✅ تصنيف الرسائل حسب النوع والأولوية
- ✅ تعيين الرسائل للمديرين
- ✅ إحصائيات الرسائل المتقدمة
- ✅ البريد التلقائي للردود

### 🎛️ لوحة تحكم الإدارة
- ✅ لوحة تحكم شاملة مع الإحصائيات
- ✅ رسوم بيانية تفاعلية
- ✅ إدارة المستخدمين والأدوار
- ✅ إدارة المحتوى (مقالات، مشاريع)
- ✅ إدارة التعليقات والرسائل
- ✅ إعدادات النظام المتقدمة

### 🎨 التصميم المتقدم
- ✅ تصميم متجاوب لجميع الأجهزة
- ✅ نظام متعدد اللغات (عربي/إنجليزي)
- ✅ الوضع الداكن/الفاتح
- ✅ تأثيرات بصرية متقدمة
- ✅ واجهة مستخدم حديثة وجذابة

### 🤖 الذكاء الاصطناعي
- ✅ محادثة تفاعلية مع DeepSeek AI
- ✅ اقتراحات المحتوى للمديرين
- ✅ تحسين SEO تلقائي

## 🛠️ التقنيات المستخدمة

### Backend
- **Node.js** - بيئة تشغيل JavaScript
- **Express.js** - إطار عمل الويب
- **MongoDB** - قاعدة البيانات
- **Mongoose** - ODM لـ MongoDB
- **JWT** - المصادقة
- **bcryptjs** - تشفير كلمات المرور
- **Cloudinary** - إدارة الصور
- **Nodemailer** - إرسال البريد الإلكتروني

### Frontend
- **HTML5** - هيكل الصفحات
- **CSS3** - التصميم
- **JavaScript (ES6+)** - التفاعل
- **Bootstrap 5** - إطار التصميم
- **Font Awesome** - الأيقونات
- **AOS** - تأثيرات الحركة
- **Chart.js** - الرسوم البيانية

### الأمان
- **Helmet** - حماية HTTP headers
- **CORS** - إدارة الطلبات المتقاطعة
- **Rate Limiting** - حماية من الهجمات
- **Express Validator** - التحقق من البيانات
- **bcrypt** - تشفير كلمات المرور

## 📁 هيكل المشروع

```
/workspace/
├── 📄 package.json                 # إعدادات المشروع
├── 📄 server.js                    # الخادم الرئيسي
├── 📄 .env.example                 # متغيرات البيئة
├── 📁 models/                      # نماذج قاعدة البيانات
│   ├── User.js
│   ├── Blog.js
│   ├── BlogCategory.js
│   ├── Project.js
│   ├── Comment.js
│   ├── Message.js
│   └── Notification.js
├── 📁 routes/                      # مسارات API
│   ├── auth.js
│   ├── users.js
│   ├── blog.js
│   ├── projects.js
│   ├── comments.js
│   ├── messages.js
│   ├── notifications.js
│   ├── admin.js
│   └── ai.js
├── 📁 middleware/                  # وسائط الأمان
│   └── auth.js
├── 📁 utils/                       # خدمات مساعدة
│   ├── emailService.js
│   └── cloudinaryService.js
├── 📁 templates/emails/            # قوالب البريد
│   ├── emailVerification.html
│   ├── passwordReset.html
│   └── contactAutoReply.html
└── 📁 public/                      # الملفات العامة
    ├── 📄 index.html              # الصفحة الرئيسية
    ├── 📄 blog.html               # صفحة المدونة
    ├── 📄 blog-detail.html        # تفاصيل المقال
    ├── 📄 project-detail.html     # تفاصيل المشروع
    ├── 📁 admin/                  # لوحة التحكم
    │   └── index.html
    └── 📁 assets/                 # الأصول الثابتة
        ├── css/
        ├── js/
        └── vendor/
```

## 🚀 التثبيت والتشغيل

### 1. متطلبات النظام
- Node.js (v14 أو أحدث)
- MongoDB (v4.4 أو أحدث)
- npm أو yarn

### 2. تثبيت التبعيات
```bash
npm install
```

### 3. إعداد متغيرات البيئة
```bash
cp .env.example .env
```

قم بتعديل ملف `.env` مع القيم المناسبة:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/alomari_portfolio

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# DeepSeek AI
DEEPSEEK_API_KEY=your_deepseek_api_key
```

### 4. تشغيل المشروع
```bash
# وضع التطوير
npm run dev

# وضع الإنتاج
npm start
```

### 5. الوصول للموقع
- الموقع الرئيسي: `http://localhost:3000`
- لوحة التحكم: `http://localhost:3000/admin`

## 📊 API Endpoints

### المصادقة
- `POST /api/auth/register` - إنشاء حساب جديد
- `POST /api/auth/login` - تسجيل الدخول
- `POST /api/auth/forgot-password` - نسيان كلمة المرور
- `POST /api/auth/reset-password` - إعادة تعيين كلمة المرور
- `GET /api/auth/me` - الحصول على بيانات المستخدم

### المدونة
- `GET /api/blog` - الحصول على المقالات
- `GET /api/blog/:slug` - الحصول على مقال محدد
- `POST /api/blog` - إنشاء مقال (مدير)
- `PUT /api/blog/:id` - تحديث مقال (مدير)
- `DELETE /api/blog/:id` - حذف مقال (مدير)

### المشاريع
- `GET /api/projects` - الحصول على المشاريع
- `GET /api/projects/:slug` - الحصول على مشروع محدد
- `POST /api/projects` - إنشاء مشروع (مدير)
- `PUT /api/projects/:id` - تحديث مشروع (مدير)
- `DELETE /api/projects/:id` - حذف مشروع (مدير)

### التعليقات
- `GET /api/comments/:targetType/:targetId` - الحصول على التعليقات
- `POST /api/comments` - إضافة تعليق
- `PUT /api/comments/:id` - تحديث تعليق
- `DELETE /api/comments/:id` - حذف تعليق

### الرسائل
- `POST /api/messages` - إرسال رسالة
- `GET /api/messages` - الحصول على الرسائل (مدير)
- `PUT /api/messages/:id/read` - تحديد الرسالة كمقروءة
- `POST /api/messages/:id/reply` - الرد على الرسالة

### الإشعارات
- `GET /api/notifications` - الحصول على الإشعارات
- `PUT /api/notifications/:id/read` - تحديد الإشعار كمقروء
- `DELETE /api/notifications/:id` - حذف إشعار

## 🔧 التخصيص

### إضافة فئة جديدة للمدونة
```javascript
// في لوحة التحكم أو عبر API
POST /api/admin/blog-categories
{
  "name": "التقنيات الجديدة",
  "description": "مقالات عن أحدث التقنيات",
  "color": "#ff6b6b",
  "icon": "fas fa-rocket"
}
```

### إضافة مشروع جديد
```javascript
POST /api/projects
{
  "title": "اسم المشروع",
  "description": "وصف المشروع",
  "category": "web",
  "technologies": ["React", "Node.js", "MongoDB"],
  "links": {
    "live": "https://example.com",
    "github": "https://github.com/username/project"
  }
}
```

## 🛡️ الأمان

### حماية البيانات
- تشفير كلمات المرور باستخدام bcrypt
- حماية من SQL Injection
- Rate Limiting للطلبات
- التحقق من صحة البيانات

### حماية API
- JWT للمصادقة
- CORS للطلبات المتقاطعة
- Helmet لحماية HTTP headers
- التحقق من الصلاحيات

## 📈 الأداء

### تحسين الصور
- ضغط تلقائي للصور
- تحويل إلى WebP
- Lazy Loading
- CDN مع Cloudinary

### تحسين قاعدة البيانات
- فهرسة الاستعلامات
- تجميع البيانات
- Cache للاستعلامات المتكررة

## 🚀 النشر

### Heroku
```bash
# إضافة متغيرات البيئة
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_jwt_secret

# نشر المشروع
git push heroku main
```

### Vercel
```bash
# تثبيت Vercel CLI
npm i -g vercel

# نشر المشروع
vercel
```

## 🤝 المساهمة

1. Fork المشروع
2. إنشاء فرع للميزة الجديدة (`git checkout -b feature/AmazingFeature`)
3. Commit التغييرات (`git commit -m 'Add some AmazingFeature'`)
4. Push للفرع (`git push origin feature/AmazingFeature`)
5. فتح Pull Request

## 📝 الترخيص

هذا المشروع مرخص تحت رخصة MIT - راجع ملف [LICENSE](LICENSE) للتفاصيل.

## 📞 التواصل

- **الموقع**: [www.alomari.developer.com](https://www.alomari.developer.com)
- **البريد الإلكتروني**: tareq.software.developer@gmail.com
- **الهاتف**: +967 715299909
- **GitHub**: [@tareq-alomari](https://github.com/tareq-alomari)

## 🙏 شكر وتقدير

- [Bootstrap](https://getbootstrap.com/) - إطار التصميم
- [Font Awesome](https://fontawesome.com/) - الأيقونات
- [Chart.js](https://www.chartjs.org/) - الرسوم البيانية
- [Cloudinary](https://cloudinary.com/) - إدارة الصور
- [DeepSeek](https://www.deepseek.com/) - الذكاء الاصطناعي

---

**تم التطوير بواسطة طارق العمري** 🚀