# aequivia-crawl-fixture

A static site of 505 pages for crawling at scale. It's how Aequivia proves a 500-page crawl on
its production server (Phase 2, N0a-4), and the start of a fixture for its accuracy benchmark.

- Six page structures, as real sites have: home, product listing, product, article, docs (with
  a sidebar), form.
- `sitemap.xml` lists every page; `robots.txt` allows everything.
- Some pages carry deliberate accessibility barriers, so a crawl has real findings:
  - every 7th product card image has no alt text;
  - every 9th product page has a field labelled only by its placeholder;
  - every 6th article skips a heading level;
  - every 5th article links with "click here";
  - a low-contrast "Sale" badge;
  - unlabelled fields on some forms.

Generate (deterministic: the same command always writes the same site):

```bash
node generate.mjs [baseUrl]   # writes ./site
```

The `gh-pages` branch holds the generated site, served at
https://novusaegisai-org.github.io/aequivia-crawl-fixture/. This is not a real company and
holds no real data.
