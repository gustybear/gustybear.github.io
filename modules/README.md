# Pinned Hugo Blox presentation modules

These are unmodified official modules, loaded through local `replace` entries in
`go.mod`. Local copies make the native presentation templates reproducible when
the upstream module proxy is unavailable. The existing `blox-tailwind` version
and the rest of the website remain unchanged.

| Directory            | Official version | Provenance                                                                                                                                      |
| -------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `blox-plugin-reveal` | `v1.2.1`         | `HugoBlox/hugo-blox-builder`, tag `modules/blox-plugin-reveal/v1.2.1`, commit `37bcd24ab75959c3b5b259269b41fd9190b51594`                        |
| `blox-core`          | `v0.3.1`         | Exact dependency declared by the plugin; `HugoBlox/kit`, tag `modules/blox-core/v0.3.1`; layout tree `29ccc1415bbd31dc089bb16ef12ba3c35be47f45` |

The upstream repository was renamed from `HugoBlox/hugo-blox-builder` to
`HugoBlox/kit`. The original module paths are preserved. Source files were
verified against their Git blob IDs. Each directory includes the upstream MIT
license. No templates from the older monolithic Hugo Blox theme were copied.

The site overrides only `layouts/slides/baseof.html` to use local runtime assets,
the existing update-date partial, and a small classroom stylesheet/initializer.
The native slide separator renderer and `slide`, `fragment`, and `speaker_note`
shortcodes continue to come from `blox-plugin-reveal`. The adapter uses native
Reveal overview/search/notes rather than an additional third-party menu plugin.

Runtime assets, package versions, integrity hashes, and licenses are documented
in `static/vendor/README.md`.
