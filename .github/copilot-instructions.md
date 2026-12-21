# Repository instructions

This is Yao Zheng's Hugo/Hugo Blox academic website. Read `README.md` for the directory map and build commands. Match CI with Node.js 20, pnpm 10.14.0, and Hugo 0.148.2 Extended; Python 3.9+ supports the date scripts. Use pnpm and the existing lockfile. Keep dependency or Hugo module upgrades separate from content and formatting changes.

## Choose the source

- `content/_index.md` defines homepage sections and collection filters. Its biography selects `content/authors/admin/_index.md`.
- `content/authors/` holds author records; `content/team/` holds team pages. Update the relevant record instead of assuming all profiles are shared.
- Course pages belong in `content/teaching/`; exams and tutorials belong in `content/docs/`. Other sections have matching directories under `content/`.
- `config/_default/` holds site settings and navigation. Templates are in `layouts/`; shared CSS and processed media are in `assets/`.
- `static/` is copied directly to the output. `static/isac2-2027/` and `static/qemi-2027/` are standalone sites with their own HTML and CSS. `static/openisac/index.html` only redirects to the organization website at `https://openisac.github.io/`; the OpenISAC project entry uses `external_link` for that destination.
- Edit source files, not generated `public/`, `resources/`, or dependencies in `node_modules/`.

## Preserve content behavior

- Preserve frontmatter values, URLs, dates, citation metadata, draft flags, tables, and research claims unless the requested change addresses them.
- Homepage courses match `current semester` **or** `proposed course`; `count: 0` means all matches. Keep proposed status explicit. The card override in `layouts/_partials/views/card.html` reads these tags.
- Preserve `url` and `build.render: link` on content entries that point to standalone sites, so a Hugo page does not compete with the static page at the same URL.
- Keep shared custom CSS in `assets/css/`. The head hook at `layouts/_partials/hooks/head-end/site-styles.html` assembles and inlines it under `#site-styles`, keeping cached HTML usable when later deployments replace old assets. Preserve that delivery behavior.

## Formatting

Run `pnpm format` for supported source files and `pnpm format:check` to verify them. Follow `.prettierrc.json` and `.prettierignore`; the Go-template plugin handles Hugo layout files.

`content/**/*.md` is deliberately excluded: automatic formatting can alter Hugo shortcodes, nested tables, and line breaks. Clean these files carefully and verify frontmatter values and rendered meaning. Leave BibTeX and exported course documents out of bulk formatting.

## Build and validation

- `pnpm dev` starts the local preview; `pnpm build` creates a minified Hugo build.
- For production parity, use a disposable checkout with full Git history. Run `python3 scripts/test_page_dates.py`, then `python3 scripts/prepare_page_dates.py`, followed by the Hugo production build and `scripts/check_site.py public` and `scripts/check_page_dates.py public` with Python 3.
- Date preparation mutates tracked Markdown and static HTML with temporary metadata. Never commit those prepared source files. Keep authored `date` and `publishDate` distinct from Git-derived update dates.
- For layout changes, follow `.github/workflows/check-site.yml` to install Playwright/Chromium and run `scripts/check_layout.mjs` with `PLAYWRIGHT_MODULE`. Check desktop/mobile layouts and both themes.
- GitHub Pages deploys from `.github/workflows/deploy.yml` on `main` pushes or manual runs. The workflow supplies the deployment base URL. `netlify.toml` and `Makefile` are alternative or older configuration, not the Pages CI reference.
