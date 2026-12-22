# mhdsajad.me

Personal portfolio of Muhammed Sajad, built with [Astro](https://astro.build) and hosted on GitHub Pages.

## Change the words

All text lives in `src/content/`. Edit a file, commit to a branch and open a pull request.

| To change | Edit |
|---|---|
| Hero, contact, links, CV file name, page title | `site.json` |
| About me | `about.md` |
| My path so far | `path.json` |
| What I work with | `skills.json` |
| A project | `projects/*.md` |
| Other projects | `other-projects.json` |

Project screenshots are in `src/assets/projects/`. The build fails with a message if a field is missing or misspelled.

## Run it

```sh
npm ci
npm run dev
```

The other commands are in `CLAUDE.md`. The design reference and the spec are in `docs/`.
