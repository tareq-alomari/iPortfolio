# الصيانة والتشغيل (Maintenance & Operations)

> **آخر تحديث:** يوليو 2026  
> **الهدف:** الحفاظ على استقرار وأمان وأداء الموقع

---

## 1. نظرة عامة على مسؤوليات الصيانة

```mermaid
pie title توزيع وقت الصيانة
    "مراقبة الأداء" : 25
    "تحديثات الأمان" : 20
    "تحديث المحتوى" : 20
    "إدارة قاعدة البيانات" : 15
    "تحديث الاعتماديات" : 10
    "نسخ احتياطية" : 10
```

---

## 2. جدول الصيانة الدورية

| الدورية | المهام | المسؤول | الأولوية |
|---------|--------|---------|----------|
| **يومياً** | فحص رسائل التواصل، مراجعة سجلات الأخطاء | المطور | 🔴 عالية |
| **أسبوعياً** | مراجعة سجلات API، فحص حجم DB، تحديث المحتوى | المطور | 🟡 متوسطة |
| **شهرياً** | `npm audit fix`، نسخ احتياطي لقاعدة البيانات، تحديث المشاريع | المطور | 🟡 متوسطة |
| **ربع سنوي** | تحديث جميع الاعتماديات، تدقيق الأداء، تحديث المحتوى | المطور | 🟢 منخفضة |

---

## 3. المهام اليومية (Daily Tasks)

### 3.1 فحص رسائل التواصل

```bash
# التحقق من API
curl https://api.tareqalomari.dev/api/messages?limit=5
```

أو عبر لوحة التحكم: `https://tareqalomari.dev/admin/messages`

**ما الذي تبحث عنه:**
- ✅ رسائل جديدة تحتاج رد
- ❌ رسائل سبام — احذفها فوراً
- ⚠️ محتوى غير لائق — احجب المستخدم

### 3.2 مراجعة سجلات الأخطاء

```bash
# Vercel Logs
vercel logs tareqalomari.dev

# Railway Logs
railway logs --service portfolio-backend

# أو عبر لوحات التحكم:
# Vercel Dashboard → Analytics → Logs
# Railway Dashboard → Deployments → آخر نشر → Logs
```

**الأنماط التي تستدعي القلق:**
- زيادة مفاجئة في أخطاء 500
- أخطاء اتصال متكررة بقاعدة البيانات
- طلبات مشبوهة (هجمات SQL injection, XSS)
- استهلاك عالي للذاكرة

### 3.3 قائمة الفحص اليومي

```markdown
- [ ] الموقع يعمل على https://tareqalomari.dev
- [ ] API يعمل على https://api.tareqalomari.dev/api/health
- [ ] SSL شهادة سارية (Cloudflare)
- [ ] لا توجد رسائل جديدة غير مقروءة
- [ ] لا توجد أخطاء 500 في السجلات
- [ ] سرعة التحميل مقبولة (اختبار سريع)
```

---

## 4. المهام الأسبوعية (Weekly Tasks)

### 4.1 مراجعة سجلات API

```bash
# تحليل سجلات Railway (آخر 7 أيام)
railway logs --service portfolio-backend --tail 1000 | grep "ERROR"
railway logs --service portfolio-backend --tail 1000 | grep "401"
railway logs --service portfolio-backend --tail 1000 | grep "429"  # Rate limit
```

### 4.2 فحص حجم قاعدة البيانات

```sql
-- الاتصال بقاعدة البيانات والإحصاءات
SELECT
  table_schema || '.' || table_name AS table_name,
  pg_size_pretty(pg_total_relation_size(quote_ident(table_schema) || '.' || quote_ident(table_name))) AS size,
  (SELECT count(*) FROM information_schema.columns WHERE table_schema = t.table_schema AND table_name = t.table_name) AS columns,
  (SELECT n_live_tup FROM pg_stat_user_tables WHERE relname = t.table_name) AS estimated_rows
FROM information_schema.tables t
WHERE table_schema NOT IN ('information_schema', 'pg_catalog')
  AND table_type = 'BASE TABLE'
ORDER BY pg_total_relation_size(quote_ident(table_schema) || '.' || quote_ident(table_name)) DESC;
```

**مؤشرات خطر:**
- حجم قاعدة > 500MB (لاحظ أن خطة Railway المجانية محدودة)
- جداول تحتوي > 100,000 صف بدون داعٍ
- سجل المراسلات ينمو بسرعة — فكر في أرشفة الرسائل القديمة

### 4.3 تحديث المحتوى

| المحتوى | التكرار | ملاحظات |
|---------|---------|---------|
| المقالات الجديدة | أسبوعياً | محتوى المدونة |
| تحديث المشاريع | عند الإضافة | إضافة مشاريع جديدة |
| السيرة الذاتية | شهرياً | تحديث الخبرات |
| رسائل التواصل | يومياً | الرد على الاستفسارات |

---

## 5. المهام الشهرية (Monthly Tasks)

### 5.1 فحص أمان الاعتماديات

```bash
# فحص الثغرات في جميع المشاريع
cd backend && npm audit
cd frontend && npm audit

# إصلاح الثغرات الآمنة
cd backend && npm audit fix
cd frontend && npm audit fix

# إذا وجدت ثغرات خطيرة تتطلب كسر التوافق:
npm audit fix --force  # استخدم بحذر
```

### 5.2 النسخ الاحتياطي لقاعدة البيانات

```bash
# إنشاء نسخة احتياطية محلية
pg_dump "postgresql://user:password@localhost:5432/portfolio_db" \
  --no-owner \
  --no-acl \
  -F c \
  -f "backups/portfolio_$(date +%Y%m%d).dump"

# أو عبر Railway CLI
railway run pg_dump --no-owner -F c -f backup.dump

# رفع النسخة إلى Cloud Storage (اختياري)
aws s3 cp backups/portfolio_20260701.dump s3://my-backups/portfolio/
```

> **ملاحظة:** Railway يوفر نسخاً احتياطية تلقائية أسبوعية. لكن يُوصى بنسخة احتياطية يدوية شهرية إضافية.

### 5.3 تحديث المشاريع في الموقع

- أضف أي مشاريع جديدة
- حدّث روابط المشاريع القائمة
- أضف صوراً لمشاريع جديدة
- تحقق من صحة جميع الروابط الخارجية

---

## 6. المهام ربع السنوية (Quarterly Tasks)

### 6.1 تحديث جميع الاعتماديات

```bash
# ---- الواجهة الخلفية ----
cd backend

# عرض التحديثات المتاحة
npm outdated

# تحديث جميع الحزم إلى أحدث إصدار متوافق
npx npm-check-updates -u
npm install

# تشغيل الاختبارات للتأكد من عدم وجود كسر
npm test

# ---- الواجهة الأمامية ----
cd frontend

npx npm-check-updates -u
npm install
npm test
npm run build  # تأكد من أن البناء ينجح
```

### 6.2 تدقيق الأداء (Performance Audit)

```bash
# اختبار سرعة الموقع عبر Lighthouse CLI
npx lighthouse https://tareqalomari.dev --output=html --output-path=reports/lighthouse.html

# اختبار API response time
curl -w "\nTime: %{time_total}s\n" https://api.tareqalomari.dev/api/health

# تحليل Web Vitals عبر Vercel Analytics
# Vercel Dashboard → Analytics → Web Vitals
```

**الأهداف المرجوة:**

| المقياس | الهدف | الحد الأقصى المقبول |
|---------|-------|---------------------|
| First Contentful Paint (FCP) | < 1.0s | < 2.0s |
| Largest Contentful Paint (LCP) | < 1.5s | < 2.5s |
| Cumulative Layout Shift (CLS) | < 0.05 | < 0.1 |
| Time to Interactive (TTI) | < 2.0s | < 3.5s |
| Lighthouse Score | > 90 | > 80 |

### 6.3 تحديث المحتوى الرئيسي

- [ ] مراجعة جميع صفحات الموقع
- [ ] تحديث الصور القديمة
- [ ] إزالة المشاريع المنتهية
- [ ] تحديث الروابط الخارجية
- [ ] مراجعة سياسة الخصوصية (إن وجدت)
- [ ] تحديث شهادة SSL (إذا كانت خارج Cloudflare)

---

## 7. تحديثات الأمان (Security Updates)

### 7.1 استجابة فورية للثغرات الحرجة

```mermaid
graph TD
    A["📢 إعلان CVE حرج"] --> B{"يؤثر على مشروعنا؟"}
    B -->|نعم| C["تقييم التأثير"]
    B -->|لا| D["✅ لا إجراء مطلوب"]
    C --> E{"هل هناك تحديث متاح؟"}
    E -->|نعم| F["تحديث فوري<br/>تطبيق patch"]
    E -->|لا| G["حل بديل مؤقت<br/>WAF / تعطيل الميزة"]
    F --> H["اختبار سريع"]
    H --> I["نشر فوري"]
    G --> I
    I --> J["📝 توثيق في السجلات"]
```

### 7.2 قائمة الثغرات الشائعة

| CVE | التأثير | الإجراء |
|-----|---------|---------|
| Next.js (أي CVE) | Frontend | تحديث Next.js فوراً |
| Express.js | Backend | تحديث Express + middleware |
| Node.js | كلاهما | تحديث إصدار Node.js |
| PostgreSQL | Database | تحديث PostgreSQL |
| jsonwebtoken | Backend | تحديث الحزمة |

### 7.3 أدوات المراقبة الأمنية

```bash
# فحص الثغرات في GitHub تلقائياً
# GitHub → Security → Dependabot Alerts
# GitHub → Security → Code Scanning (CodeQL)

# تمكين Dependabot
# أنشئ الملف: .github/dependabot.yml
```

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/backend"
    schedule:
      interval: "weekly"
      day: "monday"
    open-pull-requests-limit: 10

  - package-ecosystem: "npm"
    directory: "/frontend"
    schedule:
      interval: "weekly"
      day: "monday"
    open-pull-requests-limit: 10
```

---

## 8. المراقبة (Monitoring)

### 8.1 أدوات المراقبة

| الأداة | ما تراقبه | الرابط |
|--------|-----------|--------|
| **Vercel Analytics** | الواجهة الأمامية — الزوار، الأداء، الأخطاء | Dashboard |
| **Railway Logs** | الواجهة الخلفية — سجلات الخادم، الأخطاء | Dashboard |
| **Uptime Robot** (اختياري) | توفر الموقع 24/7 | [مجاني](https://uptimerobot.com) |
| **Better Stack** (اختياري) | مراقبة شاملة + تنبيهات | [مجاني يصل إلى 3 مصادر](https://betterstack.com) |
| **Cloudflare Analytics** | حركة المرور، الهجمات، التخزين المؤقت | Dashboard |

### 8.2 لوحة المراقبة الموصى بها

```mermaid
graph TB
    subgraph "لوحة المراقبة"
        A["📊 Vercel Analytics"]
        B["📊 Railway Logs"]
        C["📊 Cloudflare Analytics"]
        D["📊 Uptime Robot"]
    end

    subgraph "ما تراقبه"
        A --> A1["عدد الزوار"]
        A --> A2["Web Vitals"]
        A --> A3["معدل الخطأ في JS"]

        B --> B1["أخطاء 4xx/5xx"]
        B --> B2["استهلاك الذاكرة"]
        B --> B3["وقت الاستجابة"]

        C --> C1["حركة المرور"]
        C --> C2["هجمات DDoS"]
        C --> C3["نسبة التخزين المؤقت"]

        D --> D1["✅ اختبار ping كل 5 دقائق"]
    end
```

### 8.3 إعداد التنبيهات (Alerts)

```bash
# ---- إشعارات Vercel (Slack / Email) ----
# Vercel Dashboard → Integrations → Slack
# أشعِل الإشعارات لـ:
# - ✅ Deployment succeeded
# - ❌ Deployment failed
# - ⚠️ Error rate exceeds threshold

# ---- إشعارات Railway (Email) ----
# Railway Dashboard → Settings → Notifications
# - ✅ Deploy succeeded
# - ❌ Deploy failed
# - ⚠️ Crash detected
```

---

## 9. قائمة التحقق الشهرية (Monthly Checklist)

```markdown
## 📋 صيانة شهر — تاريخ: ________

### أمان
- [ ] `npm audit` في backend — لا ثغرات حرجة
- [ ] `npm audit` في frontend — لا ثغرات حرجة
- [ ] تم تطبيق تحديثات Dependabot
- [ ] SSL شهادة سارية (Cloudflare)

### قاعدة البيانات
- [ ] نسخة احتياطية تم إنشاؤها
- [ ] حجم قاعدة البيانات ضمن الحدود (< 500MB)
- [ ] لا توجد جداول غير مستخدمة

### الأداء
- [ ] Lighthouse score > 85
- [ ] وقت تحميل الصفحة الرئيسية < 2s
- [ ] API response time < 500ms

### المحتوى
- [ ] تم الرد على جميع الرسائل
- [ ] المقالات محدثة
- [ ] المشاريع محدثة
- [ ] جميع الروابط تعمل

### السجلات
- [ ] لا توجد أخطاء متكررة
- [ ] لا توجد محاولات اختراق
- [ ] استخدام API ضمن الحدود المسموحة

### النشر
- [ ] Vercel Dashboard — لا توجد تحذيرات
- [ ] Railway Dashboard — لا توجد تحذيرات
- [ ] Cloudflare Dashboard — لا توجد مشاكل
```

---

## 10. جهات الاتصال للطوارئ

| الجهة | جهة الاتصال | وقت الاستجابة المتوقع |
|-------|-------------|----------------------|
| Vercel Support | [support@vercel.com](mailto:support@vercel.com) | 24 ساعة (مجاني) |
| Railway Support | [support@railway.app](mailto:support@railway.app) | 24-48 ساعة (Starter) |
| Cloudflare Support | Community Forum | 48 ساعة |
| اسم النطاق (Namecheap) | [support@namecheap.com](mailto:support@namecheap.com) | 24 ساعة |

---

## 11. خطة التعافي من الكوارث (Disaster Recovery)

```mermaid
graph TD
    A["🚨 انقطاع كامل"] --> B{"ما الذي توقف؟"}
    B -->|Frontend فقط| C["Vercel Rollback<br/>→ آخر نشر مستقر"]
    B -->|Backend فقط| D["Railway Redeploy<br/>→ آخر نشر مستقر"]
    B -->|قاعدة البيانات| E["استعادة من<br/>آخر نسخة احتياطية"]
    B -->|النطاق| F["Cloudflare DNS<br/>→ تأكد من السجلات"]
    C --> G["✅ الموقع يعود خلال 5 دقائق"]
    D --> G
    E --> G
    F --> G
```
