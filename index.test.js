import { expect, test } from "vitest";
import { buildBook, extractPageContent } from "./test-helpers/build-book.js";

const markdownContent = `---
anotherUrls:
  - "/id/dest.html"
---

# Title`;

function normalizeHtml(html) {
  return html.replace(/\s+/g, "").trim();
}

const htmlContent = `<!DOCTYPE html><html lang="en"><head>
        <meta charset="UTF-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge" />
        <script>
          const hash = window.location.hash;
          const query = window.location.search;
          window.location.href = '/src.html' + query + hash;
        </script>
      </head>
      <body>
        <section>
          <p>Move to <a href="/src.html">here</a>.</p>
        </section>
      </body></html>`;

test("Generate another link", () => {
  // Only "src" has anotherUrls: the pages are generated in parallel,
  // so two pages writing the same file would make the result depend on timing.
  const output = buildBook({
    pluginDir: __dirname,
    bookJson: {
      title: "Test Book",
      plugins: ["another-url"],
      pluginsConfig: {
        "another-url": {
          basepath: "/",
        },
      },
    },
    files: {
      "README.md": "# Index",
      "src.md": markdownContent,
      "SUMMARY.md": "# Summary\n\n* [Introduction](README.md)\n* [src](src.md)",
    },
  });

  expect(normalizeHtml(output.get("id/dest.html"))).toEqual(
    normalizeHtml(htmlContent),
  );
});

test("Keep a page without anotherUrls", () => {
  const output = buildBook({
    pluginDir: __dirname,
    bookJson: {
      title: "Test Book",
      plugins: ["another-url"],
    },
    files: {
      "README.md": "# Index",
      "SUMMARY.md": "# Summary\n\n* [Introduction](README.md)",
    },
  });

  expect(extractPageContent(output.get("index.html"))).toEqual(
    '<h1 id="index">Index</h1>',
  );
});
