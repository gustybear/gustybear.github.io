#!/usr/bin/env python3
"""Focused integration tests for Git-derived page dates; no website/network dependency."""

import os
from pathlib import Path
import re
import subprocess
import tempfile
import unittest

from prepare_page_dates import DatePreparationError, prepare


class PageDatesTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name) / "repo"
        self.root.mkdir()
        self.git("init", "-b", "main")
        self.git("config", "user.name", "Date test")
        self.git("config", "user.email", "dates@example.invalid")
        self.write("content/_index.md", "---\ntitle: Home\ndate: 2022-10-24\n---\nHome prose.\n")
        self.write("content/event/_index.md", "---\ntitle: Events\n---\nEvent directory.\n")
        self.write("content/publication/_index.md", "---\ntitle: Publications\n---\nPublication directory.\n")
        self.event = "content/event/workshop/index.md"
        self.original = "---\ntitle: Workshop\ndate: 2027-05-24\npublishDate: 2026-12-01\nlastmod: 2026-12-02\nurl: /isac2-2027/\n---\nExact **event** prose.\n"
        self.write(self.event, self.original)
        self.write("content/event/workshop/featured.png", "first image")
        self.write("content/publication/paper/index.md", "---\ntitle: Paper\ndate: 2016-06-01\n---\nPublished long ago.\n")
        self.write("content/authors/_index.md", "")
        self.toml = "+++\ntitle = 'Draft'\ndate = 2019-04-12T16:31:53-10:00\ndraft = true\n[image]\ncaption = 'Unchanged'\n+++\nDraft prose.\n"
        self.write("content/teaching/draft/index.md", self.toml)
        self.static_original = '<!doctype html>\n<html><head><title>Workshop</title></head><body><p>Workshop prose.</p><footer><a href="/">Home</a></footer></body></html>\n'
        self.write("static/isac2-2027/index.html", self.static_original)
        self.write("static/qemi-2027/index.html", self.static_original)
        self.commit("Initial content", "2026-12-01T09:00:00Z")

    def git(self, *args, **kwargs):
        result = subprocess.run(["git", "-C", str(self.root), *args], check=True,
                                stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, **kwargs)
        return result.stdout

    def write(self, name, text):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(text.encode())

    def read(self, name):
        return (self.root / name).read_bytes().decode()

    def commit(self, message, timestamp):
        self.git("add", "-A")
        env = dict(os.environ, GIT_AUTHOR_DATE=timestamp, GIT_COMMITTER_DATE=timestamp)
        self.git("commit", "-m", message, env=env)

    def reset_prepared(self):
        self.git("restore", "--", "content", "static")

    def stamp(self, name):
        return re.search(r"git_lastmod[: =]+'([^']+)'", self.read(name)).group(1)

    def test_preserves_dates_prose_toml_and_is_idempotent(self):
        first = prepare(self.root)
        self.assertEqual(first["content_pages"], 7)
        self.assertEqual(first["standalone_pages"], 2)
        expected_field = "git_lastmod: '2026-12-01T09:00:00Z'\n"
        self.assertEqual(self.read(self.event).replace(expected_field, ""), self.original)
        self.assertEqual(self.read("content/teaching/draft/index.md").replace("git_lastmod = '2026-12-01T09:00:00Z'\n", ""), self.toml)
        self.assertTrue(self.read("content/authors/_index.md").startswith("---\ngit_lastmod:"))
        snapshots = {p: p.read_bytes() for p in self.root.rglob("*") if p.is_file() and ".git" not in p.parts}
        second = prepare(self.root)
        self.assertEqual(second["changed_files"], 0)
        self.assertEqual(snapshots, {p: p.read_bytes() for p in snapshots})

    def test_unrelated_commit_does_not_change_page_dates(self):
        prepare(self.root)
        before = self.stamp(self.event)
        self.reset_prepared()
        self.write("README.md", "Unrelated repository documentation.\n")
        self.commit("Edit README", "2026-12-02T14:00:00Z")
        prepare(self.root)
        self.assertEqual(self.stamp(self.event), before)
        self.assertEqual(self.stamp("content/_index.md"), before)

    def test_bundle_asset_update_and_deletion_propagate(self):
        self.write("content/event/workshop/featured.png", "updated image")
        self.commit("Replace image", "2026-12-03T14:00:00Z")
        prepare(self.root)
        for name in [self.event, "content/event/_index.md", "content/_index.md"]:
            self.assertEqual(self.stamp(name), "2026-12-03T14:00:00Z")
        self.assertEqual(self.stamp("content/publication/paper/index.md"), "2026-12-01T09:00:00Z")
        self.assertIn('content="2026-12-03T14:00:00Z"', self.read("static/isac2-2027/index.html"))
        self.reset_prepared()
        (self.root / "content/event/workshop/featured.png").unlink()
        self.commit("Remove image", "2026-12-04T14:00:00Z")
        prepare(self.root)
        self.assertEqual(self.stamp(self.event), "2026-12-04T14:00:00Z")
        self.assertEqual(self.stamp("content/event/_index.md"), "2026-12-04T14:00:00Z")

    def test_content_deletion_updates_parent_directory(self):
        (self.root / "content/publication/paper/index.md").unlink()
        self.commit("Remove content", "2026-12-05T14:00:00Z")
        prepare(self.root)
        self.assertEqual(self.stamp("content/_index.md"), "2026-12-05T14:00:00Z")
        self.assertEqual(self.stamp("content/publication/_index.md"), "2026-12-05T14:00:00Z")
        self.assertEqual(self.stamp(self.event), "2026-12-01T09:00:00Z")

    def test_standalone_dependency_and_hst_rollover(self):
        self.write("static/isac2-2027/style.css", "body { color: navy; }\n")
        self.commit("Update workshop styling", "2026-12-20T02:15:00Z")
        prepare(self.root)
        html = self.read("static/isac2-2027/index.html")
        self.assertIn('datetime="2026-12-19T16:15:00-10:00"', html)
        self.assertIn("Last updated: <time", html)
        self.assertIn("Dec 19, 2026 at 4:15 PM HST", html)
        self.assertEqual(html.count('property="article:modified_time"'), 1)
        for name in [self.event, "content/event/_index.md", "content/_index.md"]:
            self.assertEqual(self.stamp(name), "2026-12-20T02:15:00Z")
        self.assertIn('content="2026-12-01T09:00:00Z"', self.read("static/qemi-2027/index.html"))

    def test_committer_date_not_author_date(self):
        self.write("content/event/workshop/featured.png", "later committed image")
        self.git("add", "-A")
        env = dict(os.environ, GIT_AUTHOR_DATE="2026-12-02T00:00:00Z", GIT_COMMITTER_DATE="2026-12-08T03:00:00Z")
        self.git("commit", "-m", "Apply older authored change", env=env)
        prepare(self.root)
        self.assertEqual(self.stamp(self.event), "2026-12-08T03:00:00Z")

    def test_shallow_checkout_rejected_before_writes(self):
        clone = Path(self.temp.name) / "shallow"
        subprocess.run(["git", "clone", "--depth", "1", self.root.as_uri(), str(clone)],
                       check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        before = (clone / self.event).read_bytes()
        with self.assertRaisesRegex(DatePreparationError, "Full Git history"):
            prepare(clone)
        self.assertEqual((clone / self.event).read_bytes(), before)


if __name__ == "__main__":
    unittest.main()
