# SudoVault website

A single static page: `index.html`, `styles.css`, `script.js` and `logo.svg`. No build step, no
trackers or external fonts. `script.js` only powers the tabs in Features and Docs; without it every tab panel
shows, stacked. It follows the system's light or dark mode, in the app's own colours.

**Preview:** double-click `index.html`.

**Publish on GitHub Pages:** put these files in a public GitHub repository, then go to
Settings → Pages → Deploy from a branch → `main` / root. Any static host (Netlify, Cloudflare Pages,
your own server) works the same way: upload the four files.

**Before publishing:** the download and source links point at the app's GitHub repository
(`https://github.com/Nikheel-Actual/SudoVault-releases`), which holds the code and the releases.
Visitors can only download once that repository is public and has at least one release.

## Screenshots

The app images in `screenshots/` are taken from the real app. A test in the app repo, `composeApp/src/desktopTest/kotlin/app/sudopersona/ScreenshotTour.kt`, signs three demo accounts in to a fake, in-memory Bitwarden server. It fills them with made-up personas (John Smith, Nova Reyes, Alex Hart) and draws the real UI at 1920 × 1200. Nothing touches the network or real app data. From the app repo, run:

```
./gradlew :composeApp:desktopTest --tests "*ScreenshotTour*" -Pshots="<path to this folder>/screenshots"
```

The demo data is in `seed()` in that file. Run it again after any UI change so the site stays accurate.

## Docs

The Docs section is written from the app's own README (`README.md` in the app repository). When the app
changes, update the matching topic in `index.html` (each is an `<article class="doc">`). Each topic
has its own link, for example `index.html#doc-relays`.

## Comparison chart

The Compare section (`#compare` in `index.html`) describes Bitwarden, MySudo and Cloaked from their
own websites, as of December 2026. Their plans and prices change: re-check them before each
release and update the date in the note under the table. Chips: `c y` yes, `c p` partly or with
limits, `c n` no, `c u` "Not listed" (not offered, or not on their website).
