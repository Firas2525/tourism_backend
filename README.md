# Smart Tourism Backend API

واجهة REST API لنظام السياحة الذكي، مبنية باستخدام Node.js وExpress وPostgreSQL، مع مصادقة JWT، والتحقق من المدخلات، وتكامل اختياري مع Cohere للتوصيات.

## الوحدات

- المصادقة والمستخدمون.
- الأماكن والاستعلام عن الأماكن القريبة.
- التوصيات.
- الحجوزات والمدفوعات.
- التذاكر والتحقق منها.
- المفضلة والتقييمات.

## التشغيل محلياً

يتطلب Node.js وnpm وقاعدة PostgreSQL. أنشئ ملف `.env` في هذا المجلد، واضبط المتغيرات التالية بقيمك:

```dotenv
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://<user>:<password>@<host>/<database>?sslmode=require
JWT_SECRET=<strong-random-secret>
JWT_EXPIRES_IN=7d
COHERE_API_KEY=<your-cohere-api-key>
```

ثم نفّذ:

```bash
npm install
npm run dev
```

للتشغيل الإنتاجي استخدم `npm start`. نقطة فحص الصحة هي `/health`.

## المسارات

تُركب الوحدات تحت `/api`: `auth`، `users`، `places`، `recommendations`، `bookings`، `tickets`، `favorites`، و`reviews`. تتطلب العمليات المحمية مصادقة، وبعض عمليات الكتابة مقتصرة على المسؤولين.

## النشر

يمكن نشر الخدمة على Render أو منصة Node.js مماثلة. اضبط متغيرات البيئة بأمان، وحدد أمر البناء `npm install` وأمر التشغيل `npm start`. لا تضع بيانات اتصال قاعدة البيانات أو الأسرار داخل المستودع.

للتوثيق الشامل للنظام وتطبيقاته، راجع [README الرئيسي](../README.md).
