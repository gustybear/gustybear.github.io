"""Validate page-update timestamps and matching SEO/sitemap metadata.

Usage: python3 scripts/check_page_dates.py public

Checks generated pages as well as standalone static HTML. Redirect documents and
404 pages are excluded. Publication and event dates are deliberately not tested
against modification times: they describe different facts.
"""
from __future__ import annotations

import argparse
from datetime import datetime, timezone
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit, urlunsplit
import xml.etree.ElementTree as ET


RFC3339 = re.compile(
    r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$"
)
VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input", "link",
    "meta", "param", "source", "track", "wbr",
}


def instant(value: str) -> datetime:
    """Require a complete, timezone-aware timestamp; return the UTC instant."""
    if not isinstance(value, str) or not RFC3339.fullmatch(value.strip()):
        raise ValueError("expected an RFC3339 timestamp with an explicit timezone")
    result = datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
    if result.tzinfo is None or result.utcoffset() is None:
        raise ValueError("timestamp has no timezone")
    if result.year <= 1:
        raise ValueError("zero/unset date")
    return result.astimezone(timezone.utc)


def url_key(value: str) -> str:
    parts = urlsplit(value)
    path = unquote(parts.path or "/")
    # Hugo's canonical page URL and sitemap may differ only by a final slash.
    if path != "/":
        path = path.rstrip("/")
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), path, "", ""))


class PageDates(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.stack: list[str] = []
        self.marker_depths: list[int] = []
        self.markers = 0
        self.times: list[str | None] = []
        self.modified_meta: list[str | None] = []
        self.canonical: str | None = None
        self.og_url: str | None = None
        self.redirect = False
        self.json_blocks: list[str] = []
        self.script_parts: list[str] | None = None

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attrs = dict(attrs)
        if "page-last-updated" in (attrs.get("class") or "").split():
            self.markers += 1
            self.marker_depths.append(len(self.stack))
        if tag == "time" and self.marker_depths:
            self.times.append(attrs.get("datetime"))
        if tag == "meta":
            prop = (attrs.get("property") or "").lower()
            if prop == "article:modified_time":
                self.modified_meta.append(attrs.get("content"))
            elif prop == "og:url":
                self.og_url = attrs.get("content")
            if (attrs.get("http-equiv") or "").lower() == "refresh":
                self.redirect = True
        if tag == "link" and "canonical" in (attrs.get("rel") or "").lower().split():
            self.canonical = attrs.get("href")
        if tag == "script" and (attrs.get("type") or "").lower() == "application/ld+json":
            self.script_parts = []
        if tag not in VOID_TAGS:
            self.stack.append(tag)

    def handle_endtag(self, tag: str) -> None:
        if tag == "script" and self.script_parts is not None:
            self.json_blocks.append("".join(self.script_parts))
            self.script_parts = None
        if tag in self.stack:
            index = len(self.stack) - 1 - self.stack[::-1].index(tag)
            del self.stack[index:]
            self.marker_depths = [depth for depth in self.marker_depths if depth < index]

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self.handle_starttag(tag, attrs)
        if tag not in VOID_TAGS:
            self.handle_endtag(tag)

    def handle_data(self, data: str) -> None:
        if self.script_parts is not None:
            self.script_parts.append(data)


def json_modified_values(value, location: str = "$"):
    if isinstance(value, dict):
        for key, child in value.items():
            child_location = f"{location}.{key}"
            if key == "dateModified":
                yield child_location, child
            else:
                yield from json_modified_values(child, child_location)
    elif isinstance(value, list):
        for index, child in enumerate(value):
            yield from json_modified_values(child, f"{location}[{index}]")


def sitemap_dates(root: Path, errors: list[str]) -> dict[str, list[tuple[str, str | None]]]:
    """Read URL sets, including multilingual maps referenced by an index."""
    result: dict[str, list[tuple[str, str | None]]] = {}
    for file in sorted(root.rglob("*sitemap*.xml")):
        try:
            tree = ET.parse(file)
        except ET.ParseError as exc:
            errors.append(f"{file.relative_to(root)}: invalid sitemap XML: {exc}")
            continue
        for entry in tree.getroot():
            if entry.tag.rsplit("}", 1)[-1] != "url":
                continue
            values = {child.tag.rsplit("}", 1)[-1]: child.text for child in entry}
            if values.get("loc"):
                result.setdefault(url_key(values["loc"]), []).append(
                    (str(file.relative_to(root)), values.get("lastmod"))
                )
    return result


def check(root: Path, now: datetime | None = None) -> tuple[list[str], dict[str, int]]:
    now = now or datetime.now(timezone.utc)
    errors: list[str] = []
    maps = sitemap_dates(root, errors)
    counts = {"pages": 0, "skipped": 0, "metadata": 0, "sitemap": 0}

    def validate(label: str, raw, expected: datetime | None = None) -> datetime | None:
        try:
            parsed = instant(raw)
        except (TypeError, ValueError, OverflowError) as exc:
            errors.append(f"{label}: invalid timestamp {raw!r}: {exc}")
            return None
        if parsed > now:
            errors.append(f"{label}: future timestamp {raw!r}")
        if expected is not None and parsed != expected:
            errors.append(
                f"{label}: {raw!r} differs from displayed update "
                f"{expected.isoformat()}"
            )
        return parsed

    for file in sorted(root.rglob("*.html")):
        rel = str(file.relative_to(root))
        page = PageDates()
        page.feed(file.read_text(encoding="utf-8"))
        page.close()
        if page.redirect or file.name == "404.html" or rel in {"404/index.html"}:
            counts["skipped"] += 1
            continue
        counts["pages"] += 1
        if page.markers != 1 or len(page.times) != 1:
            errors.append(
                f"{rel}: expected one page-last-updated marker with one time; "
                f"found {page.markers} markers and {len(page.times)} times"
            )
            continue
        displayed = validate(f"{rel}: displayed update", page.times[0])
        if displayed is None:
            continue
        for value in page.modified_meta:
            validate(f"{rel}: article:modified_time", value, displayed)
            counts["metadata"] += 1
        for index, block in enumerate(page.json_blocks):
            try:
                data = json.loads(block)
            except json.JSONDecodeError as exc:
                errors.append(f"{rel}: invalid JSON-LD block {index}: {exc}")
                continue
            for location, value in json_modified_values(data):
                validate(f"{rel}: JSON-LD {location}", value, displayed)
                counts["metadata"] += 1
        # Paginated pages can intentionally share the directory's canonical URL.
        # Their metadata is checked above, but the sitemap describes page one.
        is_pagination = bool(re.search(r"(?:^|/)page/\d+/(?:index\.html)?$", rel))
        canonical = page.canonical or page.og_url
        if canonical and not is_pagination:
            for map_name, value in maps.get(url_key(canonical), []):
                validate(f"{rel}: {map_name} lastmod", value, displayed)
                counts["sitemap"] += 1
    if not counts["pages"]:
        errors.append("No HTML pages found")
    return errors, counts


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="Hugo output directory")
    args = parser.parse_args()
    if not args.directory.is_dir():
        parser.error(f"not a directory: {args.directory}")
    errors, counts = check(args.directory)
    if errors:
        print("Page timestamp validation failed:", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        print(f"{len(errors)} error(s) across {counts['pages']} pages.", file=sys.stderr)
        return 1
    print(
        f"Checked update timestamps on {counts['pages']} pages, "
        f"{counts['metadata']} metadata values, and {counts['sitemap']} sitemap entries; "
        f"excluded {counts['skipped']} redirects/404 pages."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
