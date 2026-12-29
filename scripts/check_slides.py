"""Check source-declared Hugo Blox slide decks and their self-hosted assets."""
from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urljoin, urlsplit


def slide_source(repository: Path, relative: Path) -> Path | None:
    """Only a real Markdown page with type: slides receives the slide shell."""
    source = repository / "content" / relative.with_suffix(".md")
    if not source.is_file():
        return None
    parts = source.read_text().split("---", 2)
    if len(parts) == 3 and re.search(r"(?m)^type:\s*['\"]?slides['\"]?\s*$", parts[1]):
        return source
    return None


class Slides(HTMLParser):
    def __init__(self):
        super().__init__()
        self.heads = 0
        self.bodies = 0
        self.reveals = 0
        self.containers = 0
        self.sections = 0
        self.scripts = []
        self.styles = []
        self.links = []
        self.canonical = ""

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = (attrs.get("class") or "").split()
        if tag == "head":
            self.heads += 1
        if tag == "body" and attrs.get("data-page-kind") == "slides":
            self.bodies += 1
        if tag == "div" and "reveal" in classes:
            self.reveals += 1
        if tag == "div" and "slides" in classes:
            self.containers += 1
        if tag == "section":
            self.sections += 1
        if tag == "script" and attrs.get("src"):
            self.scripts.append(attrs["src"])
        if tag == "link" and attrs.get("rel") == "stylesheet":
            self.styles.append(attrs.get("href", ""))
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs.get("href", "")
        for attr in ("href", "src"):
            if attrs.get(attr):
                asset = attr == "src" or tag == "link" and attrs.get("rel") in {"stylesheet", "icon"}
                self.links.append((attrs[attr], asset))
        for candidate in (attrs.get("srcset") or "").split(","):
            if candidate.strip():
                self.links.append((candidate.strip().split()[0], True))


def check_deck(file: Path, root: Path) -> list[str]:
    page = Slides()
    page.feed(file.read_text())
    errors = []
    if (page.heads, page.bodies, page.reveals, page.containers) != (1, 1, 1, 1):
        errors.append("expected one native Reveal document, body, and slide container")
    if page.sections < 2:
        errors.append("expected at least two rendered slides")
    for path in ("dist/reveal.js", "plugin/notes/notes.js", "plugin/math/math.js", "classroom-slides"):
        if not any(path in script for script in page.scripts):
            errors.append(f"missing presentation script: {path}")
    for path in ("dist/reveal.css", "dist/theme/white.css", "reveal_custom"):
        if not any(path in style for style in page.styles):
            errors.append(f"missing presentation stylesheet: {path}")
    canonical = urlsplit(page.canonical)
    route = file.parent.relative_to(root).as_posix() + "/"
    if not page.canonical or not canonical.path.endswith(route):
        errors.append("missing canonical URL matching slide route")
        return errors
    prefix = canonical.path[:-len(route)]

    def local_path(raw: str, base: str, asset: bool) -> Path | None:
        if raw.startswith(("#", "data:", "mailto:", "tel:")):
            return None
        url = urlsplit(urljoin(base, raw))
        if url.netloc != canonical.netloc or url.scheme not in {"http", "https"}:
            if asset:
                errors.append(f"presentation asset requires external network: {raw}")
            return None
        path = unquote(url.path)
        if not path.startswith(prefix):
            errors.append(f"local URL escapes deployment subpath: {raw}")
            return None
        target = root / path[len(prefix):]
        if target.is_dir():
            target /= "index.html"
        if not target.is_file():
            errors.append(f"missing local asset/link: {raw}")
            return None
        return target

    for raw, asset in page.links:
        local_path(raw, page.canonical, asset)
    pending = [(raw, page.canonical) for raw in page.styles]
    # KaTeX is loaded by the native math plugin after Reveal initializes.
    katex = prefix + "vendor/katex/0.16.11/"
    pending.append((katex + "dist/katex.min.css", page.canonical))
    for raw in (katex + "dist/katex.min.js", katex + "dist/contrib/auto-render.min.js"):
        local_path(raw, page.canonical, True)
    visited = set()
    while pending:
        raw, base = pending.pop()
        path = local_path(raw, base, True)
        if path is None or path in visited:
            continue
        visited.add(path)
        css = re.sub(r"/\*.*?\*/", "", path.read_text(), flags=re.S)
        css_url = urljoin(base, raw)
        for linked in re.findall(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", css):
            linked_path = local_path(linked, css_url, True)
            if linked_path and linked_path.suffix == ".css":
                pending.append((linked, css_url))
    return errors


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "public").resolve()
    repository = Path(__file__).resolve().parents[1]
    errors = []
    checked = []
    for file in root.rglob("*.html"):
        relative = file.relative_to(root)
        if slide_source(repository, relative):
            checked.append(relative.as_posix())
            errors.extend(f"{relative}: {error}" for error in check_deck(file, root))
    for number in range(1, 10):
        expected = f"slides/picow-lab-{number:02}/index.html"
        if expected not in checked:
            errors.append(f"missing Pico W classroom deck: {expected}")
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    print(f"Checked {len(checked)} native slide decks, navigation scripts, local links, styles, math assets, and fonts.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
