# Self-hosted presentation dependencies

Files are copied unmodified from the following official npm packages. Only the
runtime files used by the classroom decks, their fonts, package metadata, and
licenses are included. No npm install step or external CDN is required at runtime.

| Package | Official archive | npm SHA-512 integrity |
| --- | --- | --- |
| Reveal.js 5.0.4 | https://registry.npmjs.org/reveal.js/-/reveal.js-5.0.4.tgz | `sha512-480pVhre9SXWuE4QbDwG0nPrip3TkifflqaKQWF8Ynf4iYIUBfgu5leeMso0srubQsZQ+G2OzktAfAkrvBY0Ww==` |
| KaTeX 0.16.11 | https://registry.npmjs.org/katex/-/katex-0.16.11.tgz | `sha512-RQrI8rlHY92OLf3rho/Ts8i/XvjgguEjOkO1BEXcU3N8BqPpSzBNwV/G0Ukr+P/l3ivvJUE/Fa/CwbS6HesGNQ==` |

Both archive digests were verified before extraction. Reveal.js and KaTeX include
their MIT licenses at their package roots. The Source Sans Pro font license is
retained under `reveal/5.0.4/dist/theme/fonts/source-sans-pro/LICENSE`.

Reveal.js provides navigation, overview, search, zoom, speaker notes, and math
integration. KaTeX supplies local equation rendering and fonts. Only the white
Reveal theme is included. Site presentation adaptations live in
`layouts/slides/baseof.html`, `assets/js/classroom-slides.js`, and
`assets/css/reveal_custom.css`; upstream distribution files are unchanged.
