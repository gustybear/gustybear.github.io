#!/usr/bin/env python3
"""Fail on plaintext contacts in public pages, feeds, or downloadable text.

Contact fragments are deliberately reversible anti-scraping measures, not a
security boundary. Do not add secrets to public content. Existing repository
history and externally hosted documents are outside this check's scope.
"""
import argparse
import base64
import html
import re
from pathlib import Path
from urllib.parse import unquote

EMAIL = re.compile(r"(?<![\w.+%-])[\w.+%-]+@[\w.-]+\.[A-Za-z]{2,}(?![\w.-])")
TOKEN = re.compile(r"#email-([A-Za-z0-9+/]+={0,2})")
TEXT_SUFFIXES = {".html", ".htm", ".xml", ".json", ".md", ".txt", ".csv", ".yaml", ".yml"}


def issues(root):
    failures = []
    count = 0
    for path in sorted(root.rglob("*")):
        if not path.is_file() or path.suffix.lower() not in TEXT_SUFFIXES:
            continue
        relative = path.relative_to(root)
        # Third-party license/author attribution must be preserved.
        if "vendor" in relative.parts:
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        decoded = unquote(html.unescape(text))
        if EMAIL.search(decoded):
            failures.append(f"{relative}: exposed email address")
        for match in TOKEN.finditer(text):
            count += 1
            try:
                destination = base64.b64decode(match[1], validate=True).decode("utf-8")
                if not re.fullmatch(r"mailto:[^<>\s?]+@[^<>\s?]+\.[^<>\s?]+(?:\?[^<>\r\n]*)?", destination):
                    raise ValueError("invalid contact")
            except (ValueError, UnicodeError):
                failures.append(f"{relative}: invalid protected contact")
        if path.suffix == ".html" and TOKEN.search(text) and "email-contact.js" not in text:
            failures.append(f"{relative}: missing email contact handler")
    return failures, count


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, nargs="?", default=Path("public"))
    args = parser.parse_args()
    if not args.directory.is_dir():
        parser.error("directory does not exist")
    failures, count = issues(args.directory)
    if failures:
        print("\n".join(failures))
        raise SystemExit(1)
    print(f"Contact privacy check passed; {count} protected links validated.")
