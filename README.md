# اتأكد — Et2aked

**«متحوّلش قبل ما تتأكد»** — منصة مصرية لفحص مخاطر الشراء أونلاين قبل الدفع.

A pre-payment check for online sellers in Egypt: search a phone number, page link, website or business name and see what is verified, what users reported, and what is still unknown — before sending money.

- **Live site:** https://mahm9udm9hamed.github.io/et2aked-web/
- **Stack:** static HTML/CSS/JS (no build step, no framework), Supabase (Postgres + Auth + Storage) for the backend.
- **Languages:** Arabic (default, RTL) and English. Light and dark themes.

---

## 1. حالة النسخة الحالية — what is real and what is not

| Part | Status |
| --- | --- |
| 14 pages, Arabic RTL + English, light/dark, mobile-first | **Built and working** |
| Navigation, routing, search normalisation (phone / Facebook / Instagram / TikTok / website / name) | **Working** |
| Business profile, risk report with four outcomes, facts vs analysis vs limits | **Working** |
| Official authorities directory with verified numbers, source links and check dates | **Built, contacts verified on 2026-12-22** (see `docs` section below) |
| Report form, tracking code, local trail, objection route | **Working, saved on the device only** (no server connected) |
| Accounts, moderation queue, audit log, evidence upload | **Interface only** — needs Supabase credentials |
| AI analysis of ads / chats / screenshots | **Interface only** — needs a server-side key; it returns no result and says so |
| Search index of real businesses | **Not connected.** The only records are clearly-labelled demo rows (see §5) |

The app never shows a fabricated result, a fake score, or a fake successful save. Where something is not connected it says so in the interface.

## 2. تشغيل الموقع محليًا

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

Or open `index.html` directly. No build step.

## 3. ربط الخادم (Supabase) — one credential, one config line

1. Create a free project at supabase.com (free tier is enough to start).
2. In the SQL editor, run `supabase/migrations/0001_init.sql` then `supabase/migrations/0002_rls_and_seed.sql`.
3. Copy **Project URL** and the **anon public key** into `data.js`:

```js
window.ETQ_CONFIG = {
  supabaseUrl: "https://YOUR-PROJECT.supabase.co",
  supabaseAnonKey: "YOUR-ANON-KEY",
  aiEndpoint: ""
};
```

That is the whole switch. The interface stops showing the "no backend" banner only when both values are present.

> The anon key is client-safe **only with RLS enabled** — which `0002_rls_and_seed.sql` does. The `service_role` key must never appear in this repo or in `data.js`.

`.env.example` lists the server-side variables (for the AI proxy and any admin scripts).

## 4. الأمان والصلاحيات

- **No server-side claim is made by the UI.** The admin page is a preview: it records actions in an on-device log and states that admin rights are enforced by the database (role + RLS), not by the browser.
- Every write path is designed for server enforcement: `reports`, `moderation_actions`, `audit_log` are protected by RLS; moderators act through policies that check `profiles.role`.
- `audit_log` and `moderation_actions` are **append-only** (no UPDATE/DELETE policies).

## 5. البيانات التجريبية

`data.js → ETQ_DATA.demo` holds four fictional businesses used to show the interface. Every card that shows them carries a «بيانات تجريبية / Sample data» badge, and the identifiers use `010000000xx` and `example.com` so they cannot be mistaken for a real seller. Set `demoMode: false` in state (or delete the block) before launch.

## 6. الجهات الرسمية — sources

Every number and link in the directory was read on the issuing body's own domain on **2026-12-22**, and each entry carries `sourceUrl` and `verifiedOn`:

| Body | Number | Source |
| --- | --- | --- |
| وزارة الداخلية — شرطة النجدة | 122 | moi.gov.eg/home/EmergancyNumber |
| وزارة الداخلية — مكافحة جرائم تقنية المعلومات | 108 | moi.gov.eg/home/EmergancyNumber |
| وزارة الداخلية — مكافحة جرائم الأموال العامة | 0226846237 | moi.gov.eg/home/directorypolice |
| جهاز حماية المستهلك | 19588 (+ واتساب) | cpa.gov.eg/ar-eg/اتصل-بنا |
| البنك المركزي المصري | 16777 | cbe.org.eg/ar/contact-us |
| البنك الأهلي المصري | 19623 | nbe.com.eg (Ahly Phone document) |
| بنك مصر | 19888 | banquemisr.com/ar-EG/CONTACT-US/Call-Center |
| الجهاز القومي لتنظيم الاتصالات | 155 | tra.gov.eg (see note in `data.js`) |

No number is included from memory, a news article or a third-party site. If a body's page cannot be reached, the entry says so rather than filling the gap.

## 7. هيكل المشروع

```
index.html                 app shell
styles.css                 design system (tokens, light/dark, RTL)
app.js                     router, views, search normalisation, risk rules, moderation preview
data.js                    config + verified authorities + FAQ + demo records
0001_init.sql              schema
0002_rls_and_seed.sql      row-level security + seed of the verified directory
0003_hardening.sql         is_staff fix, plans RLS, evidence storage, public view
0004_close_intake.sql      closes report + evidence inserts while no moderator is staffed
.env.example               server-side variables (never the anon key)
```

## 8. قواعد المنتج غير القابلة للتفاوض

1. **Attribution:** every report reads «بلاغ من مستخدم» with the author's handle, date and evidence count. The platform relays it; it never adopts it.
2. **No verdicts:** the platform's voice is limited to *this is what was reported, this is the source, this is when we checked*. It never calls anyone a fraudster.
3. **Nothing public before moderation:** unreviewed reports show only as «قيد المراجعة», with no names.
4. **Right of reply:** a business owner can object, and the objection is recorded next to the report and logged.
5. **Audit trail:** every moderation action is recorded with actor and timestamp.
6. **No fabrication:** missing data is displayed as «لم يمكن التحقق», never replaced by an invented result.

## 9. الخطوة التالية

- Connect Supabase (§3), then wire: auth, report insert + evidence upload to Storage, moderation queue reading `reports` where `status='submitted'`, and the audit log.
- Add a real search index (businesses + identifiers) and a source-verification job per identifier type.
- Wire the AI proxy behind `ETQ_CONFIG.aiEndpoint` (server-side key only) and return the documented result shape.
