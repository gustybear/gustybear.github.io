// Exercise the production HTML at its deployment subpath, with real theme CSS.
import { createServer } from "node:http";
import { readFile, readdir, mkdir, stat } from "node:fs/promises";
import { resolve, join, extname, sep } from "node:path";
import { pathToFileURL } from "node:url";

const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const root = resolve(process.argv[2] || "public");
const prefix = "/~yaozheng/";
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
    let file = resolve(root, "." + decodeURIComponent(url.pathname.slice(prefix.length - 1)));
    if (file !== root && !file.startsWith(root + sep)) {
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
      if (/<table\b/i.test(html) && !/<meta\b[^>]*http-equiv\s*=\s*["']?refresh\b/i.test(html)) {
        const pageRoute = route.replace(/(?:^|\/)index\.html$/i, (match) =>
          match.startsWith("/") ? "/" : "",
        );
        routes.add(pageRoute);
        tableRoutes.add(pageRoute);
      }
    }
  }
}
await findTablePages(root);
const errors = [];
await mkdir("layout-screenshots", { recursive: true });
let checked = 0;
let tablesChecked = 0;
try {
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
}
if (errors.length) {
  console.error(JSON.stringify(errors, null, 2));
  process.exitCode = 1;
} else {
  console.log(
    `Passed ${checked} page checks and ${tablesChecked} table checks across ${tableRoutes.size} table pages at 320, 390, 768, and 1440 pixels in light/dark themes, without page overflow or vertically stacked words.`,
  );
}
