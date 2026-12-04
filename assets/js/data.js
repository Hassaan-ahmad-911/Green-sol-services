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

  /* ------------------------------------------------------------------------
     PRICE LIST: single source of truth (USD). Used by the pricing page,
     cost calculator, quote form and home page.
     ------------------------------------------------------------------------ */
  const PRICES = {
    planSet: 130,          // Residential permit plan set, per project
    peStamp: 99,           // One PE stamp (structural OR electrical)
    bothStamps: 149,       // Structural + electrical stamps on one project
    permitting: 75,        // Permit running, per project
    interconnection: 60,   // Interconnection & PTO application
    siteSurvey: 45,        // Remote site survey review
    proposal: 25,          // Sales proposal + shade report
    battery: 40,           // Battery / ESS add-on to a plan set
    rush: 50,              // Rush 12-hour delivery
    wetStamp: 35,          // Wet stamp printing + overnight shipping
  };

  /* KEY NUMBERS (DEMO): reused in several places across the site. */
  const KEY = {
    planSets: 10000,        // plan sets delivered
    approvalRate: 98,       // % approved on first submission
    turnaroundHrs: 24,      // average plan set turnaround
    states: 50,             // states covered
    installers: '650+',     // installer partners
  };

  /* "Typical provider" prices used for the savings comparison (DEMO estimates). */
  const TYPICAL = {
    planSet: 195, peStamp: 150, bothStamps: 275, permitting: 125, interconnection: 95,
    siteSurvey: 75, proposal: 45, battery: 60, rush: 100, wetStamp: 50,
  };

  window.GS_DATA = {
    /* ----------------------------------------------------------------------
       COMPANY & CONTACT
       ---------------------------------------------------------------------- */
    company: {
      name: 'GreenSol Services',
      shortName: 'GreenSol',
      domain: 'greensolservices.com',
      tagline: 'Solar permit plan sets, PE stamps and permitting for installers in all 50 states.',
      email: 'info@greensolservices.com',
      phone: '+1 (555) 123-4567',          // DEMO number
      phoneHref: '+15551234567',           // DEMO, used for tel: links
      whatsapp: '15551234567',             // DEMO, country code + number, digits only
      whatsappText: "Hi GreenSol! I'd like a quote for a solar permit plan set.",
      address: {                           // DEMO office address
        street: '5300 Memorial Dr, Suite 200',
        city: 'Houston',
        state: 'TX',
        zip: '77007',
      },
      mapQuery: 'Houston, TX',             // DEMO, what the contact-page map centers on
      hours: {
        label: 'Mon–Sat, 8 AM–6 PM (CST)',
        timezone: 'America/Chicago',
        openDays: [1, 2, 3, 4, 5, 6],      // 0 = Sunday … 6 = Saturday
        openHour: 8,
        closeHour: 18,
      },
      founded: 2018,                       // DEMO
      approvalRate: KEY.approvalRate + '%',
      trustLine: 'Trusted by ' + KEY.installers + ' installers',
      responseTime: 'within 1 business hour',
      promo: 'Your first residential plan set is free.',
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
    },

    /* ----------------------------------------------------------------------
       HOME: STATS BAND (DEMO numbers)
       ---------------------------------------------------------------------- */
    stats: [
      { value: KEY.planSets, suffix: '+', label: 'Plan sets delivered' },
      { value: KEY.approvalRate, suffix: '%', label: 'First-time approval rate' },
      { value: KEY.turnaroundHrs, suffix: 'h', label: 'Average plan set turnaround' },
      { value: KEY.states, suffix: '', label: 'States covered' },
    ],

    /* ----------------------------------------------------------------------
       SERVICES: used by the home cards, mega menu, footer and services page
       ---------------------------------------------------------------------- */
    services: [
      {
        id: 'plan-sets',
        icon: 'file-text',
        title: 'Permit Plan Sets',
        menuLine: 'Residential & commercial drawings',
        short: 'Code-compliant plan sets drafted to your AHJ’s exact rules.',
        description: 'Clean, complete drawings that plan reviewers approve the first time, for rooftop, ground-mount and battery projects.',
        bullets: ['Site, roof and attachment plans', 'Single-line diagrams and electrical calcs', 'Labels, placards and spec sheets', 'Battery (ESS) and EV charger add-ons'],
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
        title: 'PE Stamps',
        menuLine: 'Structural & electrical, all 50 states',
        short: 'Structural and electrical PE review and stamps in all 50 states.',
        description: 'Licensed professional engineers review your design, run the calculations and stamp it, digitally or with a wet stamp.',
        bullets: ['Structural load calcs and roof letters', 'Electrical calcs, wire sizing and voltage drop', 'Digital stamps or overnight wet stamps', 'Licensed PEs in all 50 states and DC'],
        turnaround: '24–48 hours',
        priceFrom: PRICES.peStamp,
        priceUnit: 'per stamp',
        quoteKey: 'pe-stamps',
        image: '1450101499163-c8848c66ca85',
        alt: 'Professional engineer signing solar engineering documents',
      },
      {
        id: 'permitting',
        icon: 'send',
        title: 'Permit Running',
        menuLine: 'Submit, track & clear comments',
        short: 'We submit to the AHJ, track plan check and answer every comment.',
        description: 'Hand off the paperwork. We file with the AHJ, follow up daily and handle corrections until your permit is issued.',
        bullets: ['Online and in-person AHJ submissions', 'Daily plan-check tracking and updates', 'Fast responses to reviewer comments', 'Permit fees paid for you at cost'],
        turnaround: 'Submitted in 1–2 days',
        priceFrom: PRICES.permitting,
        priceUnit: 'per project',
        quoteKey: 'permitting',
        image: '1586281380349-632531db7ed4',
        alt: 'Permit checklist on a clipboard next to a laptop',
      },
      {
        id: 'interconnection',
        icon: 'plug',
        title: 'Interconnection & PTO',
        menuLine: 'Utility applications to approval',
        short: 'Utility applications filed and tracked through permission to operate.',
        description: 'We prepare and file utility interconnection applications, then follow up until you have permission to operate.',
        bullets: ['Net metering and interconnection filings', 'Utility-specific one-lines and forms', 'Follow-ups until approval', 'PTO request after final inspection'],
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
        bullets: ['Survey checklists and photo guides', 'Remote review of photos and measurements', 'Framing, MSP and service upgrade checks', 'Issues flagged before design starts'],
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
        description: 'Win more homeowners with accurate layouts, shade reports and savings estimates, branded with your logo.',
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
      { icon: 'cloud-upload', title: 'Upload project', text: 'Send site photos, a utility bill and your equipment.', time: '2 minutes' },
      { icon: 'compass', title: 'We design', text: 'Engineers draft a plan set built for your AHJ.', time: '24 hours' },
      { icon: 'stamp', title: 'PE stamp & submit', text: 'A licensed PE stamps it, then we file the permit.', time: '24–48 hours' },
      { icon: 'badge-check', title: 'Approved', text: 'We clear every comment until your permit is issued.', time: 'Ready to install' },
    ],

    /* HOME: "Why choose us" */
    whyUs: [
      { icon: 'zap', title: 'Plan sets in 24 hours', text: 'Fast, reliable delivery, so crews never wait on paperwork.' },
      { icon: 'shield-check', title: KEY.approvalRate + '% first-time approval', text: 'Every set passes a 3-step quality check before delivery.' },
      { icon: 'map', title: 'All 50 states', text: 'Licensed PEs and local AHJ know-how, coast to coast.' },
      { icon: 'unlock', title: 'No minimums, no contracts', text: 'Order one project or one thousand. Pay as you go.' },
    ],

    /* ----------------------------------------------------------------------
       PRICING
       ---------------------------------------------------------------------- */
    pricing: {
      prices: PRICES,
      typical: TYPICAL,
      plans: [
        {
          id: 'plan-set',
          name: 'Residential Plan Set',
          price: PRICES.planSet,
          unit: 'per project',
          desc: 'Permit-ready drawings for any home solar system.',
          features: ['Site, roof & attachment plans', 'Single-line diagram & calcs', 'Labels, placards & spec sheets', 'Free revisions for AHJ comments', 'Delivered in 24 hours'],
          cta: 'Order plan set',
          href: 'quote.html?service=plan-set',
        },
        {
          id: 'pe-stamp',
          name: 'PE Stamp',
          price: PRICES.peStamp,
          unit: 'per stamp',
          desc: 'Structural or electrical review and stamp by a licensed PE.',
          features: ['Structural or electrical', 'Load calcs or wire sizing', 'Digital stamp in 24–48 hours', 'Wet stamp available', 'Valid in all 50 states'],
          cta: 'Order a stamp',
          href: 'quote.html?service=pe-stamp',
        },
        {
          id: 'both-stamps',
          name: 'Both PE Stamps',
          price: PRICES.bothStamps,
          unit: 'per project',
          badge: 'Best value',
          popular: true,
          desc: 'Structural and electrical stamps together. Save $49.',
          features: ['Structural + electrical stamps', 'Full calc package included', 'Digital stamps in 24–48 hours', 'One engineer of record', 'Priority engineer review'],
          cta: 'Order both stamps',
          href: 'quote.html?service=both-stamps',
        },
        {
          id: 'commercial',
          name: 'Commercial',
          price: null,
          priceLabel: 'Custom',
          unit: 'quote in 1 business day',
          desc: 'C&I rooftop, carport and ground-mount projects of any size.',
          features: ['Dedicated engineering team', 'Stamped structural & electrical', 'Utility interconnection support', 'Project manager on every job', 'Portfolio & volume pricing'],
          cta: 'Request a quote',
          href: 'quote.html?type=commercial',
        },
      ],
      addOns: [
        { key: 'permitting', name: 'Permit running', icon: 'send', unit: 'per project' },
        { key: 'interconnection', name: 'Interconnection & PTO', icon: 'plug', unit: 'per project' },
        { key: 'siteSurvey', name: 'Site survey review', icon: 'camera', unit: 'per project' },
        { key: 'proposal', name: 'Sales proposal + shade report', icon: 'presentation', unit: 'per project' },
        { key: 'battery', name: 'Battery / ESS add-on', icon: 'battery', unit: 'per plan set' },
        { key: 'rush', name: 'Rush delivery (12 hours)', icon: 'zap', unit: 'per plan set' },
        { key: 'wetStamp', name: 'Wet stamp + overnight shipping', icon: 'stamp', unit: 'per set' },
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
        { label: 'Plan set turnaround', us: '24 hours', them: '3–5 business days' },
        { label: 'Residential plan set', us: '$' + PRICES.planSet, them: '$' + TYPICAL.planSet + '+' },
        { label: 'Both PE stamps', us: '$' + PRICES.bothStamps, them: '$' + TYPICAL.bothStamps + '+' },
        { label: 'Minimum order', us: 'None', them: 'Often 10+ per month' },
        { label: 'Revisions for AHJ comments', us: 'Free', them: 'Extra fees' },
        { label: 'Live project tracking portal', us: true, them: false },
        { label: 'Dedicated project manager', us: true, them: false },
        { label: 'Coverage', us: 'All 50 states', them: 'Select states' },
      ],
    },

    /* ----------------------------------------------------------------------
       TESTIMONIALS (DEMO: sample names and companies, shown as "Sample")
       ---------------------------------------------------------------------- */
    testimonials: [
      {
        quote: 'We used to wait a week for plan sets. GreenSol turns them around overnight, and our first-time approvals have never been higher.',
        name: 'Marcus Lee', role: 'Operations Manager', company: 'Bluebonnet Rooftop Solar', location: 'Austin, TX',
        photo: '1507003211169-0a1dd7228f2d',
      },
      {
        quote: 'Their permit team handles every AHJ comment for us. My crews stay on roofs instead of on hold with the city.',
        name: 'Rachel Moore', role: 'Founder & CEO', company: 'Harborline Energy', location: 'Tampa, FL',
        photo: '1494790108377-be9c29b29330',
      },
      {
        quote: 'Clear pricing, no minimums and real engineers who pick up the phone. The easiest vendor we work with.',
        name: 'Ryan Mitchell', role: 'Director of Projects', company: 'Granite Peak EPC', location: 'Denver, CO',
        photo: '1500648767791-00dcc994a43e',
      },
      {
        quote: 'The client portal changed how we work. I see every project at a glance and download stamped sets in one click.',
        name: 'Lauren Price', role: 'Permitting Lead', company: 'Copperleaf Solar', location: 'Phoenix, AZ',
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
          { q: 'How do I place an order?', a: 'Click “Get a Free Quote” or sign in to the client portal, choose your services and upload your site photos and utility bill. It takes about two minutes.' },
          { q: 'What do you need to start a plan set?', a: 'Site photos (roof, main service panel and meter), a recent utility bill, roof measurements and your equipment choices. We send a simple survey checklist if you need one.' },
          { q: 'Can I order just one project?', a: 'Yes. There is no minimum order and no contract. Order one plan set or one hundred, whenever you need them.' },
          { q: 'How do I track my projects?', a: 'Every order appears in your client portal with live status, documents and messages from your project team.' },
          { q: 'Is my first plan set really free?', a: 'Yes. New clients get their first residential plan set at no charge, so you can judge our quality risk-free.' },
        ],
      },
      {
        id: 'pricing', title: 'Pricing', icon: 'dollar',
        items: [
          { q: 'How much does a residential plan set cost?', a: 'A residential plan set is $' + PRICES.planSet + ' per project, including any revisions requested by the AHJ.' },
          { q: 'How much do PE stamps cost?', a: 'One structural or electrical stamp is $' + PRICES.peStamp + '. Both stamps on the same project are $' + PRICES.bothStamps + '.' },
          { q: 'Do you offer volume discounts?', a: 'Yes. Discounts start at 10 projects per month and reach 20% at 100+ projects per month. Use the cost calculator on our pricing page to see your rate.' },
          { q: 'Are permit and utility fees included?', a: 'No. AHJ permit fees and utility application fees are passed through at cost, with no markup.' },
          { q: 'How do I pay?', a: 'Pay by card or ACH. Teams with steady volume can be invoiced weekly or monthly.' },
        ],
      },
      {
        id: 'turnaround', title: 'Turnaround', icon: 'clock',
        items: [
          { q: 'How fast will I get my plan set?', a: 'Most residential plan sets are delivered within 24 hours of receiving complete information. Rush 12-hour delivery is available for $' + PRICES.rush + '.' },
          { q: 'How long do PE stamps take?', a: 'Digital stamps typically take 24–48 hours. Wet stamps ship overnight once signed.' },
          { q: 'How long does permitting take?', a: 'We submit within 1–2 business days. Review time depends on your AHJ, typically 3 to 15 business days, and we track it daily.' },
          { q: 'What happens if the AHJ sends corrections?', a: 'We revise and resubmit fast, usually within 24 hours, at no extra cost.' },
        ],
      },
      {
        id: 'coverage', title: 'Coverage', icon: 'globe',
        items: [
          { q: 'Which states do you cover?', a: 'All 50 US states and Washington, DC, with PE stamps available in every state.' },
          { q: 'Do you handle commercial projects?', a: 'Yes. We engineer C&I rooftop, carport and ground-mount systems. Contact us for a custom quote within one business day.' },
          { q: 'Do you design battery storage and EV chargers?', a: 'Yes. We add battery storage (ESS), backup loads and EV charger details to any plan set.' },
          { q: 'Do you work with my utility?', a: 'We have filed interconnection applications with 300+ US utilities, from small co-ops to the largest investor-owned utilities.' },
        ],
      },
    ],

    /* ----------------------------------------------------------------------
       ABOUT PAGE (DEMO story, team and badges)
       ---------------------------------------------------------------------- */
    about: {
      stats: [
        { value: '2018', label: 'Founded in Houston' },
        { value: KEY.installers, label: 'Installer partners' },
        { value: '1,800+', label: 'AHJs worked with' },
        { value: '300+', label: 'Utilities' },
      ],
      milestones: [
        { year: '2018', text: 'Founded in Houston by a small team of solar engineers.' },
        { year: '2020', text: 'Expanded PE stamping to all 50 states and DC.' },
        { year: '2023', text: 'Passed 5,000 permit plan sets delivered.' },
        { year: '2025', text: 'Launched the client portal and 24-hour delivery.' },
      ],
      values: [
        { icon: 'zap', title: 'Speed', text: 'Fast turnaround is our default, not an upsell.' },
        { icon: 'target', title: 'Accuracy', text: 'Right the first time, so permits clear without delays.' },
        { icon: 'users', title: 'Partnership', text: 'Real engineers you can call, who know your AHJs.' },
      ],
      qcSteps: [
        { icon: 'clipboard-check', title: 'Intake check', text: 'We confirm photos, measurements and equipment before design starts.' },
        { icon: 'compass', title: 'Design to AHJ rules', text: 'Drafters follow local amendments, setbacks and fire codes.' },
        { icon: 'users', title: 'Engineer peer review', text: 'A second engineer checks every calc, diagram and detail.' },
        { icon: 'badge-check', title: 'Final QA & delivery', text: 'A last checklist review, then delivery to your portal.' },
      ],
      team: [ // DEMO people
        { name: 'Daniel Brooks, PE', role: 'Founder & Principal Engineer', bio: '15+ years in structural engineering for solar.', photo: '1472099645785-5658abf4ff4e' },
        { name: 'Grace Turner', role: 'Director of Operations', bio: 'Keeps 24-hour delivery on track, every day.', photo: '1573496359142-b8d87734a5a2' },
        { name: 'Michael Torres, PE', role: 'Lead Electrical Engineer', bio: 'NEC specialist and engineer of record.', photo: '1560250097-0b93528c311a' },
        { name: 'Sarah Whitfield', role: 'Head of Permitting', bio: 'Has worked with 1,800+ AHJs and counting.', photo: '1573497019940-1c28c88b4f3e' },
      ],
      expertise: ['NEC 2017–2023', 'IBC / IRC', 'ASCE 7-16 & 7-22', 'IFC fire setbacks', 'Battery storage (ESS)', 'EV chargers', 'Ground mounts', 'Carports', 'Utility interconnection', 'California Title 24'],
      certifications: [ // DEMO: replace with the client's real licenses and certifications
        { icon: 'badge-check', title: 'Licensed PEs', sub: '50 states + DC' },
        { icon: 'award', title: 'NABCEP', sub: 'Certified PV designers' },
        { icon: 'zap', title: 'NEC 2023', sub: 'Code-compliant design' },
        { icon: 'building', title: 'IBC / IRC', sub: 'Structural standards' },
        { icon: 'shield-check', title: 'ISO 9001', sub: 'Aligned QA process' },
        { icon: 'hard-hat', title: 'OSHA 30', sub: 'Trained field team' },
      ],
    },

    /* ----------------------------------------------------------------------
       HOME: "CHECK YOUR AHJ" tool (DEMO sample data)
       ---------------------------------------------------------------------- */
    ahj: {
      samples: [
        { zip: '77002', city: 'Houston', state: 'TX', ahj: 'City of Houston Building Department', utility: 'CenterPoint Energy', review: '5–7 business days', submission: 'Online portal', code: 'NEC 2020 · IRC 2021', stamps: 'Structural + electrical', requirements: ['Wind-load attachment details', 'Structural letter', 'Rapid shutdown labels', 'Online submittal'] },
        { zip: '78701', city: 'Austin', state: 'TX', ahj: 'City of Austin Development Services', utility: 'Austin Energy', review: '3–5 business days', submission: 'Online portal', code: 'NEC 2020 · IRC 2021', stamps: 'Structural letter', requirements: ['Utility pre-approval', 'Structural letter', 'Line-side tap details', 'Online submittal'] },
        { zip: '90012', city: 'Los Angeles', state: 'CA', ahj: 'Los Angeles Dept. of Building & Safety', utility: 'LADWP', review: '1–10 business days', submission: 'Online (express permit)', code: 'CEC 2022 · CRC 2022', stamps: 'Structural if non-standard', requirements: ['Express permit eligible', 'Fire department setbacks', 'Title 24 compliance', 'Online submittal'] },
        { zip: '85004', city: 'Phoenix', state: 'AZ', ahj: 'City of Phoenix Planning & Development', utility: 'APS or SRP', review: '5–10 business days', submission: 'Online portal', code: 'NEC 2017 · IRC 2018', stamps: 'Structural + electrical', requirements: ['Utility application first', 'Structural letter', 'Fire pathways', 'Online submittal'] },
        { zip: '33101', city: 'Miami', state: 'FL', ahj: 'City of Miami Building Department', utility: 'Florida Power & Light', review: '7–14 business days', submission: 'Online portal', code: 'NEC 2020 · FBC 2023', stamps: 'Structural + electrical', requirements: ['High-velocity hurricane zone', 'Wind-load calcs', 'Product approvals (NOA)', 'Signed & sealed plans'] },
        { zip: '80202', city: 'Denver', state: 'CO', ahj: 'Denver Community Planning & Development', utility: 'Xcel Energy', review: '5–10 business days', submission: 'Online portal', code: 'NEC 2023 · IRC 2021', stamps: 'Structural letter', requirements: ['Snow-load review', 'Structural letter', 'Rapid shutdown labels', 'Online submittal'] },
        { zip: '10001', city: 'New York', state: 'NY', ahj: 'NYC Department of Buildings', utility: 'Con Edison', review: '10–20 business days', submission: 'Online portal', code: 'NEC 2017 · NYC BC 2022', stamps: 'PE / RA stamped plans', requirements: ['Registered design professional', 'FDNY setbacks', 'Structural analysis', 'Online submittal'] },
        { zip: '94103', city: 'San Francisco', state: 'CA', ahj: 'SF Department of Building Inspection', utility: 'PG&E', review: '1–10 business days', submission: 'Online', code: 'CEC 2022 · CRC 2022', stamps: 'Structural if non-standard', requirements: ['Over-the-counter eligible', 'Fire department review', 'Title 24 compliance', 'Online submittal'] },
      ],
      /* Shown for any other valid ZIP (state is detected from the ZIP prefix) */
      generic: {
        ahj: 'Local building department',
        utility: 'Confirmed at order',
        review: '5–10 business days',
        submission: 'Online or in person',
        code: 'NEC 2020 / 2023',
        stamps: 'Confirmed for your AHJ',
        requirements: ['Plan set + spec sheets', 'Structural review', 'Electrical one-line', 'Utility application'],
      },
    },

    /* ----------------------------------------------------------------------
       HOME: HOMEOWNER SAVINGS CALCULATOR (assumptions, for illustration)
       ---------------------------------------------------------------------- */
    savings: {
      defaultBill: 180,          // $ per month
      defaultRate: 0.17,         // $ per kWh
      sunHours: { low: 3.8, average: 4.6, high: 5.6 }, // peak sun hours per day
      sunExamples: { low: 'e.g. Seattle, Boston', average: 'e.g. Houston, Atlanta', high: 'e.g. Phoenix, Las Vegas' },
      energyShare: 0.9,          // share of the bill solar can offset (rest = fixed fees)
      systemDerate: 0.8,         // real-world system losses
      costPerWatt: 2.8,          // installed cost, $ per watt (DEMO assumption)
      panelWatts: 410,
      rateEscalator: 0.03,       // utility price increase per year
      degradation: 0.005,        // panel output loss per year
      years: 25,
      co2PerKwh: 0.00039,        // metric tons CO₂ per kWh (US grid average)
    },

    /* ----------------------------------------------------------------------
       QUOTE / ORDER FORM OPTIONS
       ---------------------------------------------------------------------- */
    quote: {
      projectTypes: [
        { id: 'residential', label: 'Residential', text: 'Homes and small rooftops', icon: 'home' },
        { id: 'commercial', label: 'Commercial', text: 'C&I rooftop, carport, ground', icon: 'building' },
        { id: 'battery', label: 'Battery storage', text: 'ESS retrofits and backup', icon: 'battery' },
      ],
      services: [
        { id: 'plan-set', label: 'Permit plan set', price: PRICES.planSet, icon: 'file-text' },
        { id: 'structural-stamp', label: 'Structural PE stamp', price: PRICES.peStamp, icon: 'stamp' },
        { id: 'electrical-stamp', label: 'Electrical PE stamp', price: PRICES.peStamp, icon: 'zap' },
        { id: 'permitting', label: 'Permit running', price: PRICES.permitting, icon: 'send' },
        { id: 'interconnection', label: 'Interconnection & PTO', price: PRICES.interconnection, icon: 'plug' },
        { id: 'site-survey', label: 'Site survey review', price: PRICES.siteSurvey, icon: 'camera' },
        { id: 'proposal', label: 'Sales proposal', price: PRICES.proposal, icon: 'presentation' },
      ],
      inverterTypes: ['Microinverters', 'String inverter', 'String inverter + optimizers', 'Hybrid inverter', 'Not sure yet'],
      roofTypes: ['Comp shingle', 'Concrete tile', 'Clay tile', 'Metal standing seam', 'Metal corrugated', 'Flat / TPO', 'Ground mount'],
      panelRatings: ['100 A', '125 A', '150 A', '200 A', '225 A', '400 A', 'Not sure'],
      referral: ['Google search', 'Referral from another installer', 'LinkedIn', 'Industry event', 'Other'],
    },

    contactTopics: ['Get a quote', 'Permit plan sets', 'PE stamps', 'Permit running', 'Interconnection & PTO', 'Volume pricing / partnership', 'Something else'],

    /* ----------------------------------------------------------------------
       CLIENT PORTAL DEMO DATA
       Times are "hours ago", so the demo always looks current.
       Status keys: drawing · pe-review · submitted · approved
       ---------------------------------------------------------------------- */
    portal: {
      user: { name: 'Jordan Hayes', role: 'Operations Lead', company: 'Lakeshore Solar Co.', photo: '1566492031773-4f4e44671857' },
      team: {
        pm: { name: 'Emily Carter', role: 'Project Manager', photo: '1580489944761-15a19d654956' },
        designer: { name: 'Kevin Walsh', role: 'Lead Solar Designer', photo: '1531427186611-ecfd6d936c79' },
        engineer: { name: 'Michael Torres, PE', role: 'Engineer of Record', photo: '1560250097-0b93528c311a' },
      },
      avgTurnaroundHrs: 21.4,
      /* Status labels + badge styles (classes live in styles.css) */
      statuses: {
        drawing: { label: 'Drawing', badge: 'badge-drawing', seg: 'seg-drawing', progress: 25 },
        'pe-review': { label: 'PE Review', badge: 'badge-review', seg: 'seg-review', progress: 55 },
        submitted: { label: 'Submitted to AHJ', badge: 'badge-submitted', seg: 'seg-submitted', progress: 80 },
        approved: { label: 'Approved', badge: 'badge-approved', seg: 'seg-approved', progress: 100 },
      },
      projects: [
        { id: 'GS-24817', customer: 'Thompson Residence', address: '4127 Willow Bend Dr', city: 'Houston', state: 'TX', zip: '77025', type: 'Residential', kw: 8.2, modules: '20 × Qcells Q.TRON 410 W', inverter: 'Enphase IQ8M microinverters', battery: '', roof: 'Comp shingle', ahj: 'City of Houston', utility: 'CenterPoint Energy', status: 'pe-review', createdHrs: 31, updatedHrs: 2, services: ['Plan set', 'Both PE stamps', 'Permit running'] },
        { id: 'GS-24816', customer: 'Garcia Residence', address: '918 Maple Ridge Ln', city: 'Austin', state: 'TX', zip: '78745', type: 'Residential', kw: 10.25, modules: '25 × REC Alpha Pure-R 410 W', inverter: 'Tesla Powerwall 3 (integrated inverter)', battery: 'Tesla Powerwall 3', roof: 'Comp shingle', ahj: 'City of Austin', utility: 'Austin Energy', status: 'drawing', createdHrs: 6, updatedHrs: 5, services: ['Plan set', 'Battery add-on', 'Both PE stamps', 'Interconnection & PTO'], attention: 'Confirm the Powerwall location (garage or exterior wall).' },
        { id: 'GS-24812', customer: 'Patel Residence', address: '2210 Desert Bloom Ave', city: 'Phoenix', state: 'AZ', zip: '85016', type: 'Residential', kw: 12.3, modules: '30 × Canadian Solar HiKu6 410 W', inverter: 'SolarEdge SE10000H + optimizers', battery: '', roof: 'Concrete tile', ahj: 'City of Phoenix', utility: 'APS', status: 'submitted', createdHrs: 76, updatedHrs: 22, services: ['Plan set', 'Both PE stamps', 'Permit running', 'Interconnection & PTO'] },
        { id: 'GS-24809', customer: 'Riverside Plaza', address: '1450 Commerce Pkwy', city: 'Sugar Land', state: 'TX', zip: '77479', type: 'Commercial', kw: 96.8, modules: '220 × Jinko Tiger Neo 440 W', inverter: '2 × SolarEdge SE43.2K', battery: '', roof: 'Flat TPO', ahj: 'City of Sugar Land', utility: 'CenterPoint Energy', status: 'drawing', createdHrs: 28, updatedHrs: 20, services: ['Commercial plan set', 'Both PE stamps', 'Permit running', 'Interconnection & PTO'], attention: 'Upload the latest roof survey for the east wing.' },
        { id: 'GS-24805', customer: 'Nguyen Residence', address: '77 Seabreeze Ct', city: 'San Diego', state: 'CA', zip: '92109', type: 'Residential', kw: 6.88, modules: '16 × REC Alpha Pure-RX 430 W', inverter: 'Enphase IQ8A microinverters', battery: '', roof: 'Clay tile', ahj: 'City of San Diego', utility: 'SDG&E', status: 'approved', createdHrs: 170, updatedHrs: 46, services: ['Plan set', 'Structural PE stamp', 'Permit running'] },
        { id: 'GS-24801', customer: 'Johnson Residence', address: '3302 Pecan Hollow', city: 'San Antonio', state: 'TX', zip: '78230', type: 'Residential', kw: 9.6, modules: '24 × Qcells Q.PEAK DUO 400 W', inverter: 'SolarEdge SE7600H', battery: 'Enphase IQ Battery 5P', roof: 'Comp shingle', ahj: 'City of San Antonio', utility: 'CPS Energy', status: 'approved', createdHrs: 220, updatedHrs: 70, services: ['Plan set', 'Battery add-on', 'Both PE stamps'] },
        { id: 'GS-24798', customer: 'Miller Residence', address: '15 Aspen Way', city: 'Denver', state: 'CO', zip: '80220', type: 'Residential', kw: 7.38, modules: '18 × REC Alpha Pure-R 410 W', inverter: 'Enphase IQ8M microinverters', battery: '', roof: 'Comp shingle', ahj: 'City of Denver', utility: 'Xcel Energy', status: 'submitted', createdHrs: 120, updatedHrs: 75, services: ['Plan set', 'Structural PE stamp', 'Permit running'] },
        { id: 'GS-24794', customer: 'Wilson Residence', address: '640 Palmetto St', city: 'Tampa', state: 'FL', zip: '33606', type: 'Residential', kw: 11.07, modules: '27 × Canadian Solar HiKu6 410 W', inverter: 'Enphase IQ8+ microinverters', battery: '', roof: 'Metal standing seam', ahj: 'City of Tampa', utility: 'TECO', status: 'pe-review', createdHrs: 98, updatedHrs: 9, services: ['Plan set', 'Both PE stamps', 'Permit running'] },
        { id: 'GS-24790', customer: 'Lakeside Storage', address: '8800 Industrial Blvd', city: 'Katy', state: 'TX', zip: '77494', type: 'Commercial', kw: 148.5, modules: '330 × Jinko Tiger Neo 450 W', inverter: '3 × SMA Sunny Tripower CORE2', battery: '', roof: 'Metal standing seam', ahj: 'Harris County', utility: 'CenterPoint Energy', status: 'submitted', createdHrs: 140, updatedHrs: 30, services: ['Commercial plan set', 'Both PE stamps', 'Permit running', 'Interconnection & PTO'] },
        { id: 'GS-24786', customer: 'Brown Residence', address: '2905 Oak Meadow Dr', city: 'Plano', state: 'TX', zip: '75025', type: 'Residential', kw: 8.8, modules: '22 × Qcells Q.PEAK DUO 400 W', inverter: 'Enphase IQ8M microinverters', battery: '', roof: 'Comp shingle', ahj: 'City of Plano', utility: 'Oncor', status: 'approved', createdHrs: 260, updatedHrs: 120, services: ['Plan set', 'Both PE stamps'] },
        { id: 'GS-24781', customer: 'Davis Residence', address: '412 Sunset Ridge', city: 'Las Vegas', state: 'NV', zip: '89135', type: 'Residential', kw: 13.53, modules: '33 × REC Alpha Pure-R 410 W', inverter: 'SolarEdge SE11400H', battery: 'Tesla Powerwall 3', roof: 'Concrete tile', ahj: 'Clark County', utility: 'NV Energy', status: 'approved', createdHrs: 330, updatedHrs: 170, services: ['Plan set', 'Battery add-on', 'Both PE stamps', 'Interconnection & PTO'] },
        { id: 'GS-24777', customer: 'Clark Residence', address: '1189 Bayview Rd', city: 'Charleston', state: 'SC', zip: '29412', type: 'Residential', kw: 6.97, modules: '17 × Canadian Solar HiKu6 410 W', inverter: 'Enphase IQ8M microinverters', battery: '', roof: 'Metal standing seam', ahj: 'City of Charleston', utility: 'Dominion Energy SC', status: 'approved', createdHrs: 380, updatedHrs: 200, services: ['Plan set', 'Structural PE stamp'] },
      ],
      notifications: [
        { icon: 'stamp', text: 'PE review started for GS-24817', hrs: 2, project: 'GS-24817' },
        { icon: 'clipboard-check', text: 'GS-24794 passed quality check', hrs: 9, project: 'GS-24794' },
        { icon: 'send', text: 'GS-24812 submitted to City of Phoenix', hrs: 22, project: 'GS-24812' },
        { icon: 'badge-check', text: 'GS-24805 approved by City of San Diego', hrs: 46, project: 'GS-24805' },
      ],
      invoices: [
        { id: 'INV-1048', daysAgo: 2, projects: 7, amount: 1284.0, status: 'due' },
        { id: 'INV-1041', daysAgo: 9, projects: 11, amount: 2046.5, status: 'paid' },
        { id: 'INV-1035', daysAgo: 16, projects: 9, amount: 1712.0, status: 'paid' },
        { id: 'INV-1029', daysAgo: 23, projects: 10, amount: 1968.75, status: 'paid' },
        { id: 'INV-1022', daysAgo: 30, projects: 6, amount: 1155.0, status: 'paid' },
      ],
      paymentMethod: 'Visa ending in 4242',
    },

    /* ----------------------------------------------------------------------
       REFERENCE DATA (no need to edit)
       ---------------------------------------------------------------------- */
    usStates: [
      ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'],
      ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'District of Columbia'], ['FL', 'Florida'],
      ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'], ['IN', 'Indiana'],
      ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'], ['ME', 'Maine'],
      ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'], ['MS', 'Mississippi'],
      ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'], ['NH', 'New Hampshire'],
      ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'], ['NC', 'North Carolina'], ['ND', 'North Dakota'],
      ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'], ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'],
      ['SC', 'South Carolina'], ['SD', 'South Dakota'], ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'],
      ['VT', 'Vermont'], ['VA', 'Virginia'], ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'],
      ['WY', 'Wyoming'],
    ],
    /* First three ZIP digits → state (used by the AHJ checker) */
    zipRanges: [
      [10, 27, 'MA'], [28, 29, 'RI'], [30, 38, 'NH'], [39, 49, 'ME'], [50, 59, 'VT'], [60, 69, 'CT'],
      [70, 89, 'NJ'], [100, 149, 'NY'], [150, 196, 'PA'], [197, 199, 'DE'], [200, 205, 'DC'],
      [206, 219, 'MD'], [220, 246, 'VA'], [247, 268, 'WV'], [270, 289, 'NC'], [290, 299, 'SC'],
      [300, 319, 'GA'], [320, 349, 'FL'], [350, 369, 'AL'], [370, 385, 'TN'], [386, 397, 'MS'],
      [398, 399, 'GA'], [400, 427, 'KY'], [430, 458, 'OH'], [460, 479, 'IN'], [480, 499, 'MI'],
      [500, 528, 'IA'], [530, 549, 'WI'], [550, 567, 'MN'], [570, 577, 'SD'], [580, 588, 'ND'],
      [590, 599, 'MT'], [600, 629, 'IL'], [630, 658, 'MO'], [660, 679, 'KS'], [680, 693, 'NE'],
      [700, 714, 'LA'], [716, 729, 'AR'], [730, 749, 'OK'], [750, 799, 'TX'], [800, 816, 'CO'],
      [820, 831, 'WY'], [832, 838, 'ID'], [840, 847, 'UT'], [850, 865, 'AZ'], [870, 884, 'NM'],
      [885, 885, 'TX'], [889, 898, 'NV'], [900, 961, 'CA'], [967, 968, 'HI'], [970, 979, 'OR'],
      [980, 994, 'WA'], [995, 999, 'AK'],
    ],
  };
})();
