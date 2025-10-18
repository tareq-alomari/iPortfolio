# 🚀 دليل التثبيت السريع - Alomari Portfolio

## 📋 المتطلبات الأساسية

- **Node.js** (v14 أو أحدث)
- **MongoDB** (v4.4 أو أحدث)
- **npm** أو **yarn**

## ⚡ التثبيت السريع

### 1. استخراج الملفات
```bash
# استخرج ملف alomari-portfolio-complete.zip
unzip alomari-portfolio-complete.zip
cd alomari-portfolio-complete
```

### 2. تثبيت التبعيات
```bash
npm install
```

### 3. إعداد متغيرات البيئة
```bash
# نسخ ملف البيئة
cp .env.example .env

# تعديل ملف .env بالقيم المناسبة
nano .env
```

### 4. تشغيل MongoDB
```bash
# على Windows
mongod

# على macOS
brew services start mongodb-community

# على Linux
sudo systemctl start mongod
```

### 5. تشغيل المشروع
```bash
# وضع التطوير
npm run dev

# أو وضع الإنتاج
npm start
```

## 🌐 الوصول للموقع

- **الموقع الرئيسي**: http://localhost:3000
- **لوحة التحكم**: http://localhost:3000/admin
- **API Health Check**: http://localhost:3000/api/health

## 🔧 إعدادات مهمة

### ملف .env
```env
# قاعدة البيانات
MONGODB_URI=mongodb://localhost:27017/alomari_portfolio

# JWT Secret (غيّر هذا في الإنتاج)
JWT_SECRET=your_super_secret_jwt_key_here

# البريد الإلكتروني
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Cloudinary (اختياري)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# DeepSeek AI (اختياري)
DEEPSEEK_API_KEY=your_deepseek_api_key
```

## 🐳 تشغيل مع Docker

```bash
# تشغيل جميع الخدمات
docker-compose up -d

# عرض السجلات
docker-compose logs -f

# إيقاف الخدمات
docker-compose down
```

## 🧪 تشغيل الاختبارات

```bash
# تشغيل جميع الاختبارات
npm test

# تشغيل الاختبارات مع التغطية
npm run test:coverage

# تشغيل الاختبارات في وضع المراقبة
npm run test:watch
```

## 🔍 فحص الكود

```bash
# فحص ESLint
npm run lint

# إصلاح مشاكل ESLint
npm run lint:fix
```

## 📊 الحساب الافتراضي للمدير

بعد تشغيل المشروع لأول مرة، سيتم إنشاء حساب مدير افتراضي:

- **البريد الإلكتروني**: admin@alomari.developer.com
- **كلمة المرور**: admin123

⚠️ **مهم**: غيّر كلمة المرور فوراً في الإنتاج!

## 🚨 استكشاف الأخطاء

### خطأ: Cannot find module
```bash
# تأكد من تثبيت التبعيات
npm install

# مسح cache
npm cache clean --force
```

### خطأ: MongoDB connection failed
```bash
# تأكد من تشغيل MongoDB
mongod --version

# تشغيل MongoDB
mongod
```

### خطأ: Port already in use
```bash
# غيّر المنفذ في ملف .env
PORT=3001
```

## 📞 الدعم

إذا واجهت أي مشاكل:

1. راجع [README.md](README.md) للتفاصيل الكاملة
2. راجع [CONTRIBUTING.md](CONTRIBUTING.md) للمساهمة
3. افتح issue على GitHub
4. تواصل معنا: tareq.software.developer@gmail.com

## 🎉 تهانينا!

لقد نجحت في تثبيت مشروع Alomari Portfolio! 

الآن يمكنك:
- ✅ تصفح الموقع على http://localhost:3000
- ✅ الوصول للوحة التحكم على http://localhost:3000/admin
- ✅ إنشاء مقالات جديدة
- ✅ إدارة المشاريع
- ✅ تخصيص الموقع حسب احتياجاتك

**استمتع بالتطوير! 🚀**