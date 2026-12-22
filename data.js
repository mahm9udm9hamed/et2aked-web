/* Et2aked — config + verified data.
   Connect a backend by filling supabaseUrl + supabaseAnonKey (client-safe anon key only).
   Nothing here is a secret. Leave blank to run in clearly-labelled local preview mode. */
window.ETQ_CONFIG = {
  /* Intake switch: while true the report form is replaced by a notice and no
     submission or evidence upload is accepted. Flip to false once moderation is staffed. */
  intakeClosed: true,
  supabaseUrl: "https://vzlfonnrmfhseukcvuyk.supabase.co",
  supabaseAnonKey: "sb_publishable_GLmmKlA_MpZfIfNaqbFMfA_z70rVm9j",
  aiEndpoint: ""   /* server-side proxy for the ad/conversation analyser; leave blank = interface only */
};

window.ETQ_DATA = {
  meta: { verifiedOnAr: "٢٢ ديسمبر ٢٠٢٦", verifiedOnEn: "22 December 2026", verifiedOnISO: "2026-12-22" },

  /* Every entry below was read on the official domain on 2026-12-22 unless a note says otherwise.
     No number is included from memory or from a third-party article. */
  authorities: [
    {
      id: "moi-cyber", cat: "police", urgent: true,
      nameAr: "الإدارة العامة لمكافحة جرائم تقنية المعلومات — وزارة الداخلية",
      nameEn: "General Department for Combating IT Crimes — Ministry of Interior",
      handlesAr: "بلاغات الجرائم الإلكترونية: النصب والاحتيال أونلاين، الاستيلاء على حسابات، الابتزاز، انتحال الهوية أو صفحة تنتحل اسم نشاط.",
      handlesEn: "Cybercrime reports: online fraud, account takeover, blackmail, impersonation of a person or a business page.",
      phones: [{ labelAr: "الخط المخصص لمكافحة جرائم تقنية المعلومات", labelEn: "IT-crimes line", number: "108" }],
      website: "https://moi.gov.eg/home/EmergancyNumber",
      websiteLabelAr: "أرقام الخدمات الجماهيرية — وزارة الداخلية",
      websiteLabelEn: "Public service numbers — Ministry of Interior",
      stepsAr: ["اجمع كل الأدلة قبل أي حاجة: لقطات شاشة للمحادثة، رقم المحوّل إليه، إيصال التحويل، رابط الإعلان.", "اتصل بـ 108 أو حرّر محضرًا في أقرب قسم شرطة بمكان الواقعة.", "خد رقم المحضر وتاريخه — هتحتاجه للمتابعة وللبنك."],
      stepsEn: ["Collect the evidence first: chat screenshots, the recipient number, the transfer receipt, the ad link.", "Call 108 or file a police report at the nearest station where the incident happened.", "Keep the report number and date — you will need them for follow-up and for the bank."],
      sourceUrl: "https://moi.gov.eg/home/EmergancyNumber",
      sourceLabelAr: "صفحة «أرقام الخدمات الجماهيرية» على موقع وزارة الداخلية",
      verifiedOn: "2026-12-22"
    },
    {
      id: "moi-emergency", cat: "police", urgent: true,
      nameAr: "شرطة النجدة — وزارة الداخلية",
      nameEn: "Police emergency line — Ministry of Interior",
      handlesAr: "الطوارئ الجنائية الجارية، والتهديد المباشر. لو في خطر دلوقتي اتصل بالنجدة الأول.",
      handlesEn: "Ongoing criminal emergencies and immediate threats. If you are in danger now, call first.",
      phones: [{ labelAr: "شرطة النجدة", labelEn: "Police emergency", number: "122" }],
      website: "https://moi.gov.eg/home/EmergancyNumber",
      websiteLabelAr: "أرقام الخدمات الجماهيرية — وزارة الداخلية",
      websiteLabelEn: "Public service numbers — Ministry of Interior",
      stepsAr: ["اتصل من مكان آمن.", "اذكر العنوان بالتفصيل ورقمك.", "بلّغ عن الواقعة في أقرب قسم بعد كده لو محتاج محضر."],
      stepsEn: ["Call from a safe place.", "Give the exact address and your number.", "Follow up with a police report at the nearest station if you need one on paper."],
      sourceUrl: "https://moi.gov.eg/home/EmergancyNumber",
      sourceLabelAr: "صفحة «أرقام الخدمات الجماهيرية» على موقع وزارة الداخلية",
      verifiedOn: "2026-12-22"
    },
    {
      id: "cpa", cat: "consumer", urgent: false,
      nameAr: "جهاز حماية المستهلك",
      nameEn: "Consumer Protection Agency",
      handlesAr: "شكاوى السلع والخدمات: عدم التسليم، المنتج المخالف، الإعلان المضلل، رفض الاستبدال أو الضمان، والشراء من صفحة غير ملتزمة.",
      handlesEn: "Goods and services complaints: non-delivery, wrong or defective product, misleading ads, refused refund or warranty, sellers that will not honour a deal.",
      phones: [
        { labelAr: "الخط الساخن", labelEn: "Hotline", number: "19588" },
        { labelAr: "واتساب", labelEn: "WhatsApp", number: "01577779999" },
        { labelAr: "واتساب (بديل)", labelEn: "WhatsApp (alt)", number: "01000000329" }
      ],
      website: "https://cpa.gov.eg/ar-eg",
      websiteLabelAr: "الموقع الرسمي — جهاز حماية المستهلك",
      websiteLabelEn: "Official site — Consumer Protection Agency",
      email: "info@cpa.gov.eg",
      stepsAr: ["قدّم الشكوى بالهاتف أو من الموقع، وسجّل رقم الشكوى.", "ارفق صورة الإعلان أو المحادثة وإيصال الدفع.", "المتابعة برقم الشكوى — من غير الرقم الشكوى بتضيع."],
      stepsEn: ["File by phone or on the site and keep the complaint number.", "Attach the ad or chat screenshot and the payment receipt.", "Follow up with the complaint number — without it the file gets lost."],
      sourceUrl: "https://cpa.gov.eg/ar-eg/%D8%A7%D8%AA%D8%B5%D9%84-%D8%A8%D9%86%D8%A7",
      sourceLabelAr: "صفحة «اتصل بنا» على موقع جهاز حماية المستهلك",
      verifiedOn: "2026-12-22"
    },
    {
      id: "cbe", cat: "bank", urgent: false,
      nameAr: "البنك المركزي المصري",
      nameEn: "Central Bank of Egypt",
      handlesAr: "شكاوى العملاء ضد البنوك وشركات الدفع بعد استنفاد شكوى البنك نفسه. مش جهة تحقق في بلاغات النصب مباشرة، لكن مسار الشكوى الرسمي فوق البنك.",
      handlesEn: "Customer complaints against banks and payment companies once the bank's own complaint route is exhausted. It does not investigate fraud reports directly, but it is the official escalation above the bank.",
      phones: [{ labelAr: "الخط الرئيسي", labelEn: "Main line", number: "16777" }],
      website: "https://www.cbe.org.eg/ar/contact-us",
      websiteLabelAr: "صفحة الاتصال — البنك المركزي المصري",
      websiteLabelEn: "Contact page — Central Bank of Egypt",
      stepsAr: ["اشتكِ للبنك الأول وسجّل رقم الشكوى.", "لو ما اتحلّتش، اشتكِ للبنك المركزي بالرقم 16777 أو من الموقع.", "خد رقم الشكوى معاك في أي متابعة."],
      stepsEn: ["Complain to your bank first and keep the reference number.", "If it is not resolved, escalate to the Central Bank on 16777 or through the site.", "Carry the complaint number into any follow-up."],
      sourceUrl: "https://www.cbe.org.eg/ar/contact-us",
      sourceLabelAr: "صفحة «اتصل بنا» على موقع البنك المركزي المصري",
      verifiedOn: "2026-12-22"
    },
    {
      id: "nbe", cat: "bank", urgent: false,
      nameAr: "البنك الأهلي المصري — خدمة العملاء",
      nameEn: "National Bank of Egypt — customer service",
      handlesAr: "إيقاف بطاقة، الاعتراض على عملية، الإبلاغ عن تحويل تم بالغلط أو بالاحتيال من حسابك في البنك الأهلي.",
      handlesEn: "Blocking a card, disputing a transaction, reporting a fraudulent transfer on a National Bank of Egypt account.",
      phones: [{ labelAr: "الأهلي فون", labelEn: "NBE phone service", number: "19623" }],
      website: "https://www.nbe.com.eg",
      websiteLabelAr: "الموقع الرسمي — البنك الأهلي المصري",
      websiteLabelEn: "Official site — National Bank of Egypt",
      stepsAr: ["اتصل فورًا وأوقف البطاقة أو الحساب لو الأرقام اتكشفت.", "اطلب فتح اعتراض على العملية وخد رقم الاعتراض.", "حرّر محضرًا في الشرطة لو المبلغ كبير أو في بيانات اتحصل عليها المحتال."],
      stepsEn: ["Call immediately and block the card or account if details were exposed.", "Ask for a formal transaction dispute and take its reference.", "File a police report if the amount is significant or the fraudster obtained your data."],
      sourceUrl: "https://www.nbe.com.eg/AssetsManager/457ec013-9f83-4b87-bcd8-1cd0aeca6703.pdf",
      sourceLabelAr: "مستند خدمة «الأهلي فون» على موقع البنك الأهلي المصري (رقم 19623)",
      verifiedOn: "2026-12-22"
    },
    {
      id: "bm", cat: "bank", urgent: false,
      nameAr: "بنك مصر — مركز الاتصال",
      nameEn: "Banque Misr — call centre",
      handlesAr: "إيقاف بطاقة، الاعتراض على عملية، الإبلاغ عن تحويل احتيالي على حساب في بنك مصر.",
      handlesEn: "Blocking a card, disputing a transaction, reporting a fraudulent transfer on a Banque Misr account.",
      phones: [{ labelAr: "الرقم الموحد", labelEn: "Unified number", number: "19888" }],
      website: "https://www.banquemisr.com/ar-EG/CONTACT-US/Call-Center",
      websiteLabelAr: "مركز الاتصال — بنك مصر",
      websiteLabelEn: "Call centre — Banque Misr",
      stepsAr: ["اتصل وأوقف البطاقة فورًا.", "اطلب اعتراض على العملية ورقمه.", "قدّم شكوى مكتوبة من الموقع لو العملية ما اترجعتش."],
      stepsEn: ["Call and block the card first.", "Request a transaction dispute and its reference.", "File a written complaint on the site if the money is not returned."],
      sourceUrl: "https://www.banquemisr.com/ar-EG/CONTACT-US/Call-Center",
      sourceLabelAr: "صفحة «مركز الاتصال» على موقع بنك مصر (رقم 19888)",
      verifiedOn: "2026-12-22"
    },
    {
      id: "ntra", cat: "telecom", urgent: false,
      nameAr: "الجهاز القومي لتنظيم الاتصالات — مركز تلقي الشكاوى",
      nameEn: "National Telecom Regulatory Authority — complaints centre",
      handlesAr: "شكاوى خدمات الاتصالات، وخط محمول بيستخدم في الاحتيال أو الرسائل المزعجة. بيشتغل كمستوى تاني بعد المشغّل.",
      handlesEn: "Telecom service complaints, and mobile lines used for fraud or spam. Works as the second level after the operator.",
      phones: [{ labelAr: "مركز الشكاوى (٨ ص – ١٠ م)", labelEn: "Complaints centre (8am–10pm)", number: "155" }],
      website: "https://www.tra.gov.eg",
      websiteLabelAr: "الموقع الرسمي — الجهاز القومي لتنظيم الاتصالات",
      websiteLabelEn: "Official site — NTRA",
      email: "complaints@tra.gov.eg",
      stepsAr: ["اشتكِ للمشغّل الأول (فودافون / اتصالات / أورنج / وي) وخد رقم الشكوى.", "لو ما اتحلّتش، اتصل بـ 155 أو ابعت من صفحة الشكاوى على الموقع.", "اذكر رقم الخط المشتكى منه والوقت بالتفصيل."],
      stepsEn: ["Complain to the operator first (Vodafone / Etisalat / Orange / WE) and take the reference.", "If unresolved, call 155 or use the complaints page on the site.", "Give the offending line's number and exact times."],
      sourceUrl: "https://www.tra.gov.eg/ar/%D8%A7%D9%84%D9%85%D8%B3%D8%AA%D8%AE%D8%AF%D9%85%D9%88%D9%86/%D8%B4%D9%83%D8%A7%D9%88%D9%89-%D8%AE%D8%AF%D9%85%D8%A7%D8%AA-%D8%A7%D9%84%D8%A7%D8%AA%D8%B5%D8%A7%D9%84%D8%A7%D8%AA/%D8%B7%D8%B1%D9%82-%D8%A7%D9%84%D8%AA%D9%88%D8%A7%D8%B5%D9%84-%D9%85%D8%B9-%D9%85%D8%B1%D9%83%D8%B2-%D8%AA%D9%84%D9%82%D9%8A-%D8%AA%D9%84%D9%82%D9%8A-%D8%A7%D9%84%D8%B4%D9%83%D8%A7%D9%88%D9%89/",
      sourceLabelAr: "صفحة «طرق التواصل مع مركز تلقي الشكاوى» على موقع الجهاز",
      noteAr: "الرقم مأخوذ من محتوى الصفحة الرسمية للجهاز؛ موقع tra.gov.eg لم يفتح من شبكتنا وقت المراجعة، فالمصدر هو الصفحة الرسمية نفسها.",
      noteEn: "The number comes from the authority's own official page; tra.gov.eg did not load from our network during the check, so the source cited is that official page itself.",
      verifiedOn: "2026-12-22"
    },
    {
      id: "moi-financial", cat: "police", urgent: false,
      nameAr: "الإدارة العامة لمكافحة جرائم الأموال العامة — وزارة الداخلية",
      nameEn: "General Department for Public Funds Crimes — Ministry of Interior",
      handlesAr: "قضايا النصب والاحتيال المالي الكبرى، والاستيلاء على أموال الناس بطرق احتيالية منظمة.",
      handlesEn: "Large-scale fraud and financial scams, and organised schemes that take people's money.",
      phones: [{ labelAr: "الإدارة (من دليل الجهات الشرطية)", labelEn: "Department line (police directory)", number: "0226846237" }],
      website: "https://moi.gov.eg/home/directorypolice",
      websiteLabelAr: "دليل الجهات الشرطية — وزارة الداخلية",
      websiteLabelEn: "Police directory — Ministry of Interior",
      stepsAr: ["الطريق العملي الأسرع غالبًا: محضر في قسم الشرطة بمكان الواقعة، ويتحوّل للإدارة المختصة.", "خد معاك كل الأدلة مطبوعة ورقم المحضر."],
      stepsEn: ["The practical route is usually a police report at the station where it happened; it is referred to the right department.", "Bring all evidence printed and keep the report number."],
      sourceUrl: "https://moi.gov.eg/home/directorypolice",
      sourceLabelAr: "صفحة «دليل الجهات الشرطية» على موقع وزارة الداخلية",
      verifiedOn: "2026-12-22"
    }
  ],

  faq: [
    { qAr: "هل «اتأكد» بتقول إن النشاط ده نصب؟", aAr: "لأ. المنصة ما بتصدرش أحكام ولا بتتهم حد. اللي بتعمله إنها تجمع اللي متاح وتقوله: ده اللي اتأكدنا منه، وده اللي اتقال من مستخدمين، وده اللي مش عارفينه. القرار في الآخر ليك.", qEn: "No. The platform does not rule on anyone and does not accuse. It gathers what is available and separates what we verified, what users reported, and what we do not know. The decision stays with you.", aEn: "No. The platform does not rule on anyone and does not accuse. It gathers what is available and separates what we verified, what users reported, and what we do not know. The decision stays with you." },
    { qAr: "يعني إيه «معلومات غير كافية»؟", aAr: "يعني ما لقيناش بيانات موثّقة كفاية عن الرقم أو الحساب اللي كتبته. ده مش دليل إن النشاط كويس ولا وحش — معناه إننا مش عارفين، وده في حد ذاته سبب تأخذ وقتك قبل ما تحوّل.", qEn: "It means we could not find enough verified data about the number or account you entered. That is not evidence the seller is good or bad — it means we do not know, which is itself a reason to slow down before paying.", aEn: "It means we could not find enough verified data about the number or account you entered. That is not evidence the seller is good or bad — it means we do not know, which is itself a reason to slow down before paying." },
    { qAr: "البلاغات بتظهر باسم مين؟", aAr: "باسم اللي قدّمها. كل بلاغ مكتوب عليه «بلاغ من مستخدم» مع تاريخ التقديم والأدلة المرفقة. المنصة بتنقل كلام مقدّم البلاغ وما بتتبنّاهوش كأنه نتيجة تحقيق منها.", qEn: "Under the name of the person who filed it. Every report reads “a report from a user”, with the filing date and the attached evidence. The platform relays what the reporter said; it does not adopt it as its own finding.", aEn: "Under the name of the person who filed it. Every report reads “a report from a user”, with the filing date and the attached evidence. The platform relays what the reporter said; it does not adopt it as its own finding." },
    { qAr: "هل أي حد يقدر ينشر بلاغ ضد أي حد؟", aAr: "لأ. البلاغ بيدخل مراجعة أولًا، وما بينشرش قبلها. البلاغ غير المراجع بيظهر كـ «قيد المراجعة» من غير أسماء أو اتهامات. وصاحب النشاط عنده مسار واضح للاعتراض والتصحيح، والاعتراض بيتسجّل جانب البلاغ.", qEn: "No. A report goes through moderation first and is not public before that. An unreviewed report shows only as “under review”, without names or accusations. A business owner has a visible route to object and correct, and the objection is recorded next to the report.", aEn: "No. A report goes through moderation first and is not public before that. An unreviewed report shows only as “under review”, without names or accusations. A business owner has a visible route to object and correct, and the objection is recorded next to the report." },
    { qAr: "إيه اللي بيتحفظ عني لما أقدّم بلاغ؟", aAr: "بيتحفظ حسابك أو المُعرِّف اللي بتقدّم بيه، وتاريخ التقديم، والأدلة اللي ترفعها، وكل إجراء مراجعة بيتاخد على البلاغ. البيانات دي هي سجل الحماية ليك وليه.", qEn: "Your account or handle, the filing date, the evidence you attach, and every moderation action taken on the report. That record is your protection as much as the business owner's.", aEn: "Your account or handle, the filing date, the evidence you attach, and every moderation action taken on the report. That record is your protection as much as the business owner's." },
    { qAr: "بحثت برقم وما طلعش حاجة. يعني الرقم آمن؟", aAr: "لأ، ومش معناه إنه خطر. معناه إن الرقم مش موجود عندنا ببيانات موثّقة. جرّب تدوّر بالاسم أو رابط الصفحة، واقرأ صفحة الأسئلة عن طريقة الفحص اليدوي.", qEn: "No — and it does not mean it is dangerous either. It means the number is not in our data with verified evidence. Try the name or the page link, and read the manual-check steps.", aEn: "No — and it does not mean it is dangerous either. It means the number is not in our data with verified evidence. Try the name or the page link, and read the manual-check steps." },
    { qAr: "المنصة بتاخد بيانات منين؟", aAr: "من مصادر معلنة: صفحات النشاط نفسه، الموقع الرسمي، وبيانات الجهات الرسمية اللي بنتحقق منها. كل نتيجة بتظهر بمصدرها وتاريخ آخر تحقق. مفيش نتيجة بتتولّد من غير مصدر.", qEn: "From published sources: the business's own pages, its website, and official bodies we verify. Every result shows its source and the date it was last checked. Nothing appears without a source.", aEn: "From published sources: the business's own pages, its website, and official bodies we verify. Every result shows its source and the date it was last checked. Nothing appears without a source." },
    { qAr: "أنا صاحب نشاط واتقدم ضدي بلاغ. أعمل إيه؟", aAr: "من صفحة النشاط فيه زر «اعترض على بلاغ». اكتب ردك وارفع ما يثبت كلامك. الاعتراض بيتسجّل باسمك جانب البلاغ، وبيتراجع بنفس المسار.", qEn: "On the business page there is an “object to a report” button. Write your response and attach what supports it. The objection is recorded under your name next to the report and reviewed the same way.", aEn: "On the business page there is an “object to a report” button. Write your response and attach what supports it. The objection is recorded under your name next to the report and reviewed the same way." },
    { qAr: "إيه اللي مش موجود في النسخة الحالية؟", aAr: "قاعدة البيانات والحسابات ورفع الأدلة للمراجعة محتاجة خادم (Supabase). لحد ما يتربط، البلاغات بتتحفظ على جهازك بس وبتظهر كمسودة محلية، والتحليل بالذكاء الاصطناعي للصور والمحادثات شغال كواجهة بس من غير نتائج.", qEn: "The database, accounts and evidence upload need a server (Supabase). Until it is connected, reports stay on your device as local drafts, and the AI analysis of screenshots and chats is an interface with no results behind it.", aEn: "The database, accounts and evidence upload need a server (Supabase). Until it is connected, reports stay on your device as local drafts, and the AI analysis of screenshots and chats is an interface with no results behind it." },
    { qAr: "هل أقدر أستخدم المنصة بالإنجليزي؟", aAr: "أيوه، من زر EN فوق. اللغة العربية هي الأساس والاتجاه RTL، والإنجليزي نسخة كاملة من الواجهة.", qEn: "Yes, from the EN button at the top. Arabic is the default with full RTL, and English is a complete interface translation.", aEn: "Yes, from the EN button at the top. Arabic is the default with full RTL, and English is a complete interface translation." }
  ],

  /* Demo records: fictional, shown only when demoMode is on, and labelled on every card. */
  demo: {
    businesses: [
      {
        id: "b-demo-1", demo: true,
        nameAr: "متجر تجريبي أ — بيانات للعرض", nameEn: "Demo store A — sample data",
        categoryAr: "أدوات منزلية", categoryEn: "Home goods",
        locationAr: "الإسكندرية (بيانات تجريبية)", locationEn: "Alexandria (sample)",
        identifiers: [
          { type: "phone", value: "01000000001", sourceAr: "الرقم معلن على صفحة النشاط", sourceEn: "Number published on the business page", sourceUrl: "https://example.com/demo-a", verified: true, checkedAt: "2026-12-01" },
          { type: "facebook", value: "demo.store.a", sourceAr: "صفحة فيسبوك مرتبطة بالرقم نفسه", sourceEn: "Facebook page linked to the same number", sourceUrl: "https://example.com/demo-a-fb", verified: true, checkedAt: "2026-12-01" },
          { type: "website", value: "demo-store-a.example", sourceAr: "موقع يعمل على HTTPS ويذكر نفس الرقم", sourceEn: "HTTPS site listing the same number", sourceUrl: "https://demo-store-a.example", verified: true, checkedAt: "2026-12-01" }
        ],
        reports: [],
        limitsAr: ["النشاط جديد نسبيًا ومفيش تاريخ طويل من التعاملات المسجلة.", "مفيش سجل تجاري متحقق منه."],
        limitsEn: ["The business is relatively new with no long trading record.", "No verified commercial registration."]
      },
      {
        id: "b-demo-2", demo: true,
        nameAr: "متجر تجريبي ب — بيانات للعرض", nameEn: "Demo store B — sample data",
        categoryAr: "إكسسوارات", categoryEn: "Accessories",
        locationAr: "غير معلن (بيانات تجريبية)", locationEn: "Not published (sample)",
        identifiers: [
          { type: "phone", value: "01000000002", sourceAr: "الرقم معلن في إعلان ممول", sourceEn: "Number published in a sponsored ad", sourceUrl: "https://example.com/demo-b", verified: true, checkedAt: "2026-12-02" },
          { type: "instagram", value: "demo.store.b", sourceAr: "حساب إنستجرام بلا رقم ولا عنوان", sourceEn: "Instagram account with no number or address", sourceUrl: "https://example.com/demo-b-ig", verified: false, checkedAt: "2026-12-02" }
        ],
        reports: [
          { id: "r-demo-1", code: "ETQ-DEMO-0001", demo: true, reporterAr: "مستخدم (بيانات عرض)", reporterEn: "User (sample)", submittedAt: "2026-12-05", categoryAr: "عدم تسليم بعد الدفع", categoryEn: "Paid, nothing delivered", status: "published", summaryAr: "قال إنه حوّل مبلغ مقدّم وما استلمش الطلب، ورفع صورة إيصال التحويل والمحادثة.", summaryEn: "Said they paid a deposit and received nothing, and attached the transfer receipt and the chat.", evidenceCount: 3 }
        ],
        limitsAr: ["البلاغ من مستخدم واحد ولم يُتحقق منه بشكل مستقل.", "الرقم مربوط بإعلان ممول، وصفحة إنستجرام غير موثّقة."],
        limitsEn: ["The report is from a single user and has not been independently verified.", "The number is tied to a sponsored ad, and the Instagram account is unverified."]
      },
      {
        id: "b-demo-3", demo: true,
        nameAr: "متجر تجريبي ج — بيانات للعرض", nameEn: "Demo store C — sample data",
        categoryAr: "ملابس", categoryEn: "Clothing",
        locationAr: "القاهرة (بيانات تجريبية)", locationEn: "Cairo (sample)",
        identifiers: [
          { type: "tiktok", value: "demo.store.c", sourceAr: "حساب تيك توك فقط، بلا رقم أو موقع", sourceEn: "TikTok account only, no number or site", sourceUrl: "https://example.com/demo-c", verified: false, checkedAt: "2026-12-03" },
          { type: "name", value: "متجر تجريبي ج", sourceAr: "اسم متكرر في أكثر من صفحة مختلفة", sourceEn: "Name repeated across several unrelated pages", sourceUrl: "https://example.com/demo-c-search", verified: false, checkedAt: "2026-12-03" }
        ],
        reports: [
          { id: "r-demo-2", code: "ETQ-DEMO-0002", demo: true, reporterAr: "مستخدم (بيانات عرض)", reporterEn: "User (sample)", submittedAt: "2026-12-08", categoryAr: "بيانات دفع مختلفة", categoryEn: "Different payment details", status: "under_review", summaryAr: "قال إن رقم التحويل المطلوب منه اتغيّر مرتين في نفس المحادثة.", summaryEn: "Said the transfer number he was given changed twice in the same conversation.", evidenceCount: 2 }
        ],
        limitsAr: ["الحساب غير موثّق ولا مربوط بأي بيانات معلنة.", "فيه بلاغ قيد المراجعة لم يُنشر بعد."],
        limitsEn: ["The account is unverified and tied to no published data.", "There is one report still under review, not published."]
      },
      {
        id: "b-demo-4", demo: true,
        nameAr: "متجر تجريبي د — بيانات للعرض", nameEn: "Demo store D — sample data",
        categoryAr: "مستلزمات موبايل", categoryEn: "Phone accessories",
        locationAr: "برج العرب (بيانات تجريبية)", locationEn: "Borg El Arab (sample)",
        identifiers: [
          { type: "phone", value: "01000000004", sourceAr: "الرقم معلن في صفحة النشاط والموقع", sourceEn: "Number published on the page and the site", sourceUrl: "https://example.com/demo-d", verified: true, checkedAt: "2026-12-04" },
          { type: "website", value: "demo-store-d.example", sourceAr: "موقع يعمل على HTTPS بنفس الرقم", sourceEn: "HTTPS site with the same number", sourceUrl: "https://demo-store-d.example", verified: true, checkedAt: "2026-12-04" }
        ],
        reports: [
          { id: "r-demo-3", code: "ETQ-DEMO-0003", demo: true, reporterAr: "مستخدم (بيانات عرض)", reporterEn: "User (sample)", submittedAt: "2026-11-28", categoryAr: "منتج مختلف عن الوصف", categoryEn: "Item not as described", status: "published", summaryAr: "قال إن المنتج اللي وصل مختلف عن الصور، وإن البائع رد ووافق على الاستبدال بعد المراجعة.", summaryEn: "Said the delivered item differed from the photos, and that the seller replied and agreed to a replacement after review.", evidenceCount: 4 },
          { id: "r-demo-4", code: "ETQ-DEMO-0004", demo: true, reporterAr: "صاحب النشاط (بيانات عرض)", reporterEn: "Business owner (sample)", submittedAt: "2026-12-01", categoryAr: "اعتراض على بلاغ", categoryEn: "Objection to a report", status: "published", summaryAr: "اعتراض صاحب النشاط: إنه عرض الاستبدال فعلًا وإن التأخير كان من شركة الشحن.", summaryEn: "Owner's objection: the replacement was offered and the delay came from the courier.", evidenceCount: 1 }
        ],
        limitsAr: ["البلاغ منشور ومُنسوب لصاحبه، ومعه اعتراض صاحب النشاط مسجّل.", "مفيش تحقق مستقل من واقعة الشحن."],
        limitsEn: ["The report is published and attributed to its author, with the owner's objection recorded alongside.", "The delivery claim has not been independently verified."]
      }
    ]
  }
};
