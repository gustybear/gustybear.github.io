#!/usr/bin/env python3
"""Prepare truthful page-update dates in a disposable build checkout.

Dates come only from Git committer timestamps. A page bundle includes its assets;
a branch bundle includes its descendants. No filesystem or build timestamps are
used. This script adds transient git_lastmod fields and standalone-page markers.
Run before Hugo, and never commit the prepared content/static source files.
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import unquote, urlsplit
from zoneinfo import ZoneInfo


STATIC_WORKSHOPS = ("isac2-2027", "qemi-2027")
META_START = "<!-- page-dates:meta:start -->"
META_END = "<!-- page-dates:meta:end -->"
FOOTER_START = "<!-- page-dates:footer:start -->"
FOOTER_END = "<!-- page-dates:footer:end -->"
HST = ZoneInfo("Pacific/Honolulu")
MONTHS = ("", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")


class DatePreparationError(RuntimeError):
    """The checkout cannot supply a reliable page timestamp."""


def git(root: Path, *args: str) -> str:
    result = subprocess.run(
        ["git", "--literal-pathspecs", "-C", str(root), *args],
        check=False, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
        encoding="utf-8",
    )
    if result.returncode:
        raise DatePreparationError(result.stderr.strip() or "Git command failed")
    return result.stdout


def check_history(root: Path) -> None:
    if Path(git(root, "rev-parse", "--show-toplevel").strip()).resolve() != root:
        raise DatePreparationError("--root must be the Git repository root")
    if git(root, "rev-parse", "--is-shallow-repository").strip() == "true":
        raise DatePreparationError("Full Git history is required; use checkout fetch-depth: 0")
    git(root, "rev-parse", "--verify", "HEAD")


def utc_iso(value: datetime) -> str:
    return value.astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def front_matter(source: str) -> tuple[str, int, int, str]:
    """Return delimiter, body bounds and newline without normalizing source bytes."""
    offset = 1 if source.startswith("\ufeff") else 0
    opening = re.match(r"(---|\+\+\+)[ \t]*(\r?\n)", source[offset:])
    newline = "\r\n" if "\r\n" in source else "\n"
    if not opening:
        return "", offset, offset, newline
    delimiter, newline = opening.groups()
    start = offset + opening.end()
    closing = re.search(r"(?m)^" + re.escape(delimiter) + r"[ \t]*(?:\r?\n|$)", source[start:])
    if not closing:
        raise DatePreparationError("Unterminated front matter")
    return delimiter, start, start + closing.start(), newline


def inject_git_lastmod(source: str, stamp: str) -> str:
    delimiter, start, end, newline = front_matter(source)
    if not delimiter:
        # Empty/plain Markdown gains metadata; its original body stays byte-exact.
        prefix, body = source[:start], source[start:]
        return prefix + f"---{newline}git_lastmod: '{stamp}'{newline}---{newline}" + body
    body = source[start:end]
    separator = "=" if delimiter == "+++" else ":"
    assignment = f"git_lastmod {separator} '{stamp}'" if delimiter == "+++" else f"git_lastmod: '{stamp}'"
    field = re.compile(r"(?m)^(?:git_lastmod|'git_lastmod'|\"git_lastmod\")[ \t]*" + re.escape(separator) + r"[^\r\n]*(?:\r?\n|$)")
    # A TOML field must precede table headers so it remains a top-level parameter.
    search_body = re.split(r"(?m)^[ \t]*\[", body, maxsplit=1)[0] if delimiter == "+++" else body
    matches = list(field.finditer(search_body))
    if len(matches) > 1:
        raise DatePreparationError("Duplicate top-level git_lastmod fields")
    if matches:
        match = matches[0]
        body = body[:match.start()] + assignment + newline + body[match.end():]
    else:
        body = assignment + newline + body
    return source[:start] + body + source[end:]


def page_url(source: str) -> str:
    delimiter, start, end, _ = front_matter(source)
    if not delimiter:
        return ""
    body = source[start:end]
    if delimiter == "+++":
        body = re.split(r"(?m)^[ \t]*\[", body, maxsplit=1)[0]
    match = re.search(r"(?m)^url[ \t]*[:=][ \t]*['\"]?([^'\"\s#]+)", body)
    return match.group(1).strip("/") if match else ""


class StaticPage(HTMLParser):
    """Read only embedded local assets; navigation links are not dependencies."""

    def __init__(self, source: str):
        super().__init__()
        self.redirect = False
        self.assets: set[str] = set()
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "meta" and (attrs.get("http-equiv") or "").lower() == "refresh":
            self.redirect = True
        if tag == "link" and set((attrs.get("rel") or "").lower().split()) & {"stylesheet", "icon", "preload", "modulepreload"}:
            if attrs.get("href"):
                self.assets.add(attrs["href"])
        if tag in {"img", "script", "source", "video", "audio", "iframe"}:
            if attrs.get("src"):
                self.assets.add(attrs["src"])
            if tag == "video" and attrs.get("poster"):
                self.assets.add(attrs["poster"])
        if tag == "object" and attrs.get("data"):
            self.assets.add(attrs["data"])


def static_dependencies(root: Path, page: Path, parsed: StaticPage) -> set[Path]:
    paths = {page}
    static_root = (root / "static").resolve()
    for asset in parsed.assets:
        url = urlsplit(asset)
        if url.scheme or url.netloc or not url.path:
            continue
        filename = unquote(url.path)
        candidate = (static_root / filename.lstrip("/")) if filename.startswith("/") else (root / page.parent / filename)
        try:
            relative = candidate.resolve().relative_to(static_root)
        except ValueError:
            continue
        # A referenced file may have been deleted: retain its literal Git path so
        # the deletion still advances the containing page's modification date.
        paths.add(Path("static") / relative)
    return paths


def replace_marker(source: str, start: str, end: str, contents: str, closing_tag: str) -> str:
    block = start + "\n" + contents + "\n" + end
    if (source.count(start) != source.count(end) or source.count(start) > 1
            or (start in source and source.index(start) > source.index(end))):
        raise DatePreparationError(f"Malformed timestamp markers: {start}")
    if start in source:
        return re.sub(re.escape(start) + r".*?" + re.escape(end), lambda _: block, source, count=1, flags=re.S)
    matches = list(re.finditer(r"</" + closing_tag + r"\s*>", source, flags=re.I))
    if not matches:
        raise DatePreparationError(f"Standalone page has no closing {closing_tag} tag")
    position = matches[-1].start()
    return source[:position] + block + "\n" + source[position:]


def standalone_html(source: str, updated: datetime) -> str:
    for tag in ("head", "body"):
        if not re.search(r"</" + tag + r"\s*>", source, flags=re.I):
            raise DatePreparationError(f"Standalone page has no closing {tag} tag")
    # Remove any pre-existing modified-time tags before installing one canonical tag.
    meta_tag = re.compile(r"<meta\b[^>]*>", re.I)
    modified_property = re.compile(r"\bproperty\s*=\s*(?:\"article:modified_time\"|'article:modified_time'|article:modified_time(?=\s|/?>))", re.I)
    source = meta_tag.sub(lambda match: "" if modified_property.search(match.group()) else match.group(), source)
    stamp = utc_iso(updated)
    source = replace_marker(source, META_START, META_END,
                            f'<meta property="article:modified_time" content="{stamp}">', "head")
    local = updated.astimezone(HST)
    hour = local.hour % 12 or 12
    period = "AM" if local.hour < 12 else "PM"
    label = f"{MONTHS[local.month]} {local.day}, {local.year} at {hour}:{local.minute:02d} {period} HST"
    prefix = "Last updated: "
    if re.search(r'<html\b[^>]*\blang\s*=\s*[\"\x27]zh(?:-[a-z0-9]+)*[\"\x27]', source, flags=re.I):
        prefix = "最后更新："
        label = f"{local.year}年{local.month}月{local.day}日 {local.hour:02d}:{local.minute:02d} HST"
    footer = (f'<p class="page-last-updated frame">{prefix}'
              f'<time datetime="{local.isoformat(timespec="seconds")}">{label}</time></p>')
    if not re.search(r"</footer\s*>", source, flags=re.I):
        source = re.sub(r"</body\s*>",
                        lambda match: '<footer class="page-dates-footer">\n</footer>\n' + match.group(),
                        source, count=1, flags=re.I)
    return replace_marker(source, FOOTER_START, FOOTER_END, footer, "footer")


def prepare(root: Path) -> dict[str, int]:
    root = root.resolve()
    check_history(root)
    tracked = [Path(name) for name in git(root, "ls-files", "-z", "--", "content", "static").split("\0") if name]
    pages = sorted(path for path in tracked if path.parts[0] == "content" and path.suffix.lower() in (".md", ".markdown") and (root / path).is_file())
    sources = {path: (root / path).read_bytes().decode("utf-8") for path in pages}
    static_sources: dict[Path, tuple[str, StaticPage]] = {}
    for path in tracked:
        if path.parts[0] != "static" or path.suffix.lower() != ".html" or path.name.lower() == "404.html" or not (root / path).is_file():
            continue
        source = (root / path).read_bytes().decode("utf-8")
        parsed = StaticPage(source)
        if not parsed.redirect:
            static_sources[path] = (source, parsed)
    workshops = {slug: Path("static") / slug for slug in STATIC_WORKSHOPS
                 if Path("static") / slug / "index.html" in static_sources}
    mapped_pages = {page: page_url(source) for page, source in sources.items()
                    if page_url(source) in workshops}
    cache: dict[tuple[str, ...], datetime] = {}

    def latest(paths: set[Path]) -> datetime:
        key = tuple(sorted(path.as_posix() for path in paths))
        if key not in cache:
            value = git(root, "log", "-1", "--format=%cI", "--", *key).strip()
            if not value:
                raise DatePreparationError("No committed history for " + ", ".join(key))
            parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
            if parsed.tzinfo is None:
                raise DatePreparationError("Git timestamp has no timezone")
            cache[key] = parsed.astimezone(timezone.utc)
        return cache[key]

    writes: dict[Path, str] = {}
    for page, source in sources.items():
        bundled = page.stem.lower() in ("index", "_index")
        dependency = page.parent if bundled else page
        paths = {dependency}
        if page.parent == Path("content") and page.stem.lower() == "_index":
            paths.update(workshops.values())
        else:
            for mapped_page, slug in mapped_pages.items():
                if mapped_page == page or (page.stem.lower() == "_index" and dependency in mapped_page.parents):
                    paths.add(workshops[slug])
        writes[page] = inject_git_lastmod(source, utc_iso(latest(paths)))

    for static_page, (source, parsed) in static_sources.items():
        paths = static_dependencies(root, static_page, parsed)
        for slug, directory in workshops.items():
            if static_page == directory / "index.html":
                paths.add(directory)
                paths.update(page.parent if page.stem.lower() in ("index", "_index") else page
                             for page, mapped_slug in mapped_pages.items() if mapped_slug == slug)
        try:
            writes[static_page] = standalone_html(source, latest(paths))
        except DatePreparationError as error:
            raise DatePreparationError(f"{static_page}: {error}") from error

    # All validation happens before writes, so invalid/shallow history cannot partly stamp a site.
    changed = 0
    for relative, source in writes.items():
        target = root / relative
        output = source.encode("utf-8")
        if output != target.read_bytes():
            target.write_bytes(output)
            changed += 1
    return {"content_pages": len(pages), "standalone_pages": len(static_sources), "changed_files": changed}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    args = parser.parse_args()
    try:
        result = prepare(args.root)
    except (DatePreparationError, ValueError, OSError) as error:
        print(f"Page dates: {error}", file=sys.stderr)
        return 1
    print(f"Prepared Git update dates for {result['content_pages']} content pages and "
          f"{result['standalone_pages']} standalone pages ({result['changed_files']} files changed).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

