"""Check Hugo-rendered pages use the shared shell and embedded site styles."""
from html.parser import HTMLParser
from pathlib import Path
import sys
from check_slides import slide_source, check_deck


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.heads = 0
        self.mains = 0
        self.styles = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'head':
            self.heads += 1
        if tag == 'main' and attrs.get('id') == 'main-content':
            self.mains += 1
        if tag == 'style' and attrs.get('id') == 'site-styles':
            self.styles.append('inline:site-styles')
        if tag == 'link' and attrs.get('rel') == 'stylesheet':
            href = attrs.get('href', '')
            if '/css/site-' in href:
                self.styles.append(href)


root = Path(sys.argv[1])
static_root = Path(__file__).resolve().parents[1] / 'static'
errors = []
count = 0
static_count = 0
slide_count = 0
for file in root.rglob('*.html'):
    # Standalone HTML copied from static/ owns its own shell and stylesheet.
    # Only exempt exact copies; generated/modified pages still require checks.
    static_source = static_root / file.relative_to(root)
    if static_source.is_file() and file.read_bytes() == static_source.read_bytes():
        static_count += 1
        continue
    html = file.read_text()
    # Hugo pagination redirects have no page shell.
    if 'http-equiv="refresh"' in html.lower() or "http-equiv=refresh" in html.lower():
        continue
    # Source-declared presentation pages intentionally use the native Reveal
    # shell. Validate that contract and its local dependencies instead of
    # exempting every page under /slides/ from site checks.
    if slide_source(static_root.parent, file.relative_to(root)):
        slide_count += 1
        errors.extend(f'{file.relative_to(root)}: {error}' for error in check_deck(file, root))
        continue
    page = Page()
    page.feed(html)
    count += 1
    if page.heads != 1 or page.mains != 1 or len(page.styles) != 1:
        errors.append(str(file.relative_to(root)))
if errors:
    raise SystemExit('Missing or duplicate shared shell/styles: ' + ', '.join(errors))
if not count:
    raise SystemExit('No HTML pages found')
print(f'Checked shared shell and stylesheet on {count} pages; '
      f'validated {slide_count} native slide decks; '
      f'excluded {static_count} standalone static pages.')
