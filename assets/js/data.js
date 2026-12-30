/* ============================================================================
   EHAB ASHRAF — PORTFOLIO  ·  كل المحتوى في الملف ده / ALL CONTENT LIVES HERE
   ----------------------------------------------------------------------------
   Everything you will want to change is in this one file:
     · person   → name, email, WhatsApp, social links
     · copy     → every label and sentence, in English (en) and Arabic (ar)
     · work     → the project cards (title, text, live link, colour)
     · services → the services list
     · studio   → the live-demo block and the four principles
   Save the file, refresh the browser. Nothing needs compiling.

   To open the site in Arabic: set lang: 'ar' below.
   ========================================================================== */

window.SITE = {

  /* 'en' or 'ar' — the language the site opens in. */
  lang: 'en',

  person: {
    first: 'Ehab',
    last: 'Ashraf',
    email: 'ayhabashrf30@gmail.com',
    whatsapp: '201091505674',            // digits only, with country code
    phones: ['01091505674', '01024422021'],
    allLinks: 'https://twet-link-e7abashraf.vercel.app', // tracking link -> redirects to twet.link/e7abashraf
    instapay: 'ehab__ashraf',
    instapayLink: 'https://ipn.eg/S/ehab__ashraf/instapay/6vGAnV',
    vodafoneCash: ['01024422021', '01091505674'],
    socials: [
      { label: 'Facebook',  href: 'https://facebook.com/ayhabashrfkshkt' },
      { label: 'Instagram', href: 'https://instagram.com/ehab_ashraf.3' },
      { label: 'TikTok',    href: 'https://tiktok.com/@e7abashraf' },
      { label: 'GitHub',    href: 'https://github.com/ayhabashrf30-max' },
      { label: 'LinkedIn',  href: 'https://linkedin.com/in/ehabashraf1' }
    ]
  },

  /* ------------------------------------------------------------------ text */
  copy: {
    en: {
      htmlTitle: 'Ehab Ashraf — Front-end developer',
      nav: { work: 'Work', services: 'Services', studio: 'Studio', contact: 'Contact' },
      menu: 'Menu',
      close: 'Close',
      langSwitch: 'العربية',

      heroEyebrow: 'Portfolio 2026',
      heroRole: 'Front-end developer',
      heroPlace: 'Kafr El Sheikh, Egypt',
      heroStatement: 'I build responsive websites, e-invitations and management systems that look sharp on every phone.',
      ctaWork: 'See my work',
      ctaEmail: 'Email me',
      scroll: 'Scroll',

      reachKicker: 'Reach me fast',
      reachTitle: 'All my links, up top.',
      allLinks: 'All my links',
      callMe: 'Call',
      payKicker: 'Payments',
      payTitle: 'Pay me easily',
      instapayLabel: 'InstaPay',
      vodafoneLabel: 'Vodafone Cash',
      copy: 'Copy',
      copied: 'Copied ✓',

      aboutKicker: 'About me',
      aboutTitle: 'Real work, real people.',
      aboutBody: 'I\u2019m a Computer Science student from Kafr El Sheikh, Egypt, building real products people actually use: a medical directory for my city, wedding invitations couples share with pride, and systems that keep important data safe. I care how it looks on your phone, not just how it compiles.',
      stats: [
        { value: '5',    label: 'live sites' },
        { value: '100%', label: 'mobile-first' },
        { value: 'days', label: 'idea to live link' }
      ],

      dividerWord: 'WORK',
      workKicker: 'Selected work',
      workTitle: 'Five live sites',
      workNote: 'Every card opens the real thing. No mockups, no screenshots of screenshots.',
      cardCta: 'Open live site',

      servicesKicker: 'What I do',
      servicesTitle: 'Services',
      servicesNote: 'Front-end, invitations, systems and profiles, designed phone-first and checked on real screens.',

      studioKicker: 'Live demo',
      studioTitle: 'Doktorna KFS',
      studioMeta: 'Medical directory \u00b7 Kafr El Sheikh',
      studioCta: 'Open the live site',
      studioNote: 'Doctors, pharmacies, labs and hospitals across the governorate, with search, filters and nearest-first sorting.',
      principles: [
        { title: 'Design first',        desc: 'Colours, type and motion before a line of code.' },
        { title: 'Phone-first always',  desc: 'Built and checked at phone width, where the visitors are.' },
        { title: 'Real data, no fakes', desc: 'Real names, real numbers, real places.' },
        { title: 'Support after launch',desc: 'Edits and fixes after your site goes live.' }
      ],

      contactKicker: 'Contact',
      contactTitle: 'Let\u2019s build yours.',
      contactBody: 'Tell me what you need and when you need it. I answer within a day, and I will tell you honestly if the deadline works.',
      contactEmail: 'Send an email',
      contactWhatsapp: 'WhatsApp me',
      contactEmailLabel: 'Email',
      contactWhatsappLabel: 'WhatsApp',

      footerNote: 'Kafr El Sheikh, Egypt \u2014 working worldwide',
      backToTop: 'Back to top'
    },

    ar: {
      htmlTitle: 'إيهاب أشرف — مطور واجهات أمامية',
      nav: { work: 'أعمالي', services: 'خدماتي', studio: 'الاستوديو', contact: 'تواصل' },
      menu: 'القائمة',
      close: 'إغلاق',
      langSwitch: 'English',

      heroEyebrow: 'بورتفوليو ٢٠٢٦',
      heroRole: 'مطور واجهات أمامية',
      heroPlace: 'كفر الشيخ، مصر',
      heroStatement: 'ببني مواقع متجاوبة، دعوات إلكترونية، وأنظمة إدارة بتظهر بشكل محترم على أي موبايل.',
      ctaWork: 'شوف شغلي',
      ctaEmail: 'ابعت إيميل',
      scroll: 'انزل',

      reachKicker: 'تواصل سريع',
      reachTitle: 'كل روابطي فوق على طول.',
      allLinks: 'كل روابطي',
      callMe: 'اتصال',
      payKicker: 'الدفع',
      payTitle: 'ادفع بسهولة',
      instapayLabel: 'انستا باي',
      vodafoneLabel: 'فودافون كاش',
      copy: 'نسخ',
      copied: 'اتنسخ ✓',

      aboutKicker: 'عني',
      aboutTitle: 'شغل حقيقي لناس حقيقية.',
      aboutBody: 'طالب علوم حاسب من كفر الشيخ، ببني حاجات حقيقية الناس بتستخدمها فعلًا: دليل طبي لمدينتي، دعوات فرح الناس بتفتخر إنها تبعتها، وأنظمة بتحفظ بيانات مهمة. يهمني شكل الحاجة على موبايلك، مش بس إن الكود يشتغل.',
      stats: [
        { value: '٥',      label: 'مواقع شغالة' },
        { value: '١٠٠٪',   label: 'موبايل فيرست' },
        { value: 'أيام',   label: 'من الفكرة للرابط' }
      ],

      dividerWord: 'أعمال',
      workKicker: 'أعمال مختارة',
      workTitle: 'خمس مواقع شغالة',
      workNote: 'كل كارت بيفتح الموقع الحقيقي. مفيش موك أب.',
      cardCta: 'افتح الموقع',

      servicesKicker: 'بعمل إيه',
      servicesTitle: 'الخدمات',
      servicesNote: 'واجهات أمامية، دعوات، أنظمة، وبروفايلات — مصممة للموبايل ومتأكد منها على شاشات حقيقية.',

      studioKicker: 'ديمو لايف',
      studioTitle: 'دكتورنا كفر الشيخ',
      studioMeta: 'دليل طبي · كفر الشيخ',
      studioCta: 'افتح الموقع',
      studioNote: 'أطباء وصيدليات ومعامل ومستشفيات في كل المحافظة، مع بحث وفلاتر وترتيب بالأقرب.',
      principles: [
        { title: 'التصميم الأول',   desc: 'ألوان وتايب وحركة قبل أول سطر كود.' },
        { title: 'الموبايل دايمًا', desc: 'مبني ومتراجع على عرض الموبايل، هناك الزوار فعلًا.' },
        { title: 'بيانات حقيقية',   desc: 'أسماء وأرقام وأماكن حقيقية، مفيش حاجة متألفة.' },
        { title: 'دعم بعد النشر',   desc: 'تعديلات وإصلاحات بعد ما موقعك يطلع.' }
      ],

      contactKicker: 'تواصل',
      contactTitle: 'يلا نبني بتاعك.',
      contactBody: 'قولي محتاج إيه وامتى. برد في خلال يوم، وهقولك بصراحة لو الميعاد ينفع.',
      contactEmail: 'ابعت إيميل',
      contactWhatsapp: 'كلمني واتساب',
      contactEmailLabel: 'الإيميل',
      contactWhatsappLabel: 'واتساب',

      footerNote: 'كفر الشيخ، مصر — بشتغل عن بعد',
      backToTop: 'لأعلى'
    }
  },

  /* ---------------------------------------------------------------- projects
     Copy a block to add a project. `tone` picks the card colour:
     violet | peach | ice | mint | plum.  `href` is the live link.
     `alt` is the name shown in the other script, so Arabic names stay readable. */
  work: [
    {
      id: 'doktorna', index: '01', tone: 'violet', art: 'assets/img/work-1.jpg', year: '2026',
      href: 'https://doktorna-kfs.vercel.app',
      en: { title: 'Doktorna KFS', category: 'Medical directory', blurb: 'Doctors, pharmacies, labs and hospitals across Kafr El Sheikh, with search, filters and nearest-first sorting.' },
      ar: { title: 'دكتورنا كفر الشيخ', category: 'دليل طبي', blurb: 'أطباء وصيدليات ومعامل ومستشفيات في كل كفر الشيخ، مع بحث وفلاتر وترتيب بالأقرب.' },
      alt: { en: 'دكتورنا كفر الشيخ', ar: 'Doktorna KFS' }
    },
    {
      id: 'sayed-sara', index: '02', tone: 'peach', art: 'assets/img/work-2.jpg', year: '2026',
      href: 'https://sayed-sara-wedding.vercel.app',
      en: { title: 'Sayed & Sara', category: 'E-invitation', blurb: 'A golden wedding invitation with music, a heart-marked calendar and a fullscreen, share-ready layout.' },
      ar: { title: 'سيد وسارة', category: 'دعوة إلكترونية', blurb: 'دعوة فرح ذهبية بموسيقى وتقويم عليه علامة قلب، وتصميم يفتح فل سكرين وجاهز للمشاركة.' },
      alt: { en: 'سيد وسارة', ar: 'Sayed & Sara' }
    },
    {
      id: 'azkar', index: '03', tone: 'ice', art: 'assets/img/work-3.jpg', year: '2026',
      href: 'https://azkar-moslem.vercel.app',
      en: { title: 'Azkar', category: 'Web app', blurb: 'Morning, evening, sleep and after-prayer remembrances in a calm, readable design.' },
      ar: { title: 'أذكار', category: 'تطبيق ويب', blurb: 'أذكار الصباح والمساء والنوم وبعد الصلاة في تصميم هادي وسهل القراءة.' },
      alt: { en: 'أذكار', ar: 'Azkar' }
    },
    {
      id: 'gabha', index: '04', tone: 'mint', art: 'assets/img/work-4.jpg', year: '2026',
      href: 'https://elgabha-elwatanya-2.vercel.app',
      en: { title: 'National Front Party', category: 'Editorial site', blurb: 'A party site with about, leadership, program, governorate secretariats, news and membership.' },
      ar: { title: 'الجبهة الوطنية', category: 'موقع مؤسسي', blurb: 'موقع حزب: عن الحزب، القيادات، البرنامج، أمانات المحافظات، الأخبار، والعضوية.' },
      alt: { en: 'الجبهة الوطنية', ar: 'National Front Party' }
    },
    {
      id: 'zakat', index: '05', tone: 'plum', art: 'assets/img/work-5.jpg', year: '2026',
      href: 'https://zakat-elkomtaweel.vercel.app',
      en: { title: 'Zakat El-Komtaweel', category: 'Public site', blurb: 'The committee\u2019s work, projects, board and the ways to donate or take part.' },
      ar: { title: 'لجنة زكاة الكوم الطويل', category: 'موقع جمعية', blurb: 'شغل اللجنة ومشاريعها ومجلس إدارتها وطرق التبرع والمشاركة.' },
      alt: { en: 'لجنة زكاة الكوم الطويل', ar: 'Zakat El-Komtaweel' }
    }
  ],

  /* ---------------------------------------------------------------- services */
  services: [
    {
      en: { name: 'Front-end development', desc: 'Clean, fast, responsive interfaces with HTML, CSS and JavaScript, designed phone-first and verified on real screens.' },
      ar: { name: 'تطوير واجهات أمامية', desc: 'واجهات نظيفة وسريعة ومتجاوبة بـ HTML وCSS وجافاسكريبت، مصممة للموبايل ومتراجع عليها على شاشات حقيقية.' },
      tags: ['HTML5', 'CSS3', 'JavaScript', 'Responsive', 'PWA']
    },
    {
      en: { name: 'E-invitations', desc: 'Wedding and engagement invitations with music, countdowns, calendars and share previews that open beautifully on WhatsApp.' },
      ar: { name: 'دعوات إلكترونية', desc: 'دعوات فرح وخطوبة بموسيقى وعدّ تنازلي وتقويم ومعاينة مشاركة بتفتح حلوة على واتساب.' },
      tags: ['Weddings', 'Engagements', 'Music', 'Countdown']
    },
    {
      en: { name: 'Management systems', desc: 'Practical systems for committees and small teams: records, search, statistics and safe data export and import.' },
      ar: { name: 'أنظمة إدارة', desc: 'أنظمة عملية للجان والفرق الصغيرة: سجلات، بحث، إحصائيات، وتصدير واستيراد آمن للبيانات.' },
      tags: ['Dashboards', 'Search', 'Statistics', 'Backup']
    },
    {
      en: { name: 'Profiles & business sites', desc: 'Personal profiles and business pages with tap-to-call, WhatsApp ordering and a premium look that builds trust.' },
      ar: { name: 'بروفايلات ومواقع أعمال', desc: 'بروفايلات شخصية وصفحات أعمال فيها اتصال بضغطة، طلب على واتساب، وشكل محترم يبني ثقة.' },
      tags: ['Profiles', 'Business', 'WhatsApp', 'SEO basics']
    }
  ],

  /* ------------------------------------------------------- live demo + studio */
  studio: {
    href: 'https://doktorna-kfs.vercel.app',
    image: 'assets/img/studio.jpg'
  }
};
