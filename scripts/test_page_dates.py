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
    def test_chinese_standalone_date_uses_document_language(self):
        self.write("static/swim-lab/zh/index.html", self.static_original.replace("<html>", '<html lang="zh-CN">'))
        self.commit("Chinese page", "2026-12-02T14:00:00Z")
        prepare(self.root)
        page = self.read("static/swim-lab/zh/index.html")
        self.assertIn("最后更新：", page)
        self.assertIn("2026年12月2日 04:00 HST", page)
        self.assertIn('datetime="2026-12-02T04:00:00-10:00"', page)
        self.assertIn("Last updated:", self.read("static/isac2-2027/index.html"))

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

    def test_named_static_pages_without_footer_are_independent(self):
        lab1 = "static/courses/spiderx/SpiderX_Lab_01.html"
        lab2 = "static/courses/spiderx/SpiderX_Lab_02.html"
        first_source = '<!doctype html><html><head><title>Lab 1</title></head><body><h1>Lab 1</h1><img src="photo.png?v=1"><a href="SpiderX_Lab_02.html">Next lab</a></body></html>'
        second_source = '<!doctype html><html><head><title>Lab 2</title></head><body><h1>Lab 2</h1><a href="SpiderX_Lab_01.html">Previous lab</a></body></html>'
        self.write(lab1, first_source)
        self.write(lab2, second_source)
        self.write("static/courses/spiderx/photo.png", "first photo")
        self.commit("Add lab pages", "2026-12-02T14:00:00Z")
        self.write(lab1, first_source.replace("<h1>Lab 1</h1>", "<h1>Updated lab 1</h1>"))
        self.commit("Update only lab 1", "2026-12-03T14:00:00Z")
        counts = prepare(self.root)
        self.assertEqual(counts["standalone_pages"], 4)
        self.assertIn('content="2026-12-03T14:00:00Z"', self.read(lab1))
        self.assertIn('content="2026-12-02T14:00:00Z"', self.read(lab2))
        self.assertIn('<footer class="page-dates-footer">', self.read(lab1))
        self.assertLess(self.read(lab1).index("</footer>"), self.read(lab1).index("</body>"))
        self.assertEqual(self.read(lab1).count('class="page-last-updated frame"'), 1)
        self.assertEqual(prepare(self.root)["changed_files"], 0)
        self.reset_prepared()
        self.write("static/courses/spiderx/photo.png", "updated photo")
        self.commit("Update embedded photo", "2026-12-04T14:00:00Z")
        prepare(self.root)
        self.assertIn('content="2026-12-04T14:00:00Z"', self.read(lab1))
        self.assertIn('content="2026-12-02T14:00:00Z"', self.read(lab2))
        self.reset_prepared()
        (self.root / "static/courses/spiderx/photo.png").unlink()
        self.commit("Remove embedded photo", "2026-12-05T14:00:00Z")
        prepare(self.root)
        self.assertIn('content="2026-12-05T14:00:00Z"', self.read(lab1))
        self.assertIn('content="2026-12-02T14:00:00Z"', self.read(lab2))

    def test_static_redirects_and_404_are_not_stamped(self):
        redirect = '<html><head><meta http-equiv="refresh" content="0;url=/event/"></head></html>'
        missing = '<html><head><title>Not found</title></head><body>Not found</body></html>'
        self.write("static/old/index.html", redirect)
        self.write("static/404.html", missing)
        self.commit("Add redirects and error page", "2026-12-02T14:00:00Z")
        self.assertEqual(prepare(self.root)["standalone_pages"], 2)
        self.assertEqual(self.read("static/old/index.html"), redirect)
        self.assertEqual(self.read("static/404.html"), missing)

    def test_invalid_static_document_fails_before_any_write(self):
        self.write("static/broken.html", "<html><body>Incomplete source</body></html>")
        self.commit("Add broken page fixture", "2026-12-02T14:00:00Z")
        before = self.read(self.event)
        with self.assertRaisesRegex(DatePreparationError, "static/broken.html: Standalone page has no closing head"):
            prepare(self.root)
        self.assertEqual(self.read(self.event), before)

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
