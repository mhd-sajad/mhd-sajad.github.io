Build my personal portfolio site from the hand-off files in this repo.

If you only see a file called `portfolio-handoff.zip`, unzip it into the repo root first (it contains `CLAUDE.md`, `docs/` and `public/`), then delete the zip.

Read these before anything else: `CLAUDE.md`, `docs/SPEC.md`, `docs/reference/design.html` and `docs/GITHUB_PAGES_SETUP.md`. The design is approved, so match it instead of redesigning it.

Work in this order, on a branch, and keep a task list:

1. Set up Astro with TypeScript, the content files and their schema, tokens and fonts.
2. Build the sections in the order of the spec. Port the CSS and scroll behaviour from `design.html` and clean it up into components. Keep the words exactly as they are.
3. Add SEO tags, the sitemap, the 404 page and the "Download CV" links.
4. Add the tests in section 9 and the deploy workflow.
5. Run everything. Look at the page yourself at 1366x620 and 390x844, in light and dark, and compare it with the reference. Fix what differs.
6. Open a pull request into `main`. In it, say what you tested, the Lighthouse scores, what you could not test, and the exact steps I must do by hand.

Go ahead without waiting for me at each step. Ask only if something in the files conflicts or blocks you. Do not merge, do not change DNS, do not touch anything for `hotelflow.mhdsajad.me`, and leave the chatbot for later.
