# Your Easy School — Marketing Landing Page

Standalone marketing site for **MS School** by **Runtimux Labs** (youreasyschool.com).

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:4321](http://localhost:4321).

## Configuration

Copy `.env.example` to `.env` and set your app URL:

```env
PUBLIC_APP_URL=https://app.youreasyschool.com
```

Update contact details in `src/config/site.ts`:
- Email, WhatsApp number
- Domain name

## Build & Deploy

```bash
npm run build
npm run preview
```

Deploy the `dist/` folder to any static host (Vercel, Netlify, Cloudflare Pages, etc.).

**Suggested setup:**
- `www.youreasyschool.com` → this landing page
- `app.youreasyschool.com/admin` → ERP application

## Tech Stack

- [Astro 7](https://astro.build) — static site generator
- [Tailwind CSS v4](https://tailwindcss.com) — styling
- No backend required (contact form opens mailto)

## Sections

1. Navbar with Login + Request Demo
2. Hero with trust badges
3. Stats / trust strip
4. Unified Portal highlight (4 roles)
5. Feature grid (8 grouped modules)
6. How it works (3 steps)
7. Product preview carousel
8. Persona benefits (Admin, Teacher, Parent, Student)
9. Contact / demo request form
10. FAQ
11. Footer with Privacy & Terms

## Replace Placeholders

- [ ] Set `PUBLIC_APP_URL` for production login links
- [ ] Update WhatsApp number and email in `src/config/site.ts`
- [ ] Replace Unsplash preview images with real product screenshots
- [ ] Review Privacy Policy and Terms with legal counsel
