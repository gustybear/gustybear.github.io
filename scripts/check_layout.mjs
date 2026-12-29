// Exercise the production HTML at its deployment subpath, with real theme CSS.
import { createServer } from "node:http";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile, readdir, mkdir, stat, mkdtemp, writeFile, copyFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join, extname, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const root = resolve(process.argv[2] || "public");
const prefix = "/~yaozheng/";
const repositoryRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const fixtureRoute = "__crn_fixture__/";
const fixtureRoot = await mkdtemp(join(tmpdir(), "site-crn-check-"));
const fixturePublic = join(fixtureRoot, "public");
// Exercise future semester configuration with the real shortcode in an isolated
// Hugo site. Fixture credentials and CRNs never enter the published public/ tree.
for (const path of [
  "layouts/shortcodes/crn-access.html",
  "assets/css/crn-access.css",
  "assets/js/crn-access.js",
]) {
  const target = join(fixtureRoot, path);
  await mkdir(resolve(target, ".."), { recursive: true });
  await copyFile(join(repositoryRoot, path), target);
}
await mkdir(join(fixtureRoot, "content"), { recursive: true });
await writeFile(
  join(fixtureRoot, "hugo.yaml"),
  `baseURL: https://example.org${prefix}${fixtureRoute}\n`,
);
await writeFile(
  join(fixtureRoot, "layouts/index.html"),
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><main class="article-content">{{ .Content }}</main></body></html>',
);
await writeFile(
  join(fixtureRoot, "content/_index.md"),
  `---
title: Semester access regression fixture
crn_semesters:
  - semester: "Fixture Spring"
    passcode: "FixtureSpringA"
    courses:
      - course: "TEST 101"
        crn: "11111"
  - semester: "Fixture Fall"
    passcode: "FixtureFallB"
    courses:
      - course: "TEST 202"
        crn: "22222"
---
{{< crn-access >}}
`,
);
try {
  execFileSync("hugo", ["--source", fixtureRoot, "--destination", fixturePublic, "--minify"], {
    cwd: fixtureRoot,
    stdio: "pipe",
  });
} catch (error) {
  await rm(fixtureRoot, { recursive: true, force: true });
  throw new Error(`CRN fixture build failed: ${error.stderr?.toString() || error.message}`);
}
const mime = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (!url.pathname.startsWith(prefix)) {
      res.writeHead(404).end();
      return;
    }
    const fixture = url.pathname.startsWith(prefix + fixtureRoute);
    const fileRoot = fixture ? fixturePublic : root;
    const routePrefix = fixture ? prefix + fixtureRoute : prefix;
    let file = resolve(
      fileRoot,
      "." + decodeURIComponent(url.pathname.slice(routePrefix.length - 1)),
    );
    if (file !== fileRoot && !file.startsWith(fileRoot + sep)) {
      res.writeHead(403).end();
      return;
    }
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    res.writeHead(200, {
      "Content-Type": mime[extname(file)] || "application/octet-stream",
    });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true });
const routes = new Set(["", "projects/x96_robotics_spiderx/"]);
// Include each main section and a representative detail page.
for (const section of [
  "grant",
  "publication",
  "projects",
  "teaching",
  "event",
  "team",
  "facility",
]) {
  routes.add(section + "/");
  for (const entry of await readdir(join(root, section), {
    withFileTypes: true,
  })) {
    if (!entry.isDirectory() || entry.name === "page") continue;
    try {
      await stat(join(root, section, entry.name, "index.html"));
      routes.add(`${section}/${entry.name}/`);
      break;
    } catch {
      /* Skip asset directories. */
    }
  }
}
const representativeRoutes = new Set(routes);
const tableRoutes = new Set();
const slideRoutes = new Set();
// Discover tables in every generated page, including standalone HTML workbooks.
// Strip scripts/comments first so examples of HTML do not become phantom pages.
async function findTablePages(directory, relative = "") {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    const route = relative + entry.name;
    if (entry.isDirectory()) {
      await findTablePages(path, route + "/");
    } else if (/\.html$/i.test(entry.name) && entry.name !== "404.html") {
      const html = (await readFile(path, "utf8"))
        .replace(/<!--[^]*?-->/g, "")
        .replace(/<(script|style)\b[^>]*>[^]*?<\/\1>/gi, "");
      const pageRoute = route.replace(/(?:^|\/)index\.html$/i, (match) =>
        match.startsWith("/") ? "/" : "",
      );
      if (/\bdata-page-kind=["']?slides["']?(?:\s|>)/i.test(html)) {
        // Reveal scales a presentation canvas rather than using the normal
        // document/table layout. Exercise every deck separately below.
        slideRoutes.add(pageRoute);
        continue;
      }
      if (/<table\b/i.test(html) && !/<meta\b[^>]*http-equiv\s*=\s*["']?refresh\b/i.test(html)) {
        routes.add(pageRoute);
        tableRoutes.add(pageRoute);
      }
    }
  }
}
await findTablePages(root);
const vipCrns = { "ENGR 296": "55755", "ENGR 396": "55756", "ECE 496": "56561" };
const x96Crns = {
  "ECE 196": "56466",
  "ECE 296": "56494",
  "ECE 396": "56530",
  "ECE 496": "56561",
};
const crnPages = new Map([
  ["projects/vip_mmwave_comm_and_sensg_integtn/", vipCrns],
  ["projects/vip_reflectarray_and_applications/", vipCrns],
  ["projects/x96_intro_ceng_pico/", x96Crns],
  ["projects/x96_robotics_spiderx/", x96Crns],
]);
for (const route of crnPages.keys()) routes.add(route);

async function waitForCrnReady(page) {
  await page.waitForFunction(() => {
    const gates = [...document.querySelectorAll(".crn-access")];
    return gates.length > 0 && gates.every((gate) => gate.dataset.crnReady === "true");
  });
}

async function assertLocked(gate, semester, blankInput = false) {
  assert.equal(
    await gate.locator("[data-crn-results]").isVisible(),
    false,
    `${semester}: CRNs must be hidden`,
  );
  assert.equal(
    await gate.locator("[data-crn-form]").isVisible(),
    true,
    `${semester}: prompt must be visible`,
  );
  if (blankInput) {
    assert.equal(
      await gate.locator('input[type="password"]').inputValue(),
      "",
      `${semester}: clear the passcode`,
    );
  }
}

async function rejectPasscode(gate, passcode, semester) {
  await gate.locator('input[type="password"]').fill(passcode);
  await gate.locator('button[type="submit"]').click();
  await gate
    .locator("[data-crn-status]")
    .filter({ hasText: "Incorrect passcode" })
    .waitFor({ state: "visible" });
  await assertLocked(gate, semester);
  assert.equal(await gate.locator('input[type="password"]').getAttribute("aria-invalid"), "true");
}

async function revealCrns(gate, passcode, semester, expected) {
  const input = gate.locator('input[type="password"]');
  await input.fill(passcode);
  // Enter must submit without requiring a pointer or touch interaction.
  await input.press("Enter");
  await gate.locator("[data-crn-results]").waitFor({ state: "visible" });
  assert.equal(await gate.locator("[data-crn-form]").isVisible(), false);
  assert.equal(await input.inputValue(), "");
  const headers = await gate.locator("thead th").allTextContents();
  const values = await gate.locator("tbody tr").locator("th, td").allTextContents();
  assert.deepEqual(
    headers.map((text) => text.trim()),
    ["Semester", ...Object.keys(expected)],
  );
  assert.deepEqual(
    values.map((text) => text.trim()),
    [semester, ...Object.values(expected)],
  );
}

async function checkProjectCrns(page, route, response) {
  assert.ok(
    !(await response.text()).includes("Invent27"),
    `${route}: passcode must not be emitted in HTML`,
  );
  await waitForCrnReady(page);
  const gate = page.locator('.crn-access[data-semester="Spring 2027"]');
  assert.equal(await gate.count(), 1, `${route}: one Spring 2027 registration gate`);
  await assertLocked(gate, route, true);
  await rejectPasscode(gate, "invent27", route);
  await revealCrns(gate, "Invent27", "Spring 2027", crnPages.get(route));
  await gate.locator("[data-crn-hide]").click();
  await assertLocked(gate, route, true);
  // Leave the table revealed so the existing mobile/table geometry checks see it.
  await revealCrns(gate, "Invent27", "Spring 2027", crnPages.get(route));
}

async function checkIndependentSemesters() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  try {
    const response = await page.goto(origin + prefix + fixtureRoute, { waitUntil: "networkidle" });
    assert.ok(response?.ok(), "Two-semester fixture must load");
    const html = await response.text();
    assert.ok(
      !html.includes("FixtureSpringA") && !html.includes("FixtureFallB"),
      "Fixture passcodes must not be emitted in HTML",
    );
    await waitForCrnReady(page);
    const spring = page.locator('.crn-access[data-semester="Fixture Spring"]');
    const fall = page.locator('.crn-access[data-semester="Fixture Fall"]');
    assert.equal(await page.locator(".crn-access").count(), 2);
    await assertLocked(spring, "Fixture Spring", true);
    await assertLocked(fall, "Fixture Fall", true);
    await rejectPasscode(fall, "FixtureSpringA", "Fixture Fall");
    await revealCrns(spring, "FixtureSpringA", "Fixture Spring", { "TEST 101": "11111" });
    await assertLocked(fall, "Fixture Fall");
    await revealCrns(fall, "FixtureFallB", "Fixture Fall", { "TEST 202": "22222" });
    await spring.locator("[data-crn-hide]").click();
    await assertLocked(spring, "Fixture Spring", true);
    assert.equal(
      await fall.locator("[data-crn-results]").isVisible(),
      true,
      "Relocking one semester must not affect another",
    );
    await rejectPasscode(spring, "FixtureFallB", "Fixture Spring");
    await revealCrns(spring, "FixtureSpringA", "Fixture Spring", { "TEST 101": "11111" });
    await page.reload({ waitUntil: "networkidle" });
    await waitForCrnReady(page);
    await assertLocked(spring, "Fixture Spring", true);
    await assertLocked(fall, "Fixture Fall", true);
  } finally {
    await context.close();
  }
}

const errors = [];
await mkdir("layout-screenshots", { recursive: true });
let checked = 0;
let tablesChecked = 0;
let crnChecks = 0;
let slideChecks = 0;

async function checkClassroomSlides() {
  for (let number = 1; number <= 9; number++) {
    assert(slideRoutes.has(`slides/picow-lab-${String(number).padStart(2, "0")}/`));
  }
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
    await context.route("**/*", (route) =>
      route.request().url().startsWith(origin) || route.request().url().startsWith("data:")
        ? route.continue()
        : route.abort(),
    );
    try {
      for (const route of slideRoutes) {
        const page = await context.newPage();
        const runtimeErrors = [];
        page.on("pageerror", (error) => runtimeErrors.push(error.message));
        page.on("requestfailed", (request) =>
          runtimeErrors.push(`Request failed: ${request.url()}`),
        );
        page.on("response", (response) => {
          if (response.status() >= 400)
            runtimeErrors.push(`${response.status()}: ${response.url()}`);
        });
        const response = await page.goto(origin + prefix + route, { waitUntil: "networkidle" });
        assert(response?.ok(), `Slide deck failed: ${route}`);
        await page.waitForFunction(() => window.Reveal?.isReady() && window.katex);
        await page.evaluate(() => document.fonts.ready);
        const plugins = await page.evaluate(() => Object.keys(Reveal.getPlugins()));
        for (const plugin of ["notes", "search", "katex", "zoom"]) {
          assert(plugins.includes(plugin), `${route}: missing ${plugin} plugin`);
        }
        await page.keyboard.press("ArrowRight");
        await page.waitForFunction(() => Reveal.getIndices().h === 1);
        assert(new URL(page.url()).hash, `${route}: slide position missing from URL`);
        await page.keyboard.press("ArrowLeft");
        await page.waitForFunction(() => Reveal.getIndices().h === 0);
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => Reveal.isOverview());
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => !Reveal.isOverview());
        const count = await page.evaluate(() => Reveal.getTotalSlides());
        for (let index = 0; index < count; index++) {
          await page.evaluate((index) => Reveal.slide(index), index);
          await page.evaluate(() => new Promise(requestAnimationFrame));
          await page.waitForFunction(
            () =>
              [...Reveal.getCurrentSlide().querySelectorAll("img")].every(
                (image) => image.complete,
              ),
            null,
            { timeout: 15000 },
          );
          const result = await page.evaluate(() => {
            const slide = Reveal.getCurrentSlide();
            const height = Reveal.getConfig().height;
            const codeOverflow = [...slide.querySelectorAll("pre")].some(
              (code) =>
                code.scrollHeight > code.clientHeight + 2 ||
                code.scrollWidth > code.clientWidth + 2,
            );
            return {
              slideHeight: slide.scrollHeight,
              height,
              codeOverflow,
              pageOverflow:
                document.documentElement.scrollWidth - document.documentElement.clientWidth,
              brokenImages: [...slide.querySelectorAll("img")].filter(
                (image) => !image.complete || image.naturalWidth === 0,
              ).length,
            };
          });
          if (
            result.slideHeight > result.height ||
            result.codeOverflow ||
            result.pageOverflow > 1 ||
            result.brokenImages
          ) {
            errors.push({ route, viewport, slide: index + 1, ...result });
            await page.screenshot({
              path: `layout-screenshots/slides-${viewport.width}-${route.replaceAll("/", "-")}-${index + 1}.png`,
            });
          }
          slideChecks++;
        }
        await page.evaluate(() => Reveal.slide(1));
        await page.reload({ waitUntil: "networkidle" });
        await page.waitForFunction(() => window.Reveal?.isReady() && Reveal.getIndices().h === 1);
        await page.screenshot({
          path: `layout-screenshots/slides-${viewport.width}-${route.replaceAll("/", "-")}.png`,
        });
        assert.deepEqual(
          runtimeErrors,
          [],
          `${route}: runtime must work with external requests blocked`,
        );
        await page.close();
      }
    } finally {
      await context.close();
    }
  }
}

try {
  await checkClassroomSlides();
  await checkIndependentSemesters();
  for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 320, height: 740 },
  ]) {
    for (const theme of ["light", "dark"]) {
      const context = await browser.newContext({
        viewport,
        colorScheme: theme,
        reducedMotion: "reduce",
      });
      // Disable external embeds and analytics to keep checks deterministic.
      await context.route("**/*", (route) =>
        route.request().url().startsWith(origin) || route.request().url().startsWith("data:")
          ? route.continue()
          : route.abort(),
      );
      const page = await context.newPage();
      for (const route of routes) {
        const response = await page.goto(origin + prefix + route, {
          waitUntil: "networkidle",
        });
        if (!response?.ok()) throw new Error(`Page failed: ${route}`);
        await page.evaluate((theme) => {
          document.documentElement.classList.toggle("dark", theme === "dark");
        }, theme);
        await page.evaluate(() => document.fonts.ready);
        if (crnPages.has(route)) {
          await checkProjectCrns(page, route, response);
          crnChecks++;
        }
        const result = await page.evaluate(() => {
          const width = document.documentElement.clientWidth;
          const overflow = document.documentElement.scrollWidth - width;
          const offenders =
            overflow > 1
              ? [...document.querySelectorAll("main *, body > section *, body > article *")]
                  .filter((el) => {
                    const box = el.getBoundingClientRect();
                    return box.width && (box.right > width + 1 || box.left < -1);
                  })
                  .slice(0, 8)
                  .map((el) => `${el.tagName}.${el.className}`)
              : [];
          const tableErrors = [];
          const tables = [...document.querySelectorAll("table")].filter(
            (table) => table.getBoundingClientRect().width > 0,
          );
          tables.forEach((table, tableIndex) => {
            const cells = [...table.querySelectorAll("th, td")];
            const boxes = cells.map((cell) => cell.getBoundingClientRect());
            const left = Math.min(...boxes.map((box) => box.left));
            const right = Math.max(...boxes.map((box) => box.right));
            if (left < -1 || right > width + 1) {
              let scroller = table;
              while (scroller) {
                const style = getComputedStyle(scroller);
                const box = scroller.getBoundingClientRect();
                if (
                  /^(auto|scroll)$/.test(style.overflowX) &&
                  scroller.scrollWidth > scroller.clientWidth + 1 &&
                  box.left >= -1 &&
                  box.right <= width + 1
                )
                  break;
                scroller = scroller.parentElement;
              }
              if (!scroller)
                tableErrors.push({
                  tableIndex,
                  problem: "Table content has no contained horizontal scroller",
                });
            }
            cells.forEach((cell, cellIndex) => {
              // Measure rendered glyph positions: no-width-overflow alone can
              // pass when anywhere wrapping squeezes a whole word vertically.
              const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
              let node;
              while ((node = walker.nextNode())) {
                const parent = node.parentElement;
                if (
                  !parent ||
                  parent.closest("script, style, svg") ||
                  !parent.getClientRects().length
                )
                  continue;
                for (const match of node.textContent.matchAll(/[A-Za-z]{4,}/g)) {
                  const lines = [];
                  for (let character = 0; character < match[0].length; character++) {
                    const range = document.createRange();
                    range.setStart(node, match.index + character);
                    range.setEnd(node, match.index + character + 1);
                    const box = range.getBoundingClientRect();
                    if (!box.width || !box.height) continue;
                    let line = lines.find((line) => Math.abs(line.top - box.top) < 1);
                    if (!line) {
                      line = { top: box.top, characters: 0 };
                      lines.push(line);
                    }
                    line.characters++;
                  }
                  if (lines.length >= 3 && Math.max(...lines.map((line) => line.characters)) <= 2) {
                    tableErrors.push({
                      tableIndex,
                      cellIndex,
                      problem: "Word stacks one or two letters per line",
                      word: match[0],
                    });
                    return;
                  }
                }
              }
            });
          });
          return {
            overflow,
            offenders,
            tableErrors,
            tableCount: tables.length,
            background: getComputedStyle(document.body).backgroundColor,
          };
        });
        const name = `${viewport.width}-${theme}-${route.replaceAll("/", "-") || "home"}`;
        const failed = result.overflow > 1 || result.tableErrors.length > 0;
        if (failed) errors.push({ route, viewport, theme, ...result });
        if (failed || (representativeRoutes.has(route) && [390, 1440].includes(viewport.width))) {
          await page.screenshot({
            path: `layout-screenshots/${name}.png`,
            fullPage: true,
          });
        }
        tablesChecked += result.tableCount;
        checked++;
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  server.close();
  await rm(fixtureRoot, { recursive: true, force: true });
}
if (errors.length) {
  console.error(JSON.stringify(errors, null, 2));
  process.exitCode = 1;
} else {
  console.log(
    `Passed ${checked} page checks and ${tablesChecked} table checks across ${tableRoutes.size} table pages at 320, 390, 768, and 1440 pixels in light/dark themes, without page overflow or vertically stacked words.`,
  );
  console.log(
    `Passed ${crnChecks} project CRN access checks and independent two-semester passcode checks.`,
  );
  console.log(
    `Passed ${slideChecks} slide checks across ${slideRoutes.size} native classroom decks, with keyboard navigation, overview, URL restoration, local math, and no external requests.`,
  );
}
