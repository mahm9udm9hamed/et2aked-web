-- Et2aked — row-level security + seed of the verified directory.
-- Rule: the browser can never grant itself a role, and nothing unreviewed is public.

alter table public.profiles            enable row level security;
alter table public.businesses          enable row level security;
alter table public.business_identifiers enable row level security;
alter table public.evidence            enable row level security;
alter table public.reports             enable row level security;
alter table public.report_evidence     enable row level security;
alter table public.objections          enable row level security;
alter table public.moderation_actions  enable row level security;
alter table public.audit_log           enable row level security;
alter table public.risk_assessments    enable row level security;
alter table public.authorities         enable row level security;
alter table public.ai_analyses         enable row level security;
alter table public.subscriptions       enable row level security;

create or replace function public.is_staff() returns boolean language sql stable as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('moderator','admin'));
$$;

-- profiles: own row readable/writable (role changes are blocked below)
create policy profiles_read_self on public.profiles for select using (id = auth.uid() or public.is_staff());
create policy profiles_insert_self on public.profiles for insert with check (id = auth.uid() and role = 'user');
create policy profiles_update_self on public.profiles for update using (id = auth.uid()) with check (role = 'user');

-- public reference data
create policy authorities_read_all on public.authorities for select using (true);
create policy businesses_read_all  on public.businesses for select using (true);
create policy identifiers_read_all on public.business_identifiers for select using (true);
create policy risk_read_all        on public.risk_assessments for select using (true);

-- reports: published are public; a reporter sees their own; staff see all
create policy reports_read_published on public.reports for select using (status = 'published');
create policy reports_read_own       on public.reports for select using (reporter_id = auth.uid());
create policy reports_read_staff     on public.reports for select using (public.is_staff());
create policy reports_insert_own     on public.reports for insert with check (reporter_id = auth.uid() and status = 'submitted');
create policy reports_update_staff   on public.reports for update using (public.is_staff()) with check (public.is_staff());
create policy reports_withdraw_own   on public.reports for update using (reporter_id = auth.uid() and status in ('submitted','under_review'))
  with check (reporter_id = auth.uid() and status = 'withdrawn');

-- evidence: uploader and staff only (never public)
create policy evidence_read_own  on public.evidence for select using (uploaded_by = auth.uid() or public.is_staff());
create policy evidence_insert_own on public.evidence for insert with check (uploaded_by = auth.uid());

create policy report_evidence_read on public.report_evidence for select using (
  public.is_staff() or exists (select 1 from public.reports r where r.id = report_id and r.reporter_id = auth.uid())
);
create policy report_evidence_insert on public.report_evidence for insert with check (
  exists (select 1 from public.reports r where r.id = report_id and r.reporter_id = auth.uid()) or public.is_staff()
);

-- objections: readable when the report they answer is published
create policy objections_read on public.objections for select using (
  status = 'published' or owner_id = auth.uid() or public.is_staff()
);
create policy objections_insert on public.objections for insert with check (owner_id = auth.uid() and status = 'submitted');
create policy objections_moderate on public.objections for update using (public.is_staff()) with check (public.is_staff());

-- append-only trails: staff insert, nobody updates or deletes
create policy moderation_read_staff on public.moderation_actions for select using (public.is_staff());
create policy moderation_insert_staff on public.moderation_actions for insert with check (public.is_staff());
create policy audit_read_staff on public.audit_log for select using (public.is_staff());
create policy audit_insert_staff on public.audit_log for insert with check (public.is_staff());

create policy ai_read_own on public.ai_analyses for select using (user_id = auth.uid() or public.is_staff());
create policy ai_insert_own on public.ai_analyses for insert with check (user_id = auth.uid());

create policy subs_read_own on public.subscriptions for select using (user_id = auth.uid() or public.is_staff());

-- seed: verified authorities (2026-12-22). Source of truth: the body's own domain.
insert into public.authorities (id,name_ar,name_en,category,handles_ar,handles_en,phones,website,email,steps_ar,steps_en,source_url,verified_on,note_ar,note_en) values
('moi-cyber','الإدارة العامة لمكافحة جرائم تقنية المعلومات — وزارة الداخلية','General Department for Combating IT Crimes — Ministry of Interior','police',
 'بلاغات الجرائم الإلكترونية: النصب أونلاين، الاستيلاء على حسابات، الابتزاز، انتحال الهوية.',
 'Cybercrime reports: online fraud, account takeover, blackmail, impersonation.',
 '[{"label_ar":"خط جرائم تقنية المعلومات","label_en":"IT-crimes line","number":"108"}]'::jsonb,
 'https://moi.gov.eg/home/EmergancyNumber',null,
 '["اجمع الأدلة: لقطات المحادثة، رقم المحوّل إليه، إيصال التحويل.","اتصل بـ 108 أو حرّر محضرًا في أقرب قسم.","احتفظ برقم المحضر وتاريخه."]'::jsonb,
 '["Collect the chat, the recipient number and the receipt.","Call 108 or file a police report.","Keep the report number and date."]'::jsonb,
 'https://moi.gov.eg/home/EmergancyNumber','2026-12-22',null,null),
('cpa','جهاز حماية المستهلك','Consumer Protection Agency','consumer',
 'شكاوى السلع والخدمات، الإعلان المضلل، رفض الاستبدال أو الضمان.',
 'Goods and services complaints, misleading ads, refused refunds or warranty.',
 '[{"label_ar":"الخط الساخن","label_en":"Hotline","number":"19588"},{"label_ar":"واتساب","label_en":"WhatsApp","number":"01577779999"}]'::jsonb,
 'https://cpa.gov.eg/ar-eg','info@cpa.gov.eg',
 '["قدّم الشكوى وسجّل رقمها.","ارفق الإعلان وإيصال الدفع.","تابع برقم الشكوى."]'::jsonb,
 '["File and keep the complaint number.","Attach the ad and the receipt.","Follow up with the number."]'::jsonb,
 'https://cpa.gov.eg/ar-eg/%D8%A7%D8%AA%D8%B5%D9%84-%D8%A8%D9%86%D8%A7','2026-12-22',null,null),
('cbe','البنك المركزي المصري','Central Bank of Egypt','bank',
 'شكاوى العملاء ضد البنوك وشركات الدفع بعد استنفاد شكوى البنك.',
 'Customer complaints against banks and payment firms after the bank route.',
 '[{"label_ar":"الخط الرئيسي","label_en":"Main line","number":"16777"}]'::jsonb,
 'https://www.cbe.org.eg/ar/contact-us',null,
 '["اشتكِ للبنك أولًا وخد رقم الشكوى.","لو ما اتحلّتش، اشتكِ للبنك المركزي 16777."]'::jsonb,
 '["Complain to the bank first and keep the reference.","Escalate to 16777 if unresolved."]'::jsonb,
 'https://www.cbe.org.eg/ar/contact-us','2026-12-22',null,null),
('ntra','الجهاز القومي لتنظيم الاتصالات','National Telecom Regulatory Authority','telecom',
 'شكاوى خدمات الاتصالات والخطوط المستخدمة في الاحتيال.',
 'Telecom complaints and lines used for fraud.',
 '[{"label_ar":"مركز الشكاوى (٨ص–١٠م)","label_en":"Complaints centre (8am-10pm)","number":"155"}]'::jsonb,
 'https://www.tra.gov.eg','complaints@tra.gov.eg',
 '["اشتكِ للمشغّل الأول وخد رقم الشكوى.","لو ما اتحلّتش، اتصل بـ 155."]'::jsonb,
 '["Complain to the operator first.","Escalate on 155 if unresolved."]'::jsonb,
 'https://www.tra.gov.eg','2026-12-22',
 'الرقم مأخوذ من الصفحة الرسمية للجهاز؛ الموقع لم يفتح من شبكتنا وقت المراجعة.',
 'Number taken from the authority''s own official page; the site did not load from our network during the check.');

insert into public.plans (id,name_ar,name_en,price_egp,limits) values
('free','الخطة المجانية','Free',0,'{"checks":"unlimited","reports":"unlimited"}'::jsonb),
('premium','الخطة المميزة','Premium',0,'{"alerts":true,"monitoring":true,"status":"not_launched"}'::jsonb);
