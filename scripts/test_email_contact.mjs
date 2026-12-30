import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const code = readFileSync(new URL("../static/js/email-contact.js", import.meta.url), "utf8");
let handler;
const destinations = [];
vm.runInNewContext(code, {
  document: {
    addEventListener: (type, callback) => {
      assert.equal(type, "click");
      handler = callback;
    },
  },
  window: { location: { assign: (destination) => destinations.push(destination) } },
  atob,
  Uint8Array,
  TextDecoder,
});
assert.equal(destinations.length, 0, "Loading the page must not decode or open contacts");

function activate(destination, overrides = {}, prefix = "") {
  const href = prefix + "#email-" + Buffer.from(destination).toString("base64");
  const attributes = { href };
  const link = {
    getAttribute: (key) => attributes[key],
    setAttribute: (key, value) => {
      attributes[key] = value;
    },
  };
  const event = {
    target: { closest: () => link },
    button: 0,
    preventDefault() {
      this.defaultPrevented = true;
    },
    ...overrides,
  };
  handler(event);
  assert.equal(attributes.href, href, "Never place a decoded address in the DOM");
  return { event, attributes };
}

const uri = "mailto:reader@example.invalid?subject=Course%20question";
activate(uri);
assert.deepEqual(destinations, [uri], "Preserve recipient and project subject");
activate("mailto:reader@example.invalid?subject=Lab%20%E2%80%93%20question");
activate(uri, {}, "/");
assert.equal(destinations.length, 3);
for (const key of ["ctrlKey", "metaKey", "shiftKey", "altKey", "defaultPrevented"])
  activate(uri, { [key]: true });
activate(uri, { button: 1 });
assert.equal(destinations.length, 3, "Do not hijack modified or previously handled clicks");
for (const invalid of [
  "https://example.invalid/",
  "javascript:alert(1)",
  "mailto:bad\nheader@example.invalid",
  "invalid",
]) {
  assert.equal(activate(invalid).attributes.title, "Email contact unavailable");
}
assert.equal(destinations.length, 3, "Reject invalid destinations");
handler({ target: { closest: () => null } });
console.log(
  "Email contact checks passed: activation, subject, keyboard-style click, DOM privacy, and invalid destinations.",
);

// Use the prompt fallback to test the same subject builder as the native dialog.
const prefixed = "mailto:reader@example.invalid?subject=%5BX196-296%20Pico%20W%5D";
for (const answer of [null, "   ", "  Lab 2 & 3? #1  "]) {
  const context = {
    document: {
      addEventListener: (_, callback) => { handler = callback; },
      createElement: () => ({}),
    },
    window: {
      prompt: () => answer,
      location: { assign: (value) => destinations.push(value) },
    },
    atob, Uint8Array, TextDecoder,
  };
  vm.runInNewContext(code, context);
  activate(prefixed);
}
assert.deepEqual(destinations.slice(3), [prefixed + "%20Lab%202%20%26%203%3F%20%231"]);
