# استراتيجية اختبار الجودة (QA Testing Strategy)

## 📋 الملخص التنفيذي

توثق هذه الوثيقة استراتيجية اختبار الجودة لمشروع **Tareq Al-Omari Portfolio**. تهدف الاستراتيجية إلى ضمان جودة الكود، واكتشاف الأخطاء مبكراً، وتقديم تجربة مستخدم خالية من المشاكل. تعتمد الاستراتيجية على هرم الاختبارات (Testing Pyramid) مع تغطية متدرجة من اختبارات الوحدة إلى اختبارات التكامل إلى اختبارات End-to-End.

---

## 🏗️ هرم الاختبارات (Testing Pyramid)

```
          ┌─────────────┐
          │     E2E     │  ←  اختبارات شاملة من واجهة المستخدم إلى قاعدة البيانات
          │   (~10%)    │
          ├─────────────┤
          │  Integration │  ←  اختبارات تكامل بين المكونات
          │   (~20%)    │
          ├─────────────┤
          │    Unit     │  ←  اختبارات الوحدة للمكونات الفردية
          │   (~70%)    │
          └─────────────┘
```

| المستوى | الوصف | الأدوات | النسبة المستهدفة |
|---------|-------|---------|-----------------|
| **Unit** | اختبار دوال فردية، مكونات منعزلة، وموديلات | Jest, React Testing Library | 70% |
| **Integration** | اختبار تفاعل المكونات مع بعضها ومع APIs | Supertest, MSW | 60% |
| **E2E** | اختبار تدفقات المستخدم الكاملة | Cypress / Playwright | 50% |

---

## 🖥️ استراتيجية اختبار الـ Backend

### البيئة والأدوات

| الأداة | الاستخدام |
|--------|-----------|
| **Jest** | إطار الاختبارات الرئيسي |
| **Supertest** | اختبار API endpoints |
| **mongodb-memory-server / test-db** | قاعدة بيانات منفصلة للاختبار |
| **Faker.js** | توليد بيانات اختبار وهمية |

### هيكل الاختبارات

```
server/
├── __tests__/
│   ├── controllers/
│   │   ├── auth.test.js
│   │   ├── projects.test.js
│   │   ├── blog.test.js
│   │   ├── messages.test.js
│   │   ├── skills.test.js
│   │   ├── settings.test.js
│   │   └── upload.test.js
│   ├── middleware/
│   │   ├── auth.test.js
│   │   └── validate.test.js
│   ├── models/
│   │   ├── user.test.js
│   │   ├── project.test.js
│   │   └── blog.test.js
│   └── utils/
│       ├── helpers.test.js
│       └── validators.test.js
```

### نمط اختبارات الـ API

```javascript
// مثال على اختبار API باستخدام Supertest
const request = require('supertest');
const app = require('../app');

describe('POST /api/auth/login', () => {
  it('يجب أن يعيد توكن عند تسجيل دخول صحيح', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@test.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
  });
});
```

---

## 🎨 استراتيجية اختبار الـ Frontend

### الأدوات

| الأداة | الاستخدام |
|--------|-----------|
| **Jest** | إطار الاختبارات |
| **React Testing Library** | اختبار المكونات (Component Testing) |
| **MSW (Mock Service Worker)** | محاكاة طلبات API |
| **Cypress / Playwright** | اختبارات E2E |
| **Storybook** | اختبار المكونات البصرية (اختياري) |

### هيكل الاختبارات

```
client/
├── src/
│   ├── __tests__/
│   │   ├── components/
│   │   │   ├── Navbar.test.jsx
│   │   │   ├── ProjectCard.test.jsx
│   │   │   ├── ContactForm.test.jsx
│   │   │   └── BlogCard.test.jsx
│   │   ├── pages/
│   │   │   ├── Home.test.jsx
│   │   │   ├── Projects.test.jsx
│   │   │   └── Blog.test.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.test.js
│   │   │   └── useApi.test.js
│   │   └── utils/
│   │       ├── formatters.test.js
│   │       └── validators.test.js
│   └── cypress/
│       ├── e2e/
│       │   ├── auth.cy.js
│       │   ├── projects.cy.js
│       │   └── blog.cy.js
│       └── support/
│           └── commands.js
```

### مثال اختبار مكون

```javascript
// اختبار لمكون ProjectCard باستخدام React Testing Library
import { render, screen } from '@testing-library/react';
import ProjectCard from './ProjectCard';

test('يعرض عنوان المشروع والوصف', () => {
  render(<ProjectCard title="مشروع تجريبي" description="وصف" />);
  expect(screen.getByText('مشروع تجريبي')).toBeInTheDocument();
  expect(screen.getByText('وصف')).toBeInTheDocument();
});
```

---

## 🎯 أهداف التغطية (Coverage Targets)

| المستوى | الحد الأدنى | الهدف | الممتاز |
|---------|-------------|-------|---------|
| **Unit (Backend)** | 60% | 75% | 85%+ |
| **Unit (Frontend)** | 55% | 70% | 80%+ |
| **Integration (API)** | 50% | 65% | 75%+ |
| **E2E (Critical Paths)** | 40% | 55% | 65%+ |
| **الإجمالي** | 55% | 70% | 80%+ |

### مؤشرات التغطية المطلوبة

- **Statements**: تغطية أوامر الكود → ≥70%
- **Branches**: تغطية الفروع الشرطية → ≥60%
- **Functions**: تغطية الدوال → ≥75%
- **Lines**: تغطية الأسطر → ≥70%

---

## 🗄️ بيئة الاختبار (Test Environment)

### قاعدة بيانات منفصلة للاختبار

```yaml
# docker-compose.test.yml
version: '3.8'
services:
  test-db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: portfolio_test
      POSTGRES_USER: test_user
      POSTGRES_PASSWORD: test_password
    ports:
      - "5433:5432"
```

### متغيرات البيئة للاختبار

```bash
# .env.test
NODE_ENV=test
DB_HOST=localhost
DB_PORT=5433
DB_NAME=portfolio_test
DB_USER=test_user
DB_PASSWORD=test_password
JWT_SECRET=test-jwt-secret
JWT_EXPIRES_IN=1h
```

### إعدادات Jest (Jest Configuration)

```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  setupFilesAfterSetup: ['./jest.setup.js'],
  coverageDirectory: './coverage',
  collectCoverageFrom: [
    'controllers/**/*.js',
    'middleware/**/*.js',
    'models/**/*.js',
    'utils/**/*.js',
    '!**/node_modules/**'
  ],
  coverageThreshold: {
    global: {
      statements: 70,
      branches: 60,
      functions: 70,
      lines: 70
    }
  }
};
```

---

## 🔄 التكامل مع CI/CD (GitHub Actions)

```yaml
# .github/workflows/test.yml
name: Run Tests
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:15-alpine
        ports:
          - 5433:5432
        env:
          POSTGRES_DB: portfolio_test
          POSTGRES_USER: test_user
          POSTGRES_PASSWORD: test_password

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint

      - name: Run backend tests
        run: npm run test:server
        env:
          DB_HOST: localhost
          DB_PORT: 5433
          DB_NAME: portfolio_test
          DB_USER: test_user
          DB_PASSWORD: test_password

      - name: Run frontend tests
        run: npm run test:client

      - name: Upload coverage report
        uses: codecov/codecov-action@v3
```

### خطوات CI المقترحة

| المرحلة | الأمر | التوقيت |
|---------|-------|---------|
| Lint | `npm run lint` | قبل كل اختبار |
| Backend Unit | `npm run test:server:unit` | كل commit |
| Backend Integration | `npm run test:server:integration` | كل PR |
| Frontend Unit | `npm run test:client:unit` | كل commit |
| Frontend Integration | `npm run test:client:integration` | كل PR |
| E2E | `npm run test:e2e` | قبل الـ deployment |
| Build | `npm run build` | قبل الـ deployment |

---

## 🧪 الاختبارات اليدوية (Manual Testing)

### قائمة الاختبارات اليدوية قبل كل نشر

| المعرف | الاختبار | النتيجة |
|--------|---------|---------|
| M-001 | تسجيل الدخول باستخدام بيانات صحيحة | ⬜ |
| M-002 | تسجيل الدخول باستخدام بيانات خاطئة | ⬜ |
| M-003 | إضافة مشروع جديد | ⬜ |
| M-004 | تعديل مشروع موجود | ⬜ |
| M-005 | حذف مشروع | ⬜ |
| M-006 | إضافة مقالة مدونة جديدة | ⬜ |
| M-007 | إرسال رسالة عبر نموذج الاتصال | ⬜ |
| M-008 | رفع صورة | ⬜ |
| M-009 | التحقق من RTL/LTR | ⬜ |
| M-010 | تجربة الموقع على جهاز محمول | ⬜ |

### إجراءات الاختبارات اليدوية

```
قبل كل Deployment:
1. تشغيل جميع اختبارات自动化 (CI)
2. التحقق من عدم وجود أخطاء في console المتصفح
3. اختبار جميع النماذج (Forms)
4. اختبار التبديل بين اللغتين (AR/EN)
5. اختبار responsiveness على 3 أحجام شاشة على الأقل
6. التحقق من تحميل جميع الصور
7. اختبار جميع الروابط الداخلية
8. التحقق من SSL/HTTPS
```

---

## 📊 تقارير الاختبارات

### أدوات التقارير

| الأداة | الوظيفة |
|--------|---------|
| Jest —coverage | تقرير تغطية الكود |
| Codecov / Coveralls | لوحة تغطية مستمرة |
| Cypress Dashboard | تسجيل اختبارات E2E |
| Lighthouse CI | تقرير أداء كل PR |

### نموذج تقرير أسبوعي

```markdown
# تقرير الاختبارات الأسبوعي
**الأسبوع**: [التاريخ]
**الفريق**: [المسؤول]

## ملخص
- إجمالي الاختبارات: 150 ✅
- الناجحة: 145 ✅
- الفاشلة: 5 ❌
- التغطية: 72%

## الاختبارات الفاشلة
1. TC-AUTH-002 - تسجيل دخول بحساب غير موجود
2. TC-UPLOAD-004 - رفع صورة بحجم كبير

## الإجراءات التصحيحية
- [ ] تعديل دالة التحقق من صحة البريد الإلكتروني
- [ ] زيادة حد حجم الملف في الواجهة الأمامية
```

---

## 🚨 تصنيف الأولويات

| الأولوية | الوصف | وقت الإصلاح |
|----------|-------|-------------|
| **P0 (Critical)** | الموقع غير قابل للاستخدام، فقدان بيانات | فوراً (خلال 4 ساعات) |
| **P1 (High)** | وظيفة رئيسية لا تعمل | خلال 24 ساعة |
| **P2 (Medium)** | وظيفة ثانوية لا تعمل، مشكلة بصرية | خلال أسبوع |
| **P3 (Low)** | تحسينات تجميلية، طلبات مستقبلية | حسب التخطيط |

---

## 📝 ملاحظات إضافية

1. **بيانات الاختبار**: استخدام Faker.js لتوليد بيانات وهمية لضمان عدم الاعتماد على بيانات حقيقية
2. **Mocking External APIs**: استخدام MSW أو Nock لمحاكاة API الخارجية
3. **Database Cleanup**: تنظيف قاعدة بيانات الاختبار بين كل مجموعة اختبارات
4. **Parallel Execution**: تشغيل اختبارات الـ Backend والـ Frontend بشكل متوازٍ في CI لتوفير الوقت
5. **Test Tagging**: استخدام tags لتصنيف الاختبارات (smoke, regression, critical)
6. **Snapshots**: استخدام snapshot testing للمكونات الثابتة لتجنب التغييرات غير المتوقعة

---

## 🧰 قائمة أدوات الاختبارات

| الأداة | الغرض | الرابط |
|--------|-------|--------|
| Jest | إطار الاختبارات الرئيسي | https://jestjs.io |
| React Testing Library | اختبار المكونات | https://testing-library.com/react |
| Supertest | اختبار HTTP | https://github.com/ladjs/supertest |
| Cypress | اختبار E2E | https://www.cypress.io |
| Playwright | اختبار E2E (بديل) | https://playwright.dev |
| MSW | محاكاة API | https://mswjs.io |
| Faker.js | بيانات وهمية | https://fakerjs.dev |
| Lighthouse CI | اختبار الأداء | https://github.com/GoogleChrome/lighthouse-ci |
| Codecov | تغطية الكود | https://about.codecov.io |

---

*آخر تحديث: يوليو 2026 | إعداد: فريق تطوير Tareq Al-Omari Portfolio*
