# PortfoliOS

![PortfoliOS — Kaushal Patel, Data Enthusiast & Full-Stack Developer](public/og-image.png)

A portfolio that works like an operating system: a VS Code–inspired developer portfolio built with **Next.js**, **TypeScript** and **Tailwind CSS**.
It has a working terminal, a command palette (`Ctrl+Shift+P`), closable tabs, 10 colour themes
(including **Kaushal Light** to match kaushalpatel.com), a settings page that changes the site, and an
Articles feed that pulls your latest blog articles from RSS alongside your LinkedIn posts.

## Screenshots

![Home page in the Dark Modern theme: explorer, tabs, hero and an animated kaushal.js editor window](docs/screenshots/home.png)

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/articles.png" alt="Articles page: latest blog articles with search, tag filters and a featured post" />
      <p align="center"><b>Articles</b>: newest blog and LinkedIn posts, searchable by tag</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/projects.png" alt="Projects page: project cards with screenshots, tech tags and category filters" />
      <p align="center"><b>Projects</b>: filter by category, with case studies and demos</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/terminal.png" alt="Built-in terminal running neofetch and the articles command" />
      <p align="center"><b>Terminal</b>: <code>neofetch</code>, <code>articles</code>, <code>theme</code> and more (<code>Ctrl+`</code>)</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/command-palette.png" alt="Command palette listing commands such as Color Theme, Toggle Terminal and Articles" />
      <p align="center"><b>Command palette</b>: every action in one place (<code>Ctrl+Shift+P</code>)</p>
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <img src="docs/screenshots/theme-kaushal-light.png" alt="Home page in the Kaushal Light theme with serif headings on a warm cream background" />
      <p align="center"><b>Themes</b>: 10 colour themes, including Kaushal Light to match kaushalpatel.com</p>
    </td>
  </tr>
</table>

## Getting started

Requires **Node.js 26 LTS** (see `.nvmrc`; run `nvm use` if you use nvm) and **[pnpm](https://pnpm.io)** (`npm install -g pnpm`).
Built with Next.js 16 (Pages Router, Turbopack), React 19, TypeScript and Tailwind CSS 3.

```bash
pnpm install      # install dependencies
pnpm dev          # http://localhost:3000
pnpm build        # production build (also type-checks)
pnpm start        # serve the production build
pnpm typecheck    # TypeScript check only
```

## Editing your content

**All content lives in [`data/`](data/)** — you shouldn't need to touch any components.
Every file is typed (see [`types/content.ts`](types/content.ts)), so your editor will
autocomplete fields and flag mistakes.

| File | What it controls |
| --- | --- |
| `data/profile.ts` | Name, rotating roles, tagline, summary, location, time zone, email, availability status, GitHub username, blog RSS feed (`blogFeed`), resume links |
| `data/experience.ts` | Work history (`end: null` = present) |
| `data/education.ts` | Education history |
| `data/skills.ts` | Skill groups — add/rename groups freely |
| `data/projects.ts` | Projects (`featured: true` shows on the home page first) and tag colours |
| `data/socials.ts` | Social/contact links |
| `data/linkedin.ts` | LinkedIn posts shown on the Articles page next to your blog articles (paste link, date, text — see the file for steps) |
| `data/site.ts` | **SEO:** site URL, titles, description, keywords, share image, Twitter handle |
| `data/navigation.ts` | Pages shown as "files" + each page's SEO description |
| `data/themes.ts` | Colour theme catalogue (palettes are in `styles/themes.css`) |
| `data/settings.ts` | Options on the Settings page and their defaults |

Images (logos, screenshots) go in [`public/`](public/). Remote image hosts must be listed in
`next.config.ts` → `images.remotePatterns`.

## SEO

- Per-page `<title>`, meta description, canonical URL, Open Graph and Twitter cards
  ([`components/Seo.tsx`](components/Seo.tsx))
- JSON-LD structured data: `Person`, `WebSite`, `WebPage`/`ProfilePage`, `BreadcrumbList`
- `/sitemap.xml` and `/robots.txt` generated from `data/`
- Resume available as real HTML (indexable) as well as the PDF
- Share image: `public/og-image.png` (1200×630)

**Set your real domain** in `data/site.ts` (`url`) or with the `NEXT_PUBLIC_SITE_URL`
environment variable — canonical URLs, the sitemap and share cards all use it.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the site (overrides `data/site.ts`) |
| `NOTION_API_TOKEN`, `NOTION_DATABASE_ID` | Contact form → saves messages to a Notion database |
| `GITHUB_TOKEN` | Optional; raises the GitHub API rate limit for the `/github` page (a token with no scopes is enough) |

## Project structure

```
components/   UI: workbench (title bar, explorer, tabs, terminal, palette) + shared widgets
data/         ← your content
pages/        Next.js pages and API routes
styles/       Tailwind entry + theme colour variables
types/        TypeScript types for the content
lib/          GitHub and articles data fetching, date helpers
```

## Articles feed

The Articles page, the home page's **Latest articles** section and the terminal's `articles`
command all show the same feed: your blog's RSS articles plus the LinkedIn posts in
`data/linkedin.ts`, newest first.

- **Blog articles** are read from the RSS feed in `data/profile.ts` → `blogFeed` when a page is
  built, and refreshed at most every 10 minutes. Set `blogFeed: ''` to hide them.
- **LinkedIn posts** have to be added by hand, because LinkedIn doesn't let websites read
  personal posts. See `data/linkedin.ts` for the steps.
- The Articles page shows the 10 newest items (`MAX_POSTS` in `pages/articles.tsx`); the home
  page shows 3. `GET /api/articles?limit=5` returns the same feed as JSON.

## Terminal commands

Open the terminal with `` Ctrl+` `` and type `help`. Highlights: `about`, `skills`, `projects`,
`articles` (alias `blog`, `posts`; e.g. `articles 3`), `contact`, `resume`, `open <file>`,
`theme <name>`, `neofetch` and `node kaushal.js`. Tab autocompletes; ↑/↓ walks the history.
