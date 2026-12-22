# GitHub Pages setup

Repo: `mhd-sajad/mhd-sajad.github.io` (public). Because of that name, no `base` path is needed.
In `astro.config.mjs`: `site: 'https://mhdsajad.me'`.

## 1. Pages source

1. Open the repo on GitHub: **Settings > Pages**.
2. Under **Build and deployment > Source**, choose **GitHub Actions**.

## 2. Workflow

`.github/workflows/deploy.yml` builds the site, runs the checks, then deploys on every push to `main`. Start from Astro's official example: https://docs.astro.build/en/guides/deploy/github/

It needs these permissions: `contents: read`, `pages: write`, `id-token: write`.

## 3. Custom domain

1. **Settings > Pages > Custom domain**: type `mhdsajad.me` and press **Save**.
2. The setting is what counts. With a GitHub Actions deploy, GitHub ignores a `CNAME` file. Keep `public/CNAME` with one line, `mhdsajad.me`, only as a record.
3. Recommended: verify the domain in your GitHub **account** settings, **Pages > Add a domain**. This stops anyone else claiming it. It needs one TXT record in Namecheap.

Your `@` record already points at GitHub Pages, so add the domain soon after the repo exists.

## 4. DNS in Namecheap (Sajad does this)

| Host | Type | Value | Action |
|---|---|---|---|
| `@` | A | `185.199.108.153`, `.109.153`, `.110.153`, `.111.153` | Keep |
| `www` | CNAME | `mhd-sajad.github.io` | Change. It is an A record now. GitHub recommends a CNAME for www |
| `hotelflow` and any record for it, such as `asuid.hotelflow` | any | any | **Do not touch** |

Delete the old `www` A records before you add the CNAME. Do not add a wildcard (`*`) record.

## 5. HTTPS

1. Wait until **Settings > Pages** shows that the DNS check passed.
2. Tick **Enforce HTTPS**. It can take up to 24 hours before GitHub lets you.

## 6. Check

- https://mhdsajad.me opens with a padlock.
- https://www.mhdsajad.me and http://mhdsajad.me both end at https://mhdsajad.me.
- https://hotelflow.mhdsajad.me still works.
