# AI CV + Motivation Letter Generator (HTML/CSS/JS)

موقع ويب بسيط بدون أي build. غير حلّ `index.html` فالمتصفح وخدّام.

## الملفات
- `index.html` — الواجهة
- `styles.css` — التصميم
- `app.js` — منطق الفورم + استدعاء AI + توليد PDF

## الإعدادات (مهم)
افتح `app.js` و بدّل في الأعلى:

```js
const API_KEY = "...";   // المفتاح ديالك
const API_URL = "https://openrouter.ai/api/v1/chat/completions"; // أو أي endpoint OpenAI-compatible
const MODEL   = "google/gemini-2.0-flash-exp:free";
```

> الـ endpoint الافتراضي هو OpenRouter. الى كان مفتاحك من خدمة أخرى (OpenAI / Groq / Together / إلخ)
> بدّل `API_URL` و `MODEL` لـ القيم المناسبة. الفورمات OpenAI-compatible.

## كيفاش تشغّل
1. حمّل/افتح الفولدر `cv-generator-web`
2. دوبل-كليك على `index.html`
3. عمّر المعلومات → ضغط **توليد CV** → حمّل **PDF**

## ملاحظات
- ما تخبيش المفتاح فالموقع المنشور للعموم — يقدر شي واحد يخدمو.
  للنشر العام، خاص backend صغير يخبّي المفتاح.
- الـ PDF يتولّد محلياً بـ jsPDF (CDN).
