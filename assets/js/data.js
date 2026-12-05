/* ==========================================================================
   GreenSol Services: SITE CONTENT
   --------------------------------------------------------------------------
   Every page reads its business details, prices, testimonials, team, FAQ
   and dashboard data from this one file, so the demo can be turned into the
   real site by editing values here.

   Search for "DEMO" to find placeholder values to replace before launch.
   Images are Unsplash photo IDs (the part after "photo-" in an
   images.unsplash.com URL). Swap an ID to change a photo everywhere.
   ========================================================================== */
(function () {
  'use strict';

  /* Pakistani rupee label used inside this file, e.g. rs(15000) → "Rs 15,000".
     The rest of the site uses GS.money(), which formats the same way. */
  const rs = (n) => 'Rs ' + Math.round(Number(n)).toLocaleString('en-PK');

  /* ------------------------------------------------------------------------
     PRICE LIST (DEMO): single source of truth, in Pakistani rupees (PKR).
     Used by the pricing page, cost calculator, quote form and home page.
     ------------------------------------------------------------------------ */
  const PRICES = {
    planSet: 15000,        // Residential solar system design / plan set, per project
    peStamp: 10000,        // One engineer stamp (structural OR electrical)
    bothStamps: 18000,     // Structural + electrical stamps on one project
    permitting: 12000,     // Building / housing society NOC handling, per project
    interconnection: 25000,// Net metering application & approval handling
    siteSurvey: 8000,      // Site survey review
    proposal: 5000,        // Sales proposal + shade report
    battery: 6000,         // Battery / hybrid add-on to a design
    rush: 7500,            // Rush 12-hour delivery
    wetStamp: 3500,        // Printed stamped copies + courier
  };

  /* KEY NUMBERS (DEMO): reused in several places across the site. */
  const KEY = {
    planSets: 1500,         // solar systems designed
    approvalRate: 98,       // % approved on first submission
    turnaroundHrs: 24,      // average design turnaround
    cities: 40,             // cities served
    installers: '250+',     // installer partners
  };

  /* "Typical provider" prices used for the savings comparison (DEMO estimates, PKR). */
  const TYPICAL = {
    planSet: 25000, peStamp: 15000, bothStamps: 28000, permitting: 20000, interconnection: 40000,
    siteSurvey: 12000, proposal: 8000, battery: 10000, rush: 12000, wetStamp: 5000,
  };

  window.GS_DATA = {
    /* ----------------------------------------------------------------------
       COMPANY & CONTACT
       ---------------------------------------------------------------------- */
    company: {
      name: 'GreenSol Services',
      shortName: 'GreenSol',
      domain: 'greensolservices.com',
      tagline: 'Solar designs, engineer stamps and net metering approvals for installers across Pakistan.',
      email: 'info@greensolservices.com',
      phone: '+92 300 1234567',            // DEMO number
      phoneHref: '+923001234567',          // DEMO, used for tel: links
      whatsapp: '923001234567',            // DEMO, country code + number, digits only (wa.me link)
      whatsappText: "Hi GreenSol! I'd like a quote for a solar design and net metering approval.",
      address: {                           // DEMO office address
        street: 'Office 12, 3rd Floor, Main Boulevard',
        area: 'Gulberg III',
        city: 'Lahore',
        country: 'Pakistan',
        postcode: '54660',
      },
      mapQuery: 'Main Boulevard, Gulberg III, Lahore, Pakistan', // DEMO, what the contact-page map centers on
      hours: {
        label: 'Mon–Sat, 9 AM–6 PM (PKT)',
        zoneLabel: 'Pakistan time, PKT',
        timezone: 'Asia/Karachi',          // open/closed status is worked out in Pakistan time
        openDays: [1, 2, 3, 4, 5, 6],      // 0 = Sunday … 6 = Saturday
        openHour: 9,
        closeHour: 18,
      },
      founded: 2018,                       // DEMO
      approvalRate: KEY.approvalRate + '%',
      trustLine: 'Trusted by ' + KEY.installers + ' installers',
      responseTime: 'within 1 business hour',
      promo: 'Your first residential solar design is free.',
      promoShort: 'First solar design free.',
      serviceArea: 'Serving all major cities of Pakistan',
      cities: ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Sialkot', 'Gujranwala', 'Okara'],
      social: {                            // DEMO, replace with real profile URLs
        linkedin: 'https://www.linkedin.com/',
        facebook: 'https://www.facebook.com/',
        instagram: 'https://www.instagram.com/',
        x: 'https://x.com/',
        youtube: 'https://www.youtube.com/',
      },
    },

    /* ----------------------------------------------------------------------
       PHOTOS (Unsplash IDs)
       ---------------------------------------------------------------------- */
    images: {
      hero: '1624397640148-949b1732bb0a',        // Installer carrying a panel on a roof
      whyUs: '1621905252507-b35492cc74b4',       // Electrician in a hard hat
      ctaTexture: '1625301840055-7c1b7198cfc0',  // Close-up of solar cells
      login: '1497435334941-8c899ee9e8e9',       // Aerial solar farm
      megaMenu: '1613665813446-82a78c468a1d',    // Rooftop array at sunset
      aboutTeam: '1552664730-d307ca884978',      // Team planning session
      aboutRooftop: '1611365892117-00ac5ef43c90',// Commercial rooftop solar
      servicesHero: '1509391366360-2e959784a276',// Solar array under clouds
      contact: '1508514177221-188b1cf16e9d',     // Solar array, blue sky

      // Home page (one per section; services and steps follow the order of the data below)
      homeHeroArray: '1508514177221-188b1cf16e9d',     // Hero slide 2: commercial solar array
      homeHeroPlans: '1454165804606-c3d57bc86b40',     // Hero slide 3: engineers reviewing drawings
      homeStatsTexture: '1625301840055-7c1b7198cfc0',  // Stats band: solar cells (blurred)
      homeAhj: '1477959858617-67f85cf4f1df',           // AHJ tool: city skyline from above
      homeWhy: '1621905251918-48416bd8575a',           // Why us: electrician working at a meter
      homeSavings: '1655300256486-4ec7251bf84e',       // Savings: home with rooftop solar
      homeTestimonials: '1559302504-64aae6ca6b6d',     // Testimonials: installer wiring a panel (blurred)
      homeCta: '1611365892117-00ac5ef43c90',           // Final CTA: solar field at sunset
    },

    /* Home page service-card photos, keyed by service id */
    serviceImages: {
      'plan-sets': ['1503387837-b154d5074bd2', 'Hand drafting a plan drawing with a scale ruler'],
      'pe-stamps': ['1450101499163-c8848c66ca85', 'Engineer signing off a printed document with a pen'],
      permitting: ['1523292562811-8fa7962a78c8', 'Stone columns at the entrance of a civic government building'],
      interconnection: ['1509390144018-eeaf65052242', 'Electricity grid substation transformer and power lines under a blue sky'],
      'site-survey': ['1542336391-ae2936d8efe4', 'Crew in hard hats carrying a solar panel across a tiled roof'],
      proposals: ['1460925895917-afdab827c52f', 'Laptop showing a dashboard of charts and graphs'],
    },

    /* Home page "How it works" photos, in step order */
    stepImages: [
      ['1563986768609-322da13575f3', 'Hands typing on a laptop while holding a phone'],
      ['1551434678-e076c223a692', 'Designers working side by side at computer screens'],
      ['1586282391129-76a6df230234', 'Application form on a clipboard beside a laptop'],
      ['1613665813446-82a78c468a1d', 'Finished rooftop solar installation at sunset'],
    ],


    /* ----------------------------------------------------------------------
       HOME: STATS BAND (DEMO numbers)
       ---------------------------------------------------------------------- */
    stats: [
      { value: KEY.planSets, suffix: '+', label: 'Systems designed' },
      { value: KEY.approvalRate, suffix: '%', label: 'First-time approval rate' },
      { value: KEY.turnaroundHrs, suffix: 'h', label: 'Average design turnaround' },
      { value: KEY.cities, suffix: '+', label: 'Cities served' },
    ],

    /* ----------------------------------------------------------------------
       SERVICES: used by the home cards, mega menu, footer and services page
       ---------------------------------------------------------------------- */
    services: [
      {
        id: 'plan-sets',
        icon: 'file-text',
        title: 'Solar Design & Plan Sets',
        menuLine: 'Residential & commercial drawings',
        short: 'Complete system designs and drawings, built to your DISCO’s net metering rules.',
        description: 'Clean, complete drawings that DISCO engineers approve the first time, for rooftop, ground-mount and hybrid battery systems.',
        bullets: ['Site, roof and structure layouts', 'Single-line diagram and electrical calcs', 'Panel, inverter and cable schedules', 'Battery (hybrid) and EV charger add-ons'],
        turnaround: '24 hours',
        priceFrom: PRICES.planSet,
        priceUnit: 'per project',
        quoteKey: 'plan-set',
        image: '1503387762-592deb58ef4e',
        alt: 'Engineer drafting a solar plan set with a ruler on a blueprint',
      },
      {
        id: 'pe-stamps',
        icon: 'stamp',
        title: 'Engineer Stamps',
        menuLine: 'Structural & electrical, PEC registered',
        short: 'Structural and electrical review and stamps by PEC-registered engineers.',
        description: 'PEC-registered engineers review your design, run the calculations and stamp it, digitally or on printed copies.',
        bullets: ['Structural checks for roofs and steel structures', 'Electrical calcs, cable sizing and protection', 'Digital stamps or printed stamped copies', 'PEC-registered engineers, accepted nationwide'],
        turnaround: '24–48 hours',
        priceFrom: PRICES.peStamp,
        priceUnit: 'per stamp',
        quoteKey: 'pe-stamps',
        image: '1450101499163-c8848c66ca85',
        alt: 'Engineer signing solar engineering documents',
      },
      {
        id: 'permitting',
        icon: 'send',
        title: 'Building & Society NOCs',
        menuLine: 'Submit, track & clear objections',
        short: 'We file building and housing society NOCs, track them and answer every objection.',
        description: 'Hand off the paperwork. We apply to the building authority or housing society, follow up daily and handle objections until your NOC is issued.',
        bullets: ['Society and building authority applications', 'Daily tracking and status updates', 'Fast responses to objections', 'Official fees paid for you at cost'],
        turnaround: 'Submitted in 1–2 days',
        priceFrom: PRICES.permitting,
        priceUnit: 'per project',
        quoteKey: 'permitting',
        image: '1586281380349-632531db7ed4',
        alt: 'Approval checklist on a clipboard next to a laptop',
      },
      {
        id: 'interconnection',
        icon: 'plug',
        title: 'Net Metering Approval',
        menuLine: 'DISCO applications to approval',
        short: 'Net metering files submitted to your DISCO and tracked through to approval.',
        description: 'We prepare the complete net metering file, submit it to your local electricity company (DISCO) and follow up until your green meter is installed.',
        bullets: ['Complete net metering file prepared', 'DISCO forms and single-line diagrams', 'Follow-ups through DISCO and NEPRA approval', 'Bidirectional (green) meter installation tracked'],
        turnaround: 'Filed in 1–2 days',
        priceFrom: PRICES.interconnection,
        priceUnit: 'per project',
        quoteKey: 'interconnection',
        image: '1473341304170-971dccb5ac1e',
        alt: 'High-voltage power transmission towers at sunset',
      },
      {
        id: 'site-survey',
        icon: 'camera',
        title: 'Site Survey Support',
        menuLine: 'Checklists & remote photo review',
        short: 'Photo checklists and remote reviews so crews get it right once.',
        description: 'Give your crews a clear survey checklist. We review photos and measurements remotely and flag issues before design starts.',
        bullets: ['Survey checklists and photo guides', 'Remote review of photos and measurements', 'Roof, structure and main DB checks', 'Issues flagged before design starts'],
        turnaround: 'Same day',
        priceFrom: PRICES.siteSurvey,
        priceUnit: 'per project',
        quoteKey: 'site-survey',
        image: '1559302504-64aae6ca6b6d',
        alt: 'Installer in work gloves wiring a solar panel on site',
      },
      {
        id: 'proposals',
        icon: 'presentation',
        title: 'Sales Proposals',
        menuLine: 'Shade analysis & savings reports',
        short: 'Branded proposals with shade analysis that help your reps close.',
        description: 'Win more homeowners with accurate layouts, shade reports and savings estimates in rupees, branded with your logo.',
        bullets: ['Panel layouts on satellite imagery', 'Shade analysis and production estimates', 'Savings, payback and financing options', 'White-labeled with your branding'],
        turnaround: '2–4 hours',
        priceFrom: PRICES.proposal,
        priceUnit: 'per project',
        quoteKey: 'proposal',
        image: '1460925895917-afdab827c52f',
        alt: 'Laptop showing solar production and savings charts',
      },
    ],

    /* HOME: "How it works" */
    steps: [
      { icon: 'cloud-upload', title: 'Upload project', text: 'Send site photos, an electricity bill and your equipment.', time: '2 minutes' },
      { icon: 'compass', title: 'We design', text: 'Engineers draft a design built for your DISCO.', time: '24 hours' },
      { icon: 'stamp', title: 'Stamp & submit', text: 'A PEC-registered engineer stamps it, then we file it with your DISCO.', time: '24–48 hours' },
      { icon: 'badge-check', title: 'Approved', text: 'We clear every objection until your net metering is approved.', time: 'Ready to install' },
    ],

    /* HOME: "Why choose us" */
    whyUs: [
      { icon: 'zap', title: 'Designs in 24 hours', text: 'Fast, reliable delivery, so crews never wait on paperwork.' },
      { icon: 'shield-check', title: KEY.approvalRate + '% first-time approval', text: 'Every design passes a 3-step quality check before delivery.' },
      { icon: 'map', title: KEY.cities + '+ cities', text: 'PEC-registered engineers who know every DISCO, from Karachi to Peshawar.' },
      { icon: 'unlock', title: 'No minimums, no contracts', text: 'Order one project or one thousand. Pay as you go.' },
    ],

    /* ----------------------------------------------------------------------
       PRICING (all amounts in PKR, DEMO)
       ---------------------------------------------------------------------- */
    pricing: {
      prices: PRICES,
      typical: TYPICAL,
      plans: [
        {
          id: 'plan-set',
          name: 'Residential Solar Design',
          price: PRICES.planSet,
          unit: 'per project',
          desc: 'Approval-ready drawings for any home solar system.',
          features: ['Site, roof & structure layouts', 'Single-line diagram & calcs', 'Panel, inverter & cable schedules', 'Free revisions for DISCO objections', 'Delivered in 24 hours'],
          cta: 'Order a design',
          href: 'quote.html?service=plan-set',
        },
        {
          id: 'pe-stamp',
          name: 'Engineer Stamp',
          price: PRICES.peStamp,
          unit: 'per stamp',
          desc: 'Structural or electrical review and stamp by a PEC-registered engineer.',
          features: ['Structural or electrical', 'Load calcs or cable sizing', 'Digital stamp in 24–48 hours', 'Printed stamped copies available', 'Accepted by all DISCOs'],
          cta: 'Order a stamp',
          href: 'quote.html?service=pe-stamp',
        },
        {
          id: 'both-stamps',
          name: 'Both Engineer Stamps',
          price: PRICES.bothStamps,
          unit: 'per project',
          badge: 'Best value',
          popular: true,
          desc: 'Structural and electrical stamps together. Save ' + rs(PRICES.peStamp * 2 - PRICES.bothStamps) + '.',
          features: ['Structural + electrical stamps', 'Full calc package included', 'Digital stamps in 24–48 hours', 'One engineer of record', 'Priority engineer review'],
          cta: 'Order both stamps',
          href: 'quote.html?service=both-stamps',
        },
        {
          id: 'commercial',
          name: 'Commercial & Industrial',
          price: null,
          priceLabel: 'Custom',
          unit: 'quote in 1 business day',
          desc: 'Shops, offices, factories and agricultural projects of any size.',
          features: ['Dedicated engineering team', 'Stamped structural & electrical', 'Net metering & NEPRA support', 'Project manager on every job', 'Portfolio & volume pricing'],
          cta: 'Request a quote',
          href: 'quote.html?type=commercial',
        },
      ],
      addOns: [
        { key: 'permitting', name: 'Building & society NOC', icon: 'send', unit: 'per project' },
        { key: 'interconnection', name: 'Net metering approval', icon: 'plug', unit: 'per project' },
        { key: 'siteSurvey', name: 'Site survey review', icon: 'camera', unit: 'per project' },
        { key: 'proposal', name: 'Sales proposal + shade report', icon: 'presentation', unit: 'per project' },
        { key: 'battery', name: 'Battery / hybrid add-on', icon: 'battery', unit: 'per design' },
        { key: 'rush', name: 'Rush delivery (12 hours)', icon: 'zap', unit: 'per design' },
        { key: 'wetStamp', name: 'Printed stamped copies + courier', icon: 'stamp', unit: 'per set' },
      ],
      /* Monthly volume discount tiers (projects per month) */
      volumeTiers: [
        { min: 1, max: 9, label: '1–9', discount: 0 },
        { min: 10, max: 24, label: '10–24', discount: 5 },
        { min: 25, max: 49, label: '25–49', discount: 10 },
        { min: 50, max: 99, label: '50–99', discount: 15 },
        { min: 100, max: Infinity, label: '100+', discount: 20 },
      ],
      /* "GreenSol vs typical provider" table: true/false render as icons */
      comparison: [
        { label: 'Design turnaround', us: '24 hours', them: '3–5 business days' },
        { label: 'Residential solar design', us: rs(PRICES.planSet), them: rs(TYPICAL.planSet) + '+' },
        { label: 'Both engineer stamps', us: rs(PRICES.bothStamps), them: rs(TYPICAL.bothStamps) + '+' },
        { label: 'Minimum order', us: 'None', them: 'Often 10+ per month' },
        { label: 'Revisions for DISCO objections', us: 'Free', them: 'Extra fees' },
        { label: 'Live project tracking portal', us: true, them: false },
        { label: 'Dedicated project manager', us: true, them: false },
        { label: 'Coverage', us: KEY.cities + '+ cities, every DISCO', them: 'One or two cities' },
      ],
    },

    /* ----------------------------------------------------------------------
       TESTIMONIALS (DEMO: sample names and companies, shown as "Sample")
       ---------------------------------------------------------------------- */
    testimonials: [
      {
        quote: 'We used to wait a week for designs. GreenSol turns them around overnight, and our net metering files have never moved faster.',
        name: 'Ali Raza', role: 'Operations Manager', company: 'Sunrise Energy', location: 'Lahore',
        photo: '1507003211169-0a1dd7228f2d',
      },
      {
        quote: 'Their team handles every K-Electric objection for us. My crews stay on rooftops instead of waiting at the customer centre.',
        name: 'Mahnoor Iqbal', role: 'Founder & CEO', company: 'Bright Future Solar', location: 'Karachi',
        photo: '1494790108377-be9c29b29330',
      },
      {
        quote: 'Clear pricing, no minimums and real engineers who pick up the phone. The easiest vendor we work with.',
        name: 'Imran Qureshi', role: 'Director of Projects', company: 'Indus Power EPC', location: 'Islamabad',
        photo: '1500648767791-00dcc994a43e',
      },
      {
        quote: 'The client portal changed how we work. I see every project at a glance and download stamped designs in one click.',
        name: 'Zainab Farooq', role: 'Net Metering Lead', company: 'Crescent Solar', location: 'Faisalabad',
        photo: '1508214751196-bcfd4ca60f91',
      },
    ],

    /* ----------------------------------------------------------------------
       FAQ: grouped. The home page shows the first question of each group.
       ---------------------------------------------------------------------- */
    faqs: [
      {
        id: 'ordering', title: 'Ordering', icon: 'clipboard-check',
        items: [
          { q: 'How do I place an order?', a: 'Click “Get a Free Quote” or sign in to the client portal, choose your services and upload your site photos and electricity bill. It takes about two minutes.' },
          { q: 'What do you need to start a design?', a: 'Site photos (roof, main distribution board and meter), a recent electricity bill, roof measurements and your equipment choices. We send a simple survey checklist if you need one.' },
          { q: 'Can I order just one project?', a: 'Yes. There is no minimum order and no contract. Order one design or one hundred, whenever you need them.' },
          { q: 'How do I track my projects?', a: 'Every order appears in your client portal with live status, documents and messages from your project team.' },
          { q: 'Is my first design really free?', a: 'Yes. New clients get their first residential solar design at no charge (worth ' + rs(PRICES.planSet) + '), so you can judge our quality risk-free.' },
        ],
      },
      {
        id: 'pricing', title: 'Pricing', icon: 'banknote',
        items: [
          { q: 'How much does a residential solar design cost?', a: 'A residential solar design (plan set) is ' + rs(PRICES.planSet) + ' per project, including any revisions requested by the DISCO.' },
          { q: 'How much do engineer stamps cost?', a: 'One structural or electrical stamp is ' + rs(PRICES.peStamp) + '. Both stamps on the same project are ' + rs(PRICES.bothStamps) + '.' },
          { q: 'How much does net metering approval cost?', a: 'We handle the full net metering application and approval for ' + rs(PRICES.interconnection) + ' per project. A site survey review is ' + rs(PRICES.siteSurvey) + '. Commercial and industrial projects get a custom quote.' },
          { q: 'Do you offer volume discounts?', a: 'Yes. Discounts start at 10 projects per month and reach 20% at 100+ projects per month. Use the cost calculator on our pricing page to see your rate.' },
          { q: 'Are DISCO and government fees included?', a: 'No. DISCO application fees, meter costs and NEPRA licence fees are passed through at cost, with no markup.' },
          { q: 'How do I pay?', a: 'Pay by bank transfer (IBFT), JazzCash or Easypaisa. Teams with steady volume can be invoiced weekly or monthly.' },
        ],
      },
      {
        id: 'turnaround', title: 'Turnaround', icon: 'clock',
        items: [
          { q: 'How fast will I get my design?', a: 'Most residential designs are delivered within 24 hours of receiving complete information. Rush 12-hour delivery is available for ' + rs(PRICES.rush) + '.' },
          { q: 'How long do engineer stamps take?', a: 'Digital stamps typically take 24–48 hours. Printed stamped copies are couriered the next working day.' },
          { q: 'How long does net metering approval take?', a: 'We file within 1–2 business days. Approval time depends on your DISCO, typically 30 to 60 days, and we follow up every week.' },
          { q: 'What happens if the DISCO raises objections?', a: 'We revise and resubmit fast, usually within 24 hours, at no extra cost.' },
        ],
      },
      {
        id: 'coverage', title: 'Coverage', icon: 'globe',
        items: [
          { q: 'Which cities do you cover?', a: 'We serve all major cities of Pakistan, including Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Sialkot, Gujranwala and Okara.' },
          { q: 'Do you handle commercial projects?', a: 'Yes. We engineer commercial, industrial and agricultural systems, from shop rooftops to factory sheds. Contact us for a custom quote within one business day.' },
          { q: 'Do you design battery storage and EV chargers?', a: 'Yes. We add hybrid inverters, lithium batteries, backup loads and EV charger details to any design.' },
          { q: 'Do you work with my DISCO?', a: 'Yes. We file net metering applications with every DISCO, including LESCO, K-Electric, IESCO, FESCO, MEPCO, PESCO, GEPCO, HESCO, SEPCO and QESCO.' },
        ],
      },
    ],

    /* ----------------------------------------------------------------------
       ABOUT PAGE (DEMO story, team and badges)
       ---------------------------------------------------------------------- */
    about: {
      stats: [
        { value: '2018', label: 'Founded in Lahore' },
        { value: KEY.installers, label: 'Installer partners' },
        { value: KEY.cities + '+', label: 'Cities served' },
        { value: '11', label: 'Electricity companies' },
      ],
      milestones: [
        { year: '2018', text: 'Founded in Lahore by a small team of solar engineers.' },
        { year: '2020', text: 'Expanded to Karachi, Islamabad and every major DISCO.' },
        { year: '2023', text: 'Passed 1,000 solar designs delivered.' },
        { year: '2025', text: 'Launched the client portal and 24-hour delivery.' },
      ],
      values: [
        { icon: 'zap', title: 'Speed', text: 'Fast turnaround is our default, not an upsell.' },
        { icon: 'target', title: 'Accuracy', text: 'Right the first time, so approvals come through without delays.' },
        { icon: 'users', title: 'Partnership', text: 'Real engineers you can call, who know your DISCO.' },
      ],
      qcSteps: [
        { icon: 'clipboard-check', title: 'Intake check', text: 'We confirm photos, measurements and equipment before design starts.' },
        { icon: 'compass', title: 'Design to DISCO rules', text: 'Drafters follow DISCO requirements, NEPRA regulations and safety codes.' },
        { icon: 'users', title: 'Engineer peer review', text: 'A second engineer checks every calc, diagram and detail.' },
        { icon: 'badge-check', title: 'Final QA & delivery', text: 'A last checklist review, then delivery to your portal.' },
      ],
      team: [ // DEMO people
        { name: 'Engr. Usman Tariq', role: 'Founder & Principal Engineer', bio: '15+ years in structural engineering for solar.', photo: '1472099645785-5658abf4ff4e' },
        { name: 'Ayesha Khan', role: 'Director of Operations', bio: 'Keeps 24-hour delivery on track, every day.', photo: '1573496359142-b8d87734a5a2' },
        { name: 'Engr. Bilal Ahmed', role: 'Lead Electrical Engineer', bio: 'Net metering specialist and engineer of record.', photo: '1560250097-0b93528c311a' },
        { name: 'Sana Malik', role: 'Head of Approvals', bio: 'Has filed with every DISCO in Pakistan.', photo: '1573497019940-1c28c88b4f3e' },
      ],
      expertise: ['NEPRA net metering rules', 'Building Code of Pakistan', 'PEC standards', 'Wind & seismic loads', 'Battery storage (hybrid)', 'EV chargers', 'Ground mounts', 'Industrial sheds', 'Net metering approval', 'Agricultural solar'],
      certifications: [ // DEMO: neutral sample badges, replace with the client's real registrations
        { icon: 'badge-check', title: 'PEC Registered Engineers', sub: 'Structural & electrical', demo: true },
        { icon: 'award', title: 'AEDB Certified', sub: 'Solar designer & installer', demo: true },
        { icon: 'zap', title: 'NEPRA compliant', sub: 'Net metering regulations', demo: true },
        { icon: 'building', title: 'Building Code of Pakistan', sub: 'Structural standards', demo: true },
        { icon: 'shield-check', title: 'ISO 9001', sub: 'Aligned QA process', demo: true },
        { icon: 'hard-hat', title: 'HSE trained', sub: 'Field safety team', demo: true },
      ],
    },

    /* ----------------------------------------------------------------------
       HOME: "CHECK YOUR AREA" tool (DEMO sample data)
       Pick or type a city to see its electricity company (DISCO), a typical
       net metering approval time and the documents needed.
       ---------------------------------------------------------------------- */
    areas: {
      discos: {
        LESCO: { name: 'Lahore Electric Supply Company', approval: '30–45 days', apply: 'Online portal or customer service centre' },
        'K-Electric': { name: 'K-Electric (Karachi)', approval: '45–60 days', apply: 'K-Electric online application' },
        IESCO: { name: 'Islamabad Electric Supply Company', approval: '30–45 days', apply: 'Online portal or customer service centre' },
        FESCO: { name: 'Faisalabad Electric Supply Company', approval: '30–40 days', apply: 'Online portal or customer service centre' },
        MEPCO: { name: 'Multan Electric Power Company', approval: '40–60 days', apply: 'Online portal or customer service centre' },
        PESCO: { name: 'Peshawar Electric Supply Company', approval: '45–60 days', apply: 'Customer service centre' },
        GEPCO: { name: 'Gujranwala Electric Power Company', approval: '30–45 days', apply: 'Online portal or customer service centre' },
        HESCO: { name: 'Hyderabad Electric Supply Company', approval: '45–75 days', apply: 'Customer service centre' },
        SEPCO: { name: 'Sukkur Electric Power Company', approval: '45–75 days', apply: 'Customer service centre' },
        QESCO: { name: 'Quetta Electric Supply Company', approval: '60–90 days', apply: 'Customer service centre' },
      },
      cities: [
        ['Lahore', 'Punjab', 'LESCO'], ['Okara', 'Punjab', 'LESCO'], ['Kasur', 'Punjab', 'LESCO'], ['Sheikhupura', 'Punjab', 'LESCO'],
        ['Karachi', 'Sindh', 'K-Electric'],
        ['Islamabad', 'Islamabad Capital Territory', 'IESCO'], ['Rawalpindi', 'Punjab', 'IESCO'], ['Attock', 'Punjab', 'IESCO'], ['Jhelum', 'Punjab', 'IESCO'], ['Chakwal', 'Punjab', 'IESCO'],
        ['Faisalabad', 'Punjab', 'FESCO'], ['Sargodha', 'Punjab', 'FESCO'], ['Jhang', 'Punjab', 'FESCO'],
        ['Multan', 'Punjab', 'MEPCO'], ['Bahawalpur', 'Punjab', 'MEPCO'], ['Sahiwal', 'Punjab', 'MEPCO'], ['Rahim Yar Khan', 'Punjab', 'MEPCO'], ['Dera Ghazi Khan', 'Punjab', 'MEPCO'],
        ['Peshawar', 'Khyber Pakhtunkhwa', 'PESCO'], ['Mardan', 'Khyber Pakhtunkhwa', 'PESCO'], ['Abbottabad', 'Khyber Pakhtunkhwa', 'PESCO'], ['Swat', 'Khyber Pakhtunkhwa', 'PESCO'],
        ['Gujranwala', 'Punjab', 'GEPCO'], ['Sialkot', 'Punjab', 'GEPCO'], ['Gujrat', 'Punjab', 'GEPCO'],
        ['Hyderabad', 'Sindh', 'HESCO'],
        ['Sukkur', 'Sindh', 'SEPCO'], ['Larkana', 'Sindh', 'SEPCO'],
        ['Quetta', 'Balochistan', 'QESCO'],
      ],
      /* Documents a net metering file usually needs (DEMO, confirmed per DISCO at order) */
      documents: ['Net metering application form', 'Copy of CNIC', 'Latest electricity bill', 'Engineer-stamped single-line diagram', 'AEDB-certified installer details', 'Panel & inverter spec sheets'],
      extraDocuments: {
        'K-Electric': ['Proof of ownership or tenancy'],
        PESCO: ['Undertaking on stamp paper'],
        QESCO: ['Undertaking on stamp paper'],
      },
    },

    /* ----------------------------------------------------------------------
       HOME: HOMEOWNER SAVINGS CALCULATOR (Pakistani assumptions, DEMO)
       ---------------------------------------------------------------------- */
    savings: {
      defaultBill: 25000,        // Rs per month
      billMin: 5000, billMax: 150000, billStep: 1000,
      defaultRate: 65,           // Rs per unit (kWh)
      rateMin: 40, rateMax: 90, rateStep: 1,
      sunHours: { low: 4.5, average: 5.2, high: 5.8 }, // peak sun hours per day
      sunExamples: { low: 'e.g. Peshawar, Abbottabad', average: 'e.g. Lahore, Islamabad', high: 'e.g. Karachi, Multan' },
      energyShare: 0.85,         // share of the bill solar can offset (rest = fixed charges & taxes)
      systemDerate: 0.8,         // real-world system losses (heat, dust, wiring)
      costPerKw: 115000,         // installed cost, Rs per kW (DEMO, typically Rs 100,000–130,000)
      panelWatts: 585,
      rateEscalator: 0.05,       // electricity price increase per year
      degradation: 0.005,        // panel output loss per year
      years: 25,
      co2PerKwh: 0.00045,        // metric tons CO₂ per unit (approx. Pakistan grid average)
    },

    /* ----------------------------------------------------------------------
       QUOTE / ORDER FORM OPTIONS
       ---------------------------------------------------------------------- */
    quote: {
      projectTypes: [
        { id: 'residential', label: 'Residential', text: 'Homes and small rooftops', icon: 'home' },
        { id: 'commercial', label: 'Commercial', text: 'Shops, offices and factories', icon: 'building' },
        { id: 'battery', label: 'Battery storage', text: 'Hybrid and backup systems', icon: 'battery' },
      ],
      services: [
        { id: 'plan-set', label: 'Solar design / plan set', price: PRICES.planSet, icon: 'file-text' },
        { id: 'structural-stamp', label: 'Structural engineer stamp', price: PRICES.peStamp, icon: 'stamp' },
        { id: 'electrical-stamp', label: 'Electrical engineer stamp', price: PRICES.peStamp, icon: 'zap' },
        { id: 'permitting', label: 'Building & society NOC', price: PRICES.permitting, icon: 'send' },
        { id: 'interconnection', label: 'Net metering approval', price: PRICES.interconnection, icon: 'plug' },
        { id: 'site-survey', label: 'Site survey review', price: PRICES.siteSurvey, icon: 'camera' },
        { id: 'proposal', label: 'Sales proposal', price: PRICES.proposal, icon: 'presentation' },
      ],
      inverterTypes: ['On-grid inverter', 'Hybrid inverter', 'Off-grid inverter', 'Microinverters', 'Not sure yet'],
      roofTypes: ['RCC flat roof', 'Elevated steel structure', 'Metal sheet / industrial shed', 'Clay tile', 'Ground mount', 'Other'],
      sanctionedLoads: ['Up to 5 kW', '5–10 kW', '10–15 kW', '15–25 kW', '25–50 kW', 'Above 50 kW', 'Not sure'],
      defaultLoad: '5–10 kW',
      referral: ['Google search', 'Referral from another installer', 'Facebook', 'LinkedIn', 'Industry event', 'Other'],
    },

    contactTopics: ['Get a quote', 'Solar design / plan sets', 'Engineer stamps', 'Building & society NOCs', 'Net metering approval', 'Volume pricing / partnership', 'Something else'],

    /* ----------------------------------------------------------------------
       CLIENT PORTAL DEMO DATA
       Times are "hours ago", so the demo always looks current.
       Status keys: drawing · pe-review · submitted · approved
       ---------------------------------------------------------------------- */
    portal: {
      user: { name: 'Hamza Sheikh', role: 'Operations Lead', company: 'Shams Power Solutions', photo: '1566492031773-4f4e44671857' },
      team: {
        pm: { name: 'Fatima Noor', role: 'Project Manager', photo: '1580489944761-15a19d654956' },
        designer: { name: 'Hassan Javed', role: 'Lead Solar Designer', photo: '1531427186611-ecfd6d936c79' },
        engineer: { name: 'Engr. Bilal Ahmed', role: 'Engineer of Record', photo: '1560250097-0b93528c311a' },
      },
      avgTurnaroundHrs: 21.4,
      /* Status labels + badge styles (classes live in styles.css) */
      statuses: {
        drawing: { label: 'Drawing', badge: 'badge-drawing', seg: 'seg-drawing', progress: 25 },
        'pe-review': { label: 'Engineer Review', badge: 'badge-review', seg: 'seg-review', progress: 55 },
        submitted: { label: 'Submitted to DISCO', badge: 'badge-submitted', seg: 'seg-submitted', progress: 80 },
        approved: { label: 'Approved', badge: 'badge-approved', seg: 'seg-approved', progress: 100 },
      },
      projects: [ // DEMO customers and addresses
        { id: 'GS-24817', customer: 'Butt Residence', address: 'House 45, Street 7, DHA Phase 5', city: 'Lahore', province: 'Punjab', postcode: '54792', type: 'Residential', kw: 8.19, modules: '14 × Longi Hi-MO 6 585 W', inverter: 'Growatt 8 kW on-grid', battery: '', roof: 'RCC flat roof', disco: 'LESCO', tariff: 'A-1 Residential', status: 'pe-review', createdHrs: 31, updatedHrs: 2, services: ['Solar design', 'Both engineer stamps', 'Net metering approval'] },
        { id: 'GS-24816', customer: 'Siddiqui Residence', address: 'Plot 18, Block 6, PECHS', city: 'Karachi', province: 'Sindh', postcode: '75400', type: 'Residential', kw: 10.53, modules: '18 × Jinko Tiger Neo 585 W', inverter: 'Huawei SUN2000 10 kW hybrid', battery: 'Pylontech 10 kWh lithium', roof: 'RCC flat roof', disco: 'K-Electric', tariff: 'A-1 Residential', status: 'drawing', createdHrs: 6, updatedHrs: 5, services: ['Solar design', 'Battery add-on', 'Both engineer stamps', 'Net metering approval'], attention: 'Confirm the battery location (porch or store room).' },
        { id: 'GS-24812', customer: 'Malik Residence', address: 'House 210, Street 31, F-11/2', city: 'Islamabad', province: 'Islamabad Capital Territory', postcode: '44000', type: 'Residential', kw: 12.29, modules: '21 × Longi Hi-MO 6 585 W', inverter: 'Solis 12 kW on-grid', battery: '', roof: 'RCC flat roof', disco: 'IESCO', tariff: 'A-1 Residential', status: 'submitted', createdHrs: 76, updatedHrs: 22, services: ['Solar design', 'Both engineer stamps', 'Society NOC', 'Net metering approval'] },
        { id: 'GS-24809', customer: 'Al-Noor Textile Mills', address: 'Plot 45, Sargodha Road Industrial Estate', city: 'Faisalabad', province: 'Punjab', postcode: '38000', type: 'Commercial', kw: 96.53, modules: '165 × Jinko Tiger Neo 585 W', inverter: '2 × Huawei SUN2000 50 kW', battery: '', roof: 'Metal sheet / industrial shed', disco: 'FESCO', tariff: 'B-2 Industrial', status: 'drawing', createdHrs: 28, updatedHrs: 20, services: ['Commercial design', 'Both engineer stamps', 'Building NOC', 'Net metering approval'], attention: 'Upload the latest roof survey for the east shed.' },
        { id: 'GS-24805', customer: 'Chaudhry Residence', address: 'House 7, Block J, Johar Town', city: 'Lahore', province: 'Punjab', postcode: '54782', type: 'Residential', kw: 6.96, modules: '12 × Canadian Solar 580 W', inverter: 'Inverex Nitrox 6 kW hybrid', battery: '', roof: 'RCC flat roof', disco: 'LESCO', tariff: 'A-1 Residential', status: 'approved', createdHrs: 170, updatedHrs: 46, services: ['Solar design', 'Structural engineer stamp', 'Net metering approval'] },
        { id: 'GS-24801', customer: 'Hussain Residence', address: 'House 33, Gulgasht Colony', city: 'Multan', province: 'Punjab', postcode: '60000', type: 'Residential', kw: 9.36, modules: '16 × Longi Hi-MO 6 585 W', inverter: 'Growatt 10 kW hybrid', battery: 'Pylontech 5 kWh lithium', roof: 'RCC flat roof', disco: 'MEPCO', tariff: 'A-1 Residential', status: 'approved', createdHrs: 220, updatedHrs: 70, services: ['Solar design', 'Battery add-on', 'Both engineer stamps'] },
        { id: 'GS-24798', customer: 'Khan Residence', address: 'House 12, Street 4, Hayatabad Phase 3', city: 'Peshawar', province: 'Khyber Pakhtunkhwa', postcode: '25100', type: 'Residential', kw: 7.02, modules: '12 × JA Solar 585 W', inverter: 'Solis 6 kW on-grid', battery: '', roof: 'RCC flat roof', disco: 'PESCO', tariff: 'A-1 Residential', status: 'submitted', createdHrs: 120, updatedHrs: 75, services: ['Solar design', 'Structural engineer stamp', 'Net metering approval'] },
        { id: 'GS-24794', customer: 'Awan Residence', address: 'House 88, Bahria Town Phase 7', city: 'Rawalpindi', province: 'Punjab', postcode: '46000', type: 'Residential', kw: 11.12, modules: '19 × Longi Hi-MO 6 585 W', inverter: 'Huawei SUN2000 10 kW hybrid', battery: '', roof: 'Elevated steel structure', disco: 'IESCO', tariff: 'A-1 Residential', status: 'pe-review', createdHrs: 98, updatedHrs: 9, services: ['Solar design', 'Both engineer stamps', 'Society NOC'] },
        { id: 'GS-24790', customer: 'Indus Cold Storage', address: 'Plot 12, Small Industrial Estate', city: 'Sialkot', province: 'Punjab', postcode: '51310', type: 'Commercial', kw: 148.59, modules: '254 × Jinko Tiger Neo 585 W', inverter: '3 × Sungrow 50 kW', battery: '', roof: 'Metal sheet / industrial shed', disco: 'GEPCO', tariff: 'B-2 Industrial', status: 'submitted', createdHrs: 140, updatedHrs: 30, services: ['Commercial design', 'Both engineer stamps', 'Building NOC', 'Net metering approval'] },
        { id: 'GS-24786', customer: 'Bajwa Residence', address: 'House 5, Block C, Model Town', city: 'Gujranwala', province: 'Punjab', postcode: '52250', type: 'Residential', kw: 8.78, modules: '15 × Longi Hi-MO 6 585 W', inverter: 'Growatt 8 kW on-grid', battery: '', roof: 'RCC flat roof', disco: 'GEPCO', tariff: 'A-1 Residential', status: 'approved', createdHrs: 260, updatedHrs: 120, services: ['Solar design', 'Both engineer stamps'] },
        { id: 'GS-24781', customer: 'Rana Residence', address: 'House 14, Canal View Housing', city: 'Okara', province: 'Punjab', postcode: '56300', type: 'Residential', kw: 13.46, modules: '23 × Longi Hi-MO 6 585 W', inverter: 'Solis 12 kW hybrid', battery: 'Pylontech 10 kWh lithium', roof: 'RCC flat roof', disco: 'LESCO', tariff: 'A-1 Residential', status: 'approved', createdHrs: 330, updatedHrs: 170, services: ['Solar design', 'Battery add-on', 'Both engineer stamps', 'Net metering approval'] },
        { id: 'GS-24777', customer: 'Memon Residence', address: 'House 61, Block 13, Gulistan-e-Jauhar', city: 'Karachi', province: 'Sindh', postcode: '75290', type: 'Residential', kw: 6.96, modules: '12 × Canadian Solar 580 W', inverter: 'Inverex Nitrox 6 kW hybrid', battery: '', roof: 'RCC flat roof', disco: 'K-Electric', tariff: 'A-1 Residential', status: 'approved', createdHrs: 380, updatedHrs: 200, services: ['Solar design', 'Structural engineer stamp'] },
      ],
      notifications: [
        { icon: 'stamp', text: 'Engineer review started for GS-24817', hrs: 2, project: 'GS-24817' },
        { icon: 'clipboard-check', text: 'GS-24794 passed quality check', hrs: 9, project: 'GS-24794' },
        { icon: 'send', text: 'GS-24812 submitted to IESCO', hrs: 22, project: 'GS-24812' },
        { icon: 'badge-check', text: 'GS-24805 net metering approved by LESCO', hrs: 46, project: 'GS-24805' },
      ],
      invoices: [ // DEMO amounts in PKR
        { id: 'INV-1048', daysAgo: 2, projects: 7, amount: 184500, status: 'due' },
        { id: 'INV-1041', daysAgo: 9, projects: 11, amount: 296000, status: 'paid' },
        { id: 'INV-1035', daysAgo: 16, projects: 9, amount: 241500, status: 'paid' },
        { id: 'INV-1029', daysAgo: 23, projects: 10, amount: 268000, status: 'paid' },
        { id: 'INV-1022', daysAgo: 30, projects: 6, amount: 159000, status: 'paid' },
      ],
      paymentMethod: 'Bank transfer · HBL account ending 4242',
    },

    /* ----------------------------------------------------------------------
       REFERENCE DATA (no need to edit)
       ---------------------------------------------------------------------- */
    provinces: ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Islamabad Capital Territory', 'Gilgit-Baltistan', 'Azad Jammu & Kashmir'],
  };
})();
