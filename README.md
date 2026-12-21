# Yao Zheng — Academic Website

Source for [Yao Zheng's academic website](https://gustybear.github.io/) at the University of Hawaiʻi at Mānoa, built with Hugo and Hugo Blox. It contains the academic profile, publications, grants, projects, courses, team, facilities, and events.

## Local development

Use **Node.js 20**, **pnpm 10.14.0**, and **Hugo 0.148.2 Extended** to match CI. Hugo modules also require Go; the date scripts require Python 3.9 or newer.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` starts the Hugo development server. `pnpm build` creates a minified site in `public/`; production date preparation and validation are separate steps described below.

## Source map

| Path                                                                                                 | What to edit                                                                                 |
| ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `content/_index.md`                                                                                  | Homepage sections, collection filters, and biography profile selection                       |
| `content/authors/admin/_index.md`                                                                    | Homepage biography, affiliations, interests, education, and profile links                    |
| `content/authors/`, `content/team/`                                                                  | Author records and team profiles                                                             |
| `content/teaching/`, `content/docs/`                                                                 | Course pages, exams, and tutorials                                                           |
| `content/grant/`, `content/publication/`, `content/projects/`, `content/event/`, `content/facility/` | Section pages and their bundled images or citation files                                     |
| `config/_default/`                                                                                   | Hugo settings, navigation, theme parameters, language, and module mounts                     |
| `layouts/`                                                                                           | Hugo templates, shared partials, and theme overrides                                         |
| `assets/css/`, `assets/media/`                                                                       | Shared styles and Hugo-processed media                                                       |
| `static/`                                                                                            | Files copied directly to the published site, including standalone pages and course downloads |
| `scripts/`, `.github/workflows/`                                                                     | Build validation and automation                                                              |

`public/`, `resources/`, and `node_modules/` are generated. Change their source files instead.

## Editing content

Keep a page's Markdown, frontmatter, and bundled media together. Preserve existing URLs, dates, draft flags, publication metadata, and status labels unless the change specifically concerns them. `date` and `publishDate` describe the content and its publication; they are separate from the Git-derived update timestamp.

The homepage Courses collection uses **OR** matching: it includes courses tagged `current semester` **or** `proposed course`. Its `count: 0` displays all matching courses. Keep proposed courses explicitly labeled as proposed; `layouts/_partials/views/card.html` uses these tags for course badges.

The homepage biography uses the `admin` author profile. Other author records, including `content/authors/yao-zheng/`, serve their own pages and references; update the relevant records when changing shared profile information.

The standalone workshop sites live in `static/isac2-2027/` and `static/qemi-2027/`. Each owns its HTML, stylesheet, and assets. Where a content entry links to one of these sites, preserve its `url` and `build.render: link` settings so Hugo lists the entry without generating a competing page at that URL.

OpenISAC is maintained at [OpenISAC/openisac.github.io](https://github.com/OpenISAC/openisac.github.io) and published at <https://openisac.github.io/>. Its project entry uses `external_link` so cards open that website. `static/openisac/index.html` only redirects old bookmarks; do not restore a duplicate site there.

## Formatting and shared styles

```sh
pnpm format
pnpm format:check
```

Prettier settings are in `.prettierrc.json`, with exclusions in `.prettierignore`. Content Markdown is excluded from automatic formatting because Hugo shortcodes, nested tables, and deliberate line breaks can change meaning when reformatted. Format frontmatter and Markdown carefully, preserving values, table cells, and shortcode syntax. Bibliographic records and exported course documents are also excluded.

Shared custom CSS lives in `assets/css/` and is assembled by `layouts/_partials/hooks/head-end/site-styles.html`. The hook inlines the resulting CSS in `<style id="site-styles">`. This keeps cached HTML paired with its custom styles after a new Pages deployment replaces older assets, avoiding requests for removed hashed CSS files. Theme and external stylesheets remain separate.

## Production build and checks

Run date preparation in a **disposable checkout with full Git history**. `scripts/prepare_page_dates.py` writes temporary `git_lastmod` frontmatter and standalone-page metadata/footer markers into tracked source files. These changes belong only to the build copy and must not be committed.

For example, this builds the committed `HEAD` in a separate worktree:

```sh
git worktree add --detach ../site-build-check HEAD
cd ../site-build-check
pnpm install --frozen-lockfile
python3 scripts/test_page_dates.py
python3 scripts/prepare_page_dates.py
HUGO_ENVIRONMENT=production hugo --minify --baseURL 'https://example.org/~yaozheng/'
python3 scripts/check_site.py public
python3 scripts/check_page_dates.py public
```

Update timestamps come from Git committer history, including page bundles and relevant standalone assets. A plain Hugo build falls back to Git history. Neither path uses the build clock as a page-update date.

`scripts/check_layout.mjs` adds desktop/mobile and light/dark browser checks. It requires Playwright with Chromium and `PLAYWRIGHT_MODULE` set to the installed module's absolute `index.mjs` path. The check workflow shows the complete setup and uploads layout screenshots and the built preview.

## Deployment

`.github/workflows/deploy.yml` builds and deploys GitHub Pages on pushes to `main` or a manual workflow run. It checks out full history, prepares page dates, builds with the Pages-provided base URL, validates the generated site, and uploads the Pages artifact.

`.github/workflows/check-site.yml` validates pull requests and manual runs, including formatting, date tests, generated metadata, shared page styles, and browser layouts. The publication import workflow converts changes to `publications.bib` into a pull request.

`netlify.toml` and the `Makefile` retain alternative or older publishing configuration. The active GitHub Pages workflow is the reference for CI versions and deployment behavior.
