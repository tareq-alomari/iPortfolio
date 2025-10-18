# 🚀 التشغيل السريع - Alomari Portfolio

## ⚡ خطوات سريعة

### 1. تثبيت التبعيات الأساسية فقط
```bash
npm install express mongoose bcryptjs jsonwebtoken cors dotenv multer nodemailer express-validator helmet express-rate-limit cloudinary slugify moment axios nodemon
```

### 2. إعداد ملف البيئة
```bash
# نسخ ملف البيئة المبسط
cp .env-simple .env
```

### 3. تشغيل MongoDB
```bash
# تأكد من تشغيل MongoDB
mongod
```

### 4. تشغيل الخادم المبسط
```bash
# استخدم الخادم المبسط
node server-simple.js
```

## 🌐 اختبار الموقع

- **الموقع الرئيسي**: http://localhost:3000
- **اختبار API**: http://localhost:3000/api/test
- **فحص الصحة**: http://localhost:3000/api/health

## 🔧 إذا واجهت مشاكل

### خطأ: Cannot find module
```bash
# تثبيت التبعيات المطلوبة فقط
npm install express mongoose cors dotenv
```

### خطأ: MongoDB connection failed
```bash
# تأكد من تشغيل MongoDB
mongod --version
# أو استخدم MongoDB Atlas
```

### خطأ: Port already in use
```bash
# غيّر المنفذ
PORT=3001 node server-simple.js
```

## 📝 ملاحظات

- هذا هو إصدار مبسط للتشغيل السريع
- للوظائف الكاملة، استخدم `server.js` مع جميع التبعيات
- راجع `INSTALLATION.md` للدليل الكامل

## 🎉 تهانينا!

الموقع يعمل الآن! يمكنك البدء في التطوير والتخصيص.