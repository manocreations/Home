# ManO CreationS — Original designs, separated source files

Static website for ManO CreationS.

## Run
Open `index.html` in a browser. The `assets/css/` and `assets/js/` folders must remain alongside the HTML files. For development, serve locally with `python -m http.server 8000` and navigate to `http://localhost:8000`.

## Folder structure
- `assets/css/<page>.css` — the original page's CSS extracted from its `<style>` tag.
- `assets/js/<page>.js` — the original page's JavaScript extracted from its inline `<script>` tags.
- `assets/img/` — available for replacing remote images with local copies later.
- The services page uses the shared main.css and main.js files.

## Important deployment notes
- Original links that point to manocreations.com, Google Forms, WhatsApp, etc. remain as originally supplied, including those that navigate to the live website rather than the local files.
- Remote image URLs, icons, and Google Fonts still need an internet connection. Images have not been embedded in the ZIP.
- The original portfolio contains corporate logos; verify the relationship before displaying those brands as clients.
- This is a static front-end, not a live backend or payment service.

## Homepage navigation update
The homepage links to https://ai.manocreations.com and https://love.manocreations.com through separate buttons. Both destinations are hosted independently.

## Usability and AI-discovery enhancements
- Homepage uses a concise six-link navigation and six clearly labelled user journeys, plus a separate section for Kiruthika Industries.
- All inner pages have a small floating 'ManO Home' link (implemented through `site-navigation.css/js`).
- Homepage includes semantic navigation, skip-to-content, a mobile menu, and accessible button labels.
- `robots.txt`, `sitemap.xml`, `llms.txt`, `site-info.json`, and homepage Organization structured data help automated systems discover and understand the content. They do not guarantee crawlers or AI assistants will access, index, or recommend it.
- Canonical URLs assume that all the HTML files will be published at the root of `https://www.manocreations.com/`. Adjust them if the hosting platform uses different paths. Existing current-site URLs may differ.
- This ZIP is a static frontend: external image and font URLs require internet access, and automated payment verification is not included.
