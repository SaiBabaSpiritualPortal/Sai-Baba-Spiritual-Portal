# Deploying to GitHub Pages

1. Copy **everything in this folder** into the root of your existing repository (`Sai-Baba-Spiritual-Portal`), keeping your three photos (`sai-baba.JPG`, `sai-baba-statue.JPG`, `sai-baba-desktoppp.JPG`) where they are.
2. Delete the old files that are no longer used: `style.css`, `script.js` (all pages now use `assets/`). Existing page URLs (`index.html`, `teachings.html`, `chits.html`, `daily-quote.html`, `worship.html`, `miracles.html`, `contact.html`, `about.html`, `privacy-policy.html`, `terms.html`, `disclaimer.html`) are unchanged.
3. Commit and push to the branch GitHub Pages serves. Wait 1–3 minutes.
4. Open `https://saibabaspiritualportal.github.io/Sai-Baba-Spiritual-Portal/sitemap.xml` and confirm it begins with `<?xml` and lists 31 URLs.
5. Open a few pages, then follow `ANALYTICS_AND_SEARCH_CONSOLE.md`.

**Rebuilding after content changes:** `python3 tools/build.py` (standard library only). Never hand-edit the generated `.html` files – edit `tools/*.py` and rebuild. `tools/make_images.py` (needs Playwright) regenerates icons and the sharing image.

**robots.txt note:** search engines only read `robots.txt` at the origin root (`saibabaspiritualportal.github.io/robots.txt`), not under the project sub-folder. The file here is correct if you later use a custom domain; on the current URL it has no effect (everything is crawlable by default), which is fine.

**Language note:** English and Telugu pages exist for the Thursday Pooja guide. Hindi, Marathi, Tamil, Kannada were *not* published because we will not ship unreviewed machine translation. The structure (`/te/...`, hreflang in `build.py`) is ready: add a reviewed translation as a new entry in `tools/content_pooja.py`.
