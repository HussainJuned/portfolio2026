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
      slug: 'portugal-barta',
      title: 'Portugal Barta: news platform',
      summary:
        'A Bangla news site for the Bangladeshi community in Portugal. Fast, SEO-friendly public pages, and a React admin where editors write, crop images, preview and publish articles, flag featured and trending stories, and import AI-drafted articles in one paste.',
      body: "## Overview\n\nPortugal Barta (পর্তুগাল বার্তা) publishes news in Bangla for Bangladeshis living in Portugal. I built the whole platform on my own: the public news site that readers see, and the dashboard the editors use every day to publish.\n\n## Public site\n\n- Home page with featured, trending and most-read stories, plus a section for each category\n- Category, tag and article pages with pagination, related posts and estimated reading time (in Bangla digits)\n- Article URLs with English slugs, so links stay readable when shared\n- Social sharing tuned for Facebook, where most readers come from\n- About, contact (with a working email form), privacy, terms and disclaimer pages, and cookie consent\n- Ad slots (Google AdSense) that never load on admin pages\n\n## Admin dashboard\n\n- Overview of total posts, views, and posts today, this week and this month, with trends and the latest articles\n- Rich-text editor (Tiptap) with links, images and a character count\n- Image upload with cropping, so every cover fits the layout\n- Preview before publishing, and one-click featured and trending flags (also cleared in bulk)\n- **AI-assisted import:** the dashboard generates a prompt with the site's categories and expected JSON format; an editor pastes the AI's answer and the whole form fills in, including the title, body, tags, SEO fields and schema data\n- Login, email verification and password reset\n\n## Performance and SEO\n\n- Public pages are rendered on the server with Blade, so they load fast and search engines see the full content; the admin is a React app\n- Every cover image is converted to four sizes (hero, card, mobile, thumbnail) in WebP with a JPEG fallback, and served lazily with the right size per screen\n- Per-article meta title and description, canonical URLs, Open Graph and Twitter cards, JSON-LD article data and an auto-generated sitemap\n- Query and asset-loading work for better PageSpeed scores: fewer and cached database queries, deferred scripts, preloaded hero images and system fonts\n\n## How it's built\n\n- **Laravel 12 (PHP)** with **MySQL**, following MVC\n- **React, TypeScript and Inertia.js** for the admin, styled with **Tailwind CSS** and Radix UI\n- Spatie packages for media, tags and sitemaps\n- Hosted on shared cPanel hosting\n\nThe source code is private.",
      tags: [
        'Laravel',
        'PHP',
        'MySQL',
        'React',
        'TypeScript',
        'Inertia.js',
        'Tailwind',
      ],
      status: 'completed',
      role: 'Solo full-stack developer',
      startDate: 'Jul 2025',
      endDate: 'Jul 2026',
      coverImage: '',
      gallery: [],
      liveUrl: '',
      repoUrl: '',
    },
  ],
  theme: { preset: 'teal', defaultMode: 'system' },
}
