# متجر مكتبة أبو سامي AS — دليل التشغيل من الجوال

## محتويات المشروع
| الملف | وظيفته |
|---|---|
| `index.html` | المتجر للزبائن (أقسام، بحث، سلة، طلب + إرسال عبر واتساب) |
| `admin.html` | لوحة التحكم: الطلبات، المنتجات بالصور، الأقسام، رفع جماعي من Excel، الإعدادات |
| `config.js` | مكان وضع رابط ومفتاح Supabase (فارغ = وضع تجريبي) |
| `db.js` | الاتصال بقاعدة البيانات (لا تعدله) |
| `supabase.sql` | إنشاء الجداول والحماية ومخزن الصور |
| `.github/workflows/build-apk.yml` | يبني تطبيق الأندرويد APK تلقائياً على GitHub |

---

## الخطوة 1: قاعدة البيانات المجانية (Supabase)
1. افتح **supabase.com** ← Start your project ← سجّل بحساب GitHub.
2. **New project**: الاسم `abusami`، اكتب كلمة مرور قوية واحفظها، المنطقة: Frankfurt (أو الأقرب).
3. انتظر دقيقتين حتى يجهز، ثم من القائمة: **SQL Editor** ← **New query** ← الصق محتوى `supabase.sql` كاملاً ← **Run**. يجب أن تظهر Success.
4. **Authentication ← Users ← Add user ← Create new user**: اكتب بريد وكلمة مرور حساب الإدارة، وفعّل **Auto Confirm User**.
5. **Authentication ← Sign In / Providers**: أطفئ **Allow new users to sign up** (مهم جداً حتى لا يسجّل أحد غيرك كمدير).
6. **Project Settings ← API Keys / Data API**: انسخ **Project URL** و **anon public key** وضعهما في `config.js`.

## الخطوة 2: رفع الموقع على GitHub (من Termux)
```bash
pkg install git unzip -y
termux-setup-storage
cd ~ && mkdir abusami-store && cd abusami-store
unzip /sdcard/Download/abusami-store.zip
nano config.js        # الصق الرابط والمفتاح ثم Ctrl+O للحفظ و Ctrl+X للخروج
git init && git add . && git commit -m "متجر مكتبة أبو سامي AS"
git branch -M main
git remote add origin https://github.com/اسم_حسابك/abusami-store.git
git push -u origin main   # كلمة المرور = Personal Access Token
```
> أنشئ المستودع أولاً من github.com باسم `abusami-store` ونوعه **Public** (الاستضافة المجانية تحتاج Public).

## الخطوة 3: تشغيل الموقع مجاناً (GitHub Pages)
المستودع ← **Settings ← Pages** ← Source: **Deploy from a branch** ← Branch: `main` و `/ (root)` ← Save.
بعد دقيقة يصبح الموقع على:
`https://اسم_حسابك.github.io/abusami-store/`
ولوحة التحكم على: `.../abusami-store/admin.html`

## الخطوة 4: تطبيق الأندرويد APK
مع كل `git push` يبدأ البناء تلقائياً. افتح تبويب **Actions** ← آخر تشغيل ← بعد ~5 دقائق انزل لأسفل إلى **Artifacts** ← حمّل **AbuSami-APK** (ملف zip بداخله `app-debug.apk`) ← ثبّته وشاركه مع الزبائن.

## الاستخدام اليومي
- **إضافة منتج**: لوحة التحكم ← المنتجات ← «+ منتج جديد» ← صوّر المنتج بالجوال مباشرة.
- **رفع كل المنتجات مرة واحدة**: جهّز Excel بالأعمدة (الاسم، السعر، القسم، الكمية، الوصف، السعر_قبل_الخصم) ← احفظ CSV UTF-8 ← تبويب «رفع جماعي».
- **الإعدادات**: ضع رقم واتساب المكتبة (مثل 9677xxxxxxxx) ليصلك كل طلب على واتساب أيضاً.
- **التسويق**: في صفحة أي منتج زر «مشاركة» يرسل رابطاً مباشراً للمنتج على واتساب/فيسبوك.

## حدود الخطة المجانية
- Supabase: 500MB بيانات + 1GB صور (≈ 8–10 آلاف صورة بعد التصغير التلقائي).
- المشروع المجاني يتوقف مؤقتاً إذا لم يزره أحد 7 أيام متواصلة؛ يُعاد تشغيله بضغطة Restore من لوحة Supabase.
- عند الانتقال لاستضافة مدفوعة ودومين خاص (abusami.com مثلاً) لا يتغير شيء في الكود.
