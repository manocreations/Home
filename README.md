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

## Upload and publish designs
1. Extract the website ZIP first. Open design-studio.html in Chrome, Edge, Firefox or Safari. You can also reach the editor from the local portfolio page under View My Work.
2. Drag one or more PNG, JPG, SVG or WebP images onto the page, or choose Upload designs. Each image can be up to 20 MB. Export PDFs, print layouts and app screens as images first.
3. Pick Logos, Letterheads, Posters or UI designs. Set a title, optional description and background for each image. Choose Save designs. Use the pencil to edit or delete a design. The two starter entries come from the site's existing brand images.
4. Use Preview to check all designs. Export gallery downloads gallery-data.js. Keep a backup. The export is the full gallery, including all categories. If the browser adds a number to the filename, rename the file back to gallery-data.js.
5. Replace assets/js/gallery-data.js with your export and open portfolio.html. View My Work should show the updated gallery. Deploy the updated site to your usual hosting provider. Future gallery changes require replacing only that file. The public page never writes to the site. The editor HTML and assets/js/design-studio.js are optional on your live host.
6. Import gallery loads a prior export into the editor, replacing your current draft after confirmation. Use your own exports only.

Drafts are stored in the current browser using IndexedDB. Local file storage varies by browser and may be cleared. Use one editor tab at a time and keep exports in a safe location. The editor creates raster previews up to 2,400 pixels on the long side and leaves originals untouched. The two default logos refer to files under assets/img. Uploaded previews are embedded directly in the export, so gallery size affects page load time. Only include artwork you intend visitors to see.
