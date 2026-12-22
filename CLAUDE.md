# CLAUDE.md

Personal portfolio of Muhammed Sajad, an AI engineer. Live at https://mhdsajad.me. Static Astro site on GitHub Pages.

## Read first

1. `docs/SPEC.md`: what to build and the quality bar
2. `docs/reference/design.html`: the approved design. Match it.
3. `docs/GITHUB_PAGES_SETUP.md`: hosting

## How to work with Sajad

- Explain things in plain language. When there is a real choice, give the options and your recommendation, then ask.
- Do not cut scope or change the design without asking.
- Be honest about problems. Say what you tested and what you could not test.
- Keep replies short. Use a task list for work with several steps.

## Rules

- **Words are his.** Never invent or improve claims, numbers, dates or skills. All text lives in `src/content/`.
- **HotelFlow is separate.** Never change `hotelflow.mhdsajad.me`, its DNS records or its repo.
- **DNS is his.** Never change Namecheap. Give him the steps.
- No analytics, trackers, cookies or third-party requests.
- No new dependency without a one-line reason. No CSS framework, no animation library.
- No secrets in this repo, ever. It is public and so is every built file.
- Content must be visible without JavaScript and without animation.

## Commands

Fill these in once the project exists: install, dev, build, preview, check, test.

## Git

- Work on a short branch and open a pull request into `main`. Sajad merges. `main` deploys.
- Clear commit messages, one idea each.
- Before saying something is done: build, run the tests, and look at the page at 1366x620 and 390x844 in both themes.

## Definition of done

Build and tests pass, Lighthouse mobile is 95+ in all four areas, the page matches the reference, and nothing overlaps the header.
