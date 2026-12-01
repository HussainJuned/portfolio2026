import type { SiteContent } from './content.ts'

/**
 * Starting content. The API seeds an empty database with this, and the site
 * falls back to it if the API can't be reached.
 */
export const defaultContent: SiteContent = {
  profile: {
    name: 'Amdad Hussain Juned',
    brand: 'Juned',
    role: 'Junior Software Engineer',
    location: 'Lisbon area',
    intro:
      'I build full-stack web apps: React and TypeScript interfaces backed by REST APIs and SQL databases. I hold an M.Sc. in Computer and Systems Science from Stockholm University. Based near Lisbon and open to full-time developer roles.',
    about: [
      "I'm a developer based in Setúbal, working part-time as a remote Full Stack Developer at Advance Solution since June 2025, where I develop, test and fix features used in production.",
      'I recently completed an M.Sc. in Computer and Systems Science at Stockholm University. My thesis benchmarked the performance of React, Vue and Svelte under high data load.',
      "I'm looking for a full-time junior backend or frontend or full stack role, and I'm open to relocating.",
    ],
    photoUrl: '',
  },
  contact: {
    email: 'hussainjuned99@gmail.com',
    phone: '',
    message:
      "I'm open to full-time junior developer roles and happy to relocate. The quickest way to reach me is by email.",
    socials: [
      {
        platform: 'github',
        label: 'GitHub',
        url: 'https://github.com/HussainJuned',
      },
      {
        platform: 'linkedin',
        label: 'LinkedIn',
        url: 'https://linkedin.com/in/hussain-juned',
      },
    ],
  },
  experience: [
    {
      id: 1,
      role: 'Full Stack Developer',
      company: 'Advance Solution',
      companyUrl: '',
      location: 'Remote',
      employmentType: 'Part-time',
      startDate: 'Jun 2025',
      endDate: '',
      highlights: ['Develop, test and fix features used in production.'],
      tags: [],
    },
  ],
  skills: [
    {
      id: 1,
      title: 'Frontend',
      items: ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind'],
    },
    {
      id: 2,
      title: 'Backend',
      items: ['PHP', 'Laravel', 'REST APIs', 'Node.js'],
    },
    { id: 3, title: 'Databases', items: ['MySQL', 'SQL', 'MongoDB'] },
    { id: 4, title: 'Tools', items: ['Git', 'GitHub', 'Vite', 'AWS'] },
  ],
  projects: [
    {
      id: 2,
      slug: 'shopkit',
      title: 'ShopKit: e-commerce platform',
      summary:
        'A reusable e-commerce platform: one Next.js codebase that runs separate online shops, each with its own database, settings, theme and deployment. Two live shops are built on it: ZenTex (men\x27s clothing, Bangladesh) and Dubai Elegance (modest fashion, UK).',
      body: "## Overview\n\nShopKit is a reusable e-commerce platform that I designed and built on my own. One Next.js codebase runs separate online shops: each has its own database, configuration, theme, texts and deployment, and the shared code contains no shop name, colour or product word. Two live shops are built on it:\n\n- **ZenTex** ([zentex.trade](https://zentex.trade/en)): men's clothing in Bangladesh. Bangla and English, prices in taka, cash on delivery with the delivery charge paid in advance by bKash or Nagad.\n- **Dubai Elegance**: abayas and modest fashion in the UK. English and Bangla, prices in pounds, UK postcode addresses and payment by bank transfer.\n\nLaunching the second shop turned country-specific code into per-shop settings: address formats (a district list or a postcode), phone number rules, currency and money formatting, delivery options and the payment flow.\n\n## Storefront\n\n- Shop and category pages with filters and search, product pages with option pickers and colour swatches, cart and checkout\n- Two languages per shop, each with its own URLs, canonical and hreflang tags\n- Customer accounts (email or Google), saved addresses, order history and order tracking\n- Reviews with star ratings, photos and video, written from a delivered order\n- WhatsApp and Messenger chat, a contact page, SEO (sitemap, Open Graph, JSON-LD product data) and Meta Pixel / Google Analytics events\n\n## Admin\n\n- Mobile-first, because the shop owners and staff work from their phones\n- A dashboard with the day's numbers and what needs doing; order and product lists in pages with database-side search\n- Order pages with next-step buttons, payment checks, tracking numbers, notes and full history\n- Orders taken over WhatsApp or phone: paste the customer's message to fill in the form\n- A flexible catalogue: the owner defines product types, attributes and options as data, without new tables\n- Discounts: shop-wide offers, nth-order offers, buy-more-save-more, per-product sales and one-off customer rewards\n- Owner and staff roles with two-factor login, order emails, and settings for the company details, social media links, logo, theme, fonts and which parts of the shop to show\n\n## How it's built\n\n- **Next.js (App Router), React and TypeScript** with Server Actions, in a **Turborepo + pnpm** monorepo; each shop is a folder of settings, texts and content on top of the shared app\n- **Supabase (PostgreSQL)** for each shop: row-level security enforces the owner and staff roles in the database. Money, stock and order flow are database functions: placing an order reserves stock atomically, and every status change is validated and logged. 26 versioned SQL migrations, covered by 450+ automated security and business-rule tests.\n- Prices are always recalculated on the server; the cart only stores variant IDs and quantities\n- **Tailwind CSS** and shadcn/ui with theme tokens, Zod validation, next-intl for translations\n- Self-hosted on an Oracle Cloud server with **Docker and Caddy** behind Cloudflare. GitHub Actions typechecks, tests and deploys each shop separately, with health checks and automatic rollback. Weekly encrypted database backups; product photos on Cloudflare R2.\n\nThe source code is private because these are client projects. The admin screenshots use sample data.",
      tags: [
        'Next.js',
        'React',
        'TypeScript',
        'Supabase',
        'PostgreSQL',
        'Tailwind',
        'Turborepo',
        'Docker',
      ],
      status: 'in-progress',
      role: 'Solo full-stack developer (client projects)',
      startDate: 'Nov 2026',
      endDate: '',
      coverImage: '',
      gallery: [],
      liveUrl: 'https://zentex.trade/en',
      repoUrl: '',
    },
    {
      id: 1,
      slug: 'dispatch',
      title: 'Dispatch: open-source newsroom',
      summary:
        'An open-source newsroom for a small online newspaper. Editors draft, schedule and publish in a React admin; readers get a fast, server-rendered paper. The live demo lets anyone sign in and try the admin.',
      body: '## Overview\n\nDispatch is a newsroom for a small online newspaper: editors write, schedule and publish articles in a React admin, and readers get a fast, server-rendered paper. The demo paper, The Daily Ledger, runs on it, with invented stories and freely licensed photos.\n\n**Try it:** open the [admin login](https://dispatch.hussainjuned.com/login). The demo account is filled in, so just press Sign in. Everything resets every night.\n\n## For readers\n\n- A front page with a lead story, featured articles, the latest news, the most read, and a block per section\n- Section and topic pages, full-text search, and article pages with key points, photo credits and related stories\n- Plain HTML from the server, built for phones first, with no JavaScript framework on the public side\n- Sitemap, canonical links, Open Graph tags and NewsArticle structured data\n\n## For the newsroom\n\n- Articles are **draft**, **scheduled** or **published**. A scheduled article goes live on its own when its time comes, with no cron job: "published" means the status is published *and* the time has come\n- Rich-text editor (Tiptap), photo cropping, topics, key points, search-engine fields, and a preview that shows a draft exactly as readers will see it\n- An article list with status tabs, search, sorting and one-click "featured" and "trending" switches\n- A dashboard: what\'s coming up, drafts waiting, the most read, and articles per section\n\n## Engineering\n\n- **One rule for "public":** every public page fetches articles through the same `published()` query, so drafts and scheduled articles can\'t leak through a forgotten filter\n- **Safe HTML:** anyone can sign in to the demo, so article HTML is cleaned on save with an allow-list of tags (no scripts, event handlers, iframes or `javascript:` links), and uploads accept photos only, never SVG\n- **A demo that stays usable:** the shared account can\'t change its login, has a smaller upload limit and a per-visitor limit on saves, and a nightly reset rebuilds the paper while keeping real admin accounts\n- **Photos:** each upload becomes three WebP sizes, served with `srcset`\n- **Tests and CI:** 58 Pest tests (publishing rules, sanitising, the demo limits); GitHub Actions runs Pint, Pest on MariaDB, ESLint, Prettier and TypeScript on every push\n- **Deployment:** Docker on my own Linux server behind Caddy; each push is built on the server, checked, and rolled back automatically if the home page doesn\'t answer\n\n## How it\'s built\n\n- **Laravel 12 (PHP)** with **MariaDB**\n- **React 19, TypeScript and Inertia.js** for the admin, **Blade** for the paper, **Tailwind CSS 4** for both\n- spatie/laravel-medialibrary, laravel-tags and laravel-sitemap; Symfony HtmlSanitizer\n- Open source under the MIT licence: [github.com/HussainJuned/dispatch](https://github.com/HussainJuned/dispatch)',
      tags: [
        'Laravel',
        'PHP',
        'MariaDB',
        'React',
        'TypeScript',
        'Inertia.js',
        'Tailwind',
        'Pest',
        'Docker',
      ],
      status: 'completed',
      role: 'Solo full-stack developer',
      startDate: 'Jul 2025',
      endDate: 'Dec 2026',
      coverImage: '',
      gallery: [],
      liveUrl: 'https://dispatch.hussainjuned.com',
      repoUrl: 'https://github.com/HussainJuned/dispatch',
    },
  ],
  theme: { preset: 'teal', defaultMode: 'system' },
}
