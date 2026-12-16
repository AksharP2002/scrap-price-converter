# Scrap Price Converter

A single-page app for converting scrap metal prices from Canadian dollars per pound to Canadian dollars per kilogram. It is a static installable web app: no server, no account.

Type a price per pound. The CAD per kilogram price updates as you type. Add a weight in pounds when you want the total in CAD and the same weight in kilograms.

```
1 lb = 0.45359237 kg
CAD per kg = (CAD per lb) / 0.45359237
total CAD = (CAD per lb) × (weight in lb)
weight in kg = (weight in lb) × 0.45359237
```

Checked case: **$1.00 per lb = $2.2046 CAD per kg**. **10 lb at $1.00/lb = $10.00 total and 4.5359 kg**.

The kilogram price is shown to 4 decimal places. The total is shown to the cent. The total is the per-pound price times the pounds, not a product of the rounded figures.

## Install and offline

The app includes a web manifest, icons, and a service worker. After the first visit over HTTPS, it loads again with no network. On Android, Chrome can install it from the menu (or the Install button when the browser offers one). On iPhone, use Share, then Add to Home Screen.

Paths are relative, so the same files work at the site root and at a project-site subpath such as `/scrap-price-converter/`.

## Local preview

Service workers register on `http://localhost` and on HTTPS. Opening the HTML file directly will not install the worker.

```bash
npm test
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

To preview the GitHub Pages subpath, serve the parent folder so the app is at `http://localhost:8080/scrap-price-converter/`.

## Deploy to GitHub Pages

Intended public repository: [github.com/AksharP2002/scrap-price-converter](https://github.com/AksharP2002/scrap-price-converter)

Intended live site: [aksharp2002.github.io/scrap-price-converter](https://aksharp2002.github.io/scrap-price-converter/)

1. Create a **public** repository named `scrap-price-converter` on the GitHub account `AksharP2002`.
2. Push this project to the `main` branch.
3. The workflow in `.github/workflows/pages.yml` publishes the static files and turns on GitHub Pages. In the repository settings, Pages should use **GitHub Actions** as the source. The workflow also requests enablement itself.
4. If Actions cannot be used, open Settings → Pages → Deploy from a branch, choose `main` and `/ (root)`, and save. `.nojekyll` is in the repo so Pages serves the files as they are.

Site files the host needs:

- `index.html`
- `styles.css`
- `app.js`
- `convert.js`
- `sw.js`
- `manifest.json`
- `icons/icon-192.png`
- `icons/icon-512.png`
- `icons/icon-maskable-192.png`
- `icons/icon-maskable-512.png`
- `icons/apple-touch-icon.png`
- `icons/favicon-32.png`

Icons can be redrawn with `python3 scripts/generate-icons.py` (Pillow).
