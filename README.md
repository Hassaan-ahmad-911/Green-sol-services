# GreenSol Services: demo website

A modern, fully responsive demo website for **GreenSol Services** (greensolservices.com), covering solar system designs (plan sets), PEC-registered engineer stamps, building and society NOCs and net metering approvals for installers across Pakistan. All prices are in Pakistani rupees (PKR) and all locations and contact details are Pakistani demo data.

It's built with **HTML + Tailwind CSS (CDN) + vanilla JavaScript**. There's no build step: deploy the folder as-is.

## Pages

| Page | File | Highlights |
|---|---|---|
| Home | `index.html` | Hero, animated stats, services, 4-step process, **Check your area** tool (city → electricity company / DISCO), pricing preview, portal preview, **homeowner savings calculator**, testimonials, FAQ |
| Services | `services.html` | One section per service with photo, bullets, turnaround, price and CTA |
| Pricing | `pricing.html` | Price cards, add-ons, **live cost calculator**, volume discounts, comparison table |
| Get a Quote | `quote.html` | 5-step order form with validation, drag & drop uploads, live estimate, review and success screen |
| Client Login | `login.html` | Demo login (any email + password works) |
| Client Dashboard | `dashboard.html` | Overview, projects table with filters, project detail with timeline/documents/messages, documents, billing, support, settings |
| About | `about.html` | Story, mission, quality-control steps, team, expertise, badges |
| FAQ | `faq.html` | Grouped accordion with live search and topic filters |
| Contact | `contact.html` | Contact form, WhatsApp, book a call, live open/closed hours, map |
| Legal | `legal.html` | Privacy Policy and Terms of Service |
| 404 | `404.html` | Friendly not-found page (Vercel serves it automatically) |

Shared on every page: a sticky top bar (offer banner + header, stuck together) with a services mega menu, a mobile menu, a "Book a call" modal, a floating WhatsApp button, a rich footer and a newsletter form.

## Project structure

```
├── index.html, services.html, pricing.html, quote.html, login.html,
│   dashboard.html, about.html, faq.html, contact.html, legal.html, 404.html
├── favicon.svg
├── vercel.json              # clean URLs + basic security headers
└── assets/
    ├── css/styles.css       # buttons, forms, cards, animations
    └── js/
        ├── theme.js         # Tailwind theme (colors, fonts, shadows)
        ├── data.js          # ★ ALL demo content: edit this file
        ├── main.js          # shared: header, footer, icons, modal, animations
        ├── home-motion.js   # home page only: GSAP hero intro, parallax, step line, crossfade
        └── home.js, services.js, pricing.js, quote.js, login.js,
            dashboard.js, about.js, faq.js, contact.js   # page scripts
```

## Replacing the demo content

Almost everything lives in **`assets/js/data.js`**: company details, phone, WhatsApp, address, hours, social links, stats, services, prices, testimonials, FAQ, team, badges, cities and DISCOs for the area checker, savings assumptions and dashboard data. Search the file for `DEMO` to find each placeholder.

- **Prices:** change the `PRICES` block at the top (amounts in PKR). Cards, calculator and quote form all update. Amounts are formatted as `Rs 15,000` by `GS.money()` in `main.js`.
- **Key numbers** (plan sets, approval rate, installers): change the `KEY` block.
- **Photos:** change the Unsplash IDs in `images`, `serviceImages`, `stepImages`, `services`, `team` and `testimonials`. You can also point them at your own image URLs by editing `imgUrl()` in `main.js`.

## Run locally

Any static server works:

```bash
npx serve .
# or
python -m http.server 8080
```

Then open http://localhost:8080 (or the port shown).

## Deploy to Vercel

1. Push this folder to a GitHub repository, or run `npx vercel` in this folder.
2. In Vercel, choose **Framework preset: Other**, leave the build command empty and set the output directory to `.` (the root).
3. Deploy. `vercel.json` turns on clean URLs (`/pricing` instead of `/pricing.html`).

## Production notes

- Tailwind runs from its CDN, so the browser console shows Tailwind's "not for production" warning. For the final site, compile Tailwind with the Tailwind CLI to get a small static CSS file and faster loading.
- Forms, login, uploads and the dashboard are **front-end only**. Connect the quote and contact forms to a backend or form service, and the portal to a real auth and database, before launch.
- The demo portal saves orders and the login session in the browser's `localStorage`.
