# Portfolio build spec

Site: https://mhdsajad.me (and www). Repo: `mhd-sajad/mhd-sajad.github.io`. Design confirmed 23 Dec 2026.

## 1. Goal

A one-page portfolio that helps recruiters see quickly that Sajad builds and ships AI products. He is looking for full-time GenAI, LLM engineering and MLOps roles.

`docs/reference/design.html` is the approved design. Open it in a browser and match it: layout, sizes, colours, words and scroll behaviour. `desktop.jpg` and `phone.jpg` show key moments. If this spec and the reference disagree about looks, the reference wins.

## 2. Stack

- **Astro**, static output, TypeScript strict. No React in the main site.
- Plain CSS with custom properties. No Tailwind, no animation library.
- Scroll animation uses CSS scroll-driven animations only. The only JavaScript is the theme switch.
- Fonts self-hosted with Fontsource: Unbounded (500, 600) and Onest (400, 500, 600). No requests to Google.
- No analytics, cookies or tracking.

## 3. Page, in order

| Section | Component | Content file |
|---|---|---|
| Header (sticky, curved pill on a solid strip, 76px) | `Header.astro` | `site.json` |
| Hero: name, pitch, two buttons | `Hero.astro` | `site.json` |
| About me | `About.astro` | `about.md` |
| My path so far (cards slide sideways) | `Path.astro` | `path.json` |
| What I work with (five bands) | `Skills.astro` | `skills.json` |
| Projects: HotelFlow, Recruit Lens, Ticket-IQ, Cardiac risk app | `ProjectPanel.astro` | `projects/*.md` |
| Other projects | `OtherProjects.astro` | `other-projects.json` |
| Contact strip | `Contact.astro` | `site.json` |
| Ribbon background | `Ribbon.astro` | none |
| 404 page | `404.astro` | none |

Rules that matter:

- Header shows "Muhammed Sajad", and "M Sajad" at 640px and below. The theme switch is an icon only, with a clear accessible name.
- Content must never show through or overlap the header.
- "About me" and every project panel must fit fully below the header at 1280x800, 1366x620, 1536x730, 1920x960, 1100x650 and 900x560.
- All four project panels have the same size and layout on computers. HotelFlow comes first in the strongest blue.
- HotelFlow keeps its "NB" cost note in the smallest text (13px), word for word.
- "Download CV" downloads `/Muhammed_Sajad_CV.pdf`, in the hero and in contact.
- Links inside About go to the projects section.

## 4. Content files

All words live in `src/content/` as Markdown or JSON, with an Astro content collection schema that fails the build on missing or wrong fields. Sajad must be able to change any text, link, date or project without touching a component. Copy the words from the reference exactly. Do not rewrite, add or invent claims, numbers or dates.

`projects/*.md` fields: `title`, `order`, `lead`, `builtWith`, `image`, `imageAlt`, `links[]` (`label`, `url`, `primary`), optional `note`, `tone` (`accent`, `dark`, `sky`, `pale`). The body is the description.

## 5. Design tokens (`src/styles/tokens.css`)

| Token | Dark (default look) | Light |
|---|---|---|
| Background | `#050a1c` | `#e6eefb` |
| Text | `#f5f8fb` | `#071231` |
| Glass | `rgba(9,18,48,.7)` | `rgba(255,255,255,.74)` |
| Glass edge | `rgba(255,255,255,.2)` | `rgba(255,255,255,.95)` |
| Ribbon 1 to 5 | `#1d4dff` `#4d8dff` `#7fc0ff` `#b6e4ff` `#f0faff` | same |
| Dark ink on light bands | `#071231` | same |

Radii and spacing come from the reference CSS, and so do type sizes on phones. On computers (900px and wider) text is about a fifth smaller than the reference, after a review on 23 Dec 2026: the component CSS is right there. Keep its `--u` unit, which scales About and Projects by the smaller of width and height.

Theme: follow the visitor's system setting on the first visit, then remember their choice in `localStorage`. Set the theme before first paint so there is no flash.

## 6. Motion

- Use `animation-timeline` inside `@supports` and `prefers-reduced-motion: no-preference`, as in the reference.
- Without support, or with reduced motion, all content is visible, in order and readable. Nothing may start hidden and depend on an animation to appear.
- Animate only `transform`, `opacity` and the ribbon's `stroke-dashoffset`.
- Measure scrolling with a 4x slower CPU on a phone size. If it drops frames often, on phones first reduce the glass blur, then stop drawing the ribbon and show it complete. Tell Sajad if you had to.

## 7. Quality bar

- Lighthouse on a production build, mobile: 95+ in Performance, Accessibility, Best Practices and SEO.
- WCAG AA contrast in both themes, visible keyboard focus, a skip link, correct heading order, targets at least 44px high in the header and for buttons.
- No sideways page scroll from 320px to 1920px wide.
- Images through Astro's image tools, with width, height and alt text. Lazy-load everything below the first screen.
- Works in current Chrome, Edge, Safari and Firefox.
- Project links open in a new tab, and say so to screen readers. Other links to other sites open normally. No dead links.

## 8. SEO and sharing

- Title: `Muhammed Sajad | AI Engineer, GenAI and MLOps`
- Description: `AI engineer in Calicut, Kerala. I build AI agents that do real work, and ask before they act. Open to GenAI, LLM engineering and MLOps roles.`
- Canonical `https://mhdsajad.me/`, Open Graph and Twitter card with `/og.png` (1200x630), JSON-LD `Person` with GitHub, LinkedIn and LeetCode in `sameAs`.
- `sitemap`, `robots.txt`, `favicon.svg`, `apple-touch-icon.png`, `theme-color` for both themes.

## 9. Tests in CI

- `astro check` and build.
- Playwright: no sideways scroll, no console errors, header never overlapped, About and project panels fit at the six sizes in section 3, theme switch works and is remembered, reduced-motion shows all content, CV downloads.
- axe accessibility check in both themes.
- Internal links and images resolve.
- Lighthouse CI with the 95 budget. If the shared runner makes Performance noisy, use the median of 3 runs.

## 10. Hosting

GitHub Pages, deployed by GitHub Actions on push to `main`. See `docs/GITHUB_PAGES_SETUP.md`. The `hotelflow` subdomain belongs to another live app on Azure: never touch it.

## 11. Not in this build

- A HotelFlow case study page (decided: no).
- The "Ask about me" chatbot. It comes later as its own task: `docs/CHATBOT_PROMPT.md`.
