#!/usr/bin/env python3
"""Regression checks for raw, encoded, and protected contacts."""
import base64
import tempfile
import unittest
from pathlib import Path

from check_contact_privacy import issues


class ContactPrivacyTests(unittest.TestCase):
    def check_text(self, text):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "index.html").write_text(text)
            return issues(root)

    def test_raw_and_entity_encoded_contacts_are_rejected(self):
        for contact in ["reader@example.invalid", "reader&#64;example.invalid", "reader%40example.invalid"]:
            self.assertTrue(self.check_text(contact)[0])

    def test_protected_link_requires_handler(self):
        token = base64.b64encode(b"mailto:reader@example.invalid?subject=Question").decode()
        link = f'<a href="#email-{token}">Email</a>'
        self.assertTrue(self.check_text(link)[0])
        self.assertEqual(self.check_text(link + '<script src="/js/email-contact.js"></script>'), ([], 1))

    def test_invalid_destination_is_rejected(self):
        token = base64.b64encode(b"javascript:alert(1)").decode()
        self.assertTrue(self.check_text(f'<a href="#email-{token}">Email</a><script src="email-contact.js"></script>')[0])


if __name__ == "__main__":
    unittest.main()
