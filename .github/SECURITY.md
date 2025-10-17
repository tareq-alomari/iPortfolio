# سياسة الأمان

## الإبلاغ عن ثغرات الأمان

نحن نأخذ أمان مشروع Alomari Portfolio على محمل الجد. إذا اكتشفت ثغرة أمنية، يرجى الإبلاغ عنها بطريقة مسؤولة.

### كيفية الإبلاغ

يرجى **عدم** الإبلاغ عن ثغرات الأمان عبر GitHub Issues العامة. بدلاً من ذلك، يرجى:

1. **إرسال بريد إلكتروني مباشر** إلى: `tareq.software.developer@gmail.com`
2. **استخدام عنوان الموضوع**: `[SECURITY] وصف مختصر للثغرة`
3. **تضمين التفاصيل التالية**:
   - وصف مفصل للثغرة
   - خطوات إعادة الإنتاج
   - التأثير المحتمل
   - أي اقتراحات للإصلاح

### ما نتوقعه منك

- **لا تشارك** الثغرة علناً حتى يتم إصلاحها
- **امنحنا وقتاً** معقولاً للاستجابة (عادة 48-72 ساعة)
- **كن مفيداً** في وصف المشكلة واقتراح الحلول

### ما يمكنك توقعه منا

- **استجابة سريعة** (عادة خلال 24-48 ساعة)
- **تحديثات منتظمة** حول حالة الإصلاح
- **اعتراف** بمساهمتك في تقرير الأمان (إذا رغبت)

## أنواع الثغرات التي نهتم بها

### عالية الأولوية
- تسريب كلمات المرور أو البيانات الحساسة
- ثغرات SQL Injection
- ثغرات XSS (Cross-Site Scripting)
- ثغرات CSRF (Cross-Site Request Forgery)
- ثغرات المصادقة والتفويض
- ثغرات رفع الملفات

### متوسطة الأولوية
- ثغرات المعلومات الحساسة
- ثغرات Rate Limiting
- ثغرات التحقق من صحة البيانات
- ثغرات إدارة الجلسات

### منخفضة الأولوية
- تحسينات الأمان العامة
- تحسينات في Headers الأمان
- تحسينات في Logging

## مكافآت الأمان

نقدر مساهماتك في أمان المشروع! للمساهمات المؤثرة:

- **شكر خاص** في ملف CONTRIBUTORS.md
- **إشارة** في ملاحظات الإصدار
- **تقييم** إيجابي في ملفات المشروع

## إرشادات الأمان للمطورين

### أفضل الممارسات

1. **تشفير كلمات المرور**
   ```javascript
   const bcrypt = require('bcryptjs');
   const hashedPassword = await bcrypt.hash(password, 12);
   ```

2. **التحقق من صحة البيانات**
   ```javascript
   const { body, validationResult } = require('express-validator');
   // استخدام express-validator للتحقق من المدخلات
   ```

3. **حماية من XSS**
   ```javascript
   const xss = require('xss');
   const cleanInput = xss(userInput);
   ```

4. **Rate Limiting**
   ```javascript
   const rateLimit = require('express-rate-limit');
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100 // limit each IP to 100 requests per windowMs
   });
   ```

5. **Headers الأمان**
   ```javascript
   const helmet = require('helmet');
   app.use(helmet());
   ```

### فحص الأمان

قبل كل commit، تأكد من:

- [ ] لا توجد كلمات مرور أو مفاتيح API في الكود
- [ ] تم التحقق من جميع المدخلات
- [ ] تم تطبيق مبادئ الأمان الأساسية
- [ ] تم تشغيل الاختبارات الأمنية
- [ ] تم مراجعة الكود من ناحية الأمان

### أدوات الأمان المقترحة

- **ESLint Security Plugin**: `npm install --save-dev eslint-plugin-security`
- **Snyk**: `npm install -g snyk && snyk test`
- **npm audit**: `npm audit`
- **OWASP ZAP**: للاختبار التلقائي

## تحديثات الأمان

سيتم نشر تحديثات الأمان في:

- **GitHub Releases** مع تسمية `security`
- **ملف CHANGELOG.md** في قسم الأمان
- **إشعارات** للمطورين المسجلين

## جهات الاتصال

- **البريد الإلكتروني الأمني**: `tareq.software.developer@gmail.com`
- **GitHub Security Advisories**: [رابط المشروع]/security/advisories
- **المطور الرئيسي**: Tareq Al-Omari

## شكر وتقدير

نشكر جميع الباحثين الأمنيين الذين يساعدون في الحفاظ على أمان هذا المشروع:

- [قائمة الباحثين الأمنيين]

---

**آخر تحديث**: 15 يناير 2024