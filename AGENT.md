# Maintaining Cardputer ADV Flasher

This is the English, single-page website for installing MeshCore on the **Cardputer ADV with Cap LoRa-1262** and getting started with messaging, phone mode, GPS, and offline maps.

- **Website repository:** [`pierrbt/meshcore-cardputer-website`](https://github.com/pierrbt/meshcore-cardputer-website).
- **Firmware, releases, and hardware documentation:** [`arthubhub/meshcore-cardputer`](https://github.com/arthubhub/meshcore-cardputer). Treat this repository and the selected release as the source of truth for hardware compatibility, features, shortcuts, and recovery instructions.
- **Stack:** static Astro, plain CSS, small component scripts, ESP Web Tools, and GitHub Pages. Keep the site usable as static HTML with local assets and no runtime backend.

## Find the right file

| To change… | Start here |
|---|---|
| Page headings, English copy, quick start, shortcuts, GPS, maps, troubleshooting, or source credits | [`src/pages/index.astro`](src/pages/index.astro) |
| Layout, colors, typography, responsive rules, or shared controls | [`src/styles/site.css`](src/styles/site.css) |
| Flash button, firmware picker, browser support messages, manual download, or USB handoff | [`src/components/Flash.astro`](src/components/Flash.astro) |
| Carousel slide order, descriptions, controls, timing, or animation | [`src/components/ScreenCarousel.astro`](src/components/ScreenCarousel.astro) |
| Product photo, screenshots, themes, or favicon | [`public/images/`](public/images/) and [`public/favicon.svg`](public/favicon.svg) |
| Published firmware tag, filenames, edition labels, or expected digests | [`firmware.json`](firmware.json) |
| Download and verification logic, manifest format, or chip/offset settings | [`scripts/firmware.mjs`](scripts/firmware.mjs) |
| Static build and project-site path | [`astro.config.mjs`](astro.config.mjs) |
| Dependencies or supported Node versions | [`package.json`](package.json) and [`package-lock.json`](package-lock.json) |
| Build and Pages deployment | [`.github/workflows/pages.yml`](.github/workflows/pages.yml) |

## Run and build locally

Use Node.js 24 LTS (CI also uses 24); Node.js 26 is supported by `package.json`.

```sh
npm ci
npm run dev
```

For a production check using the GitHub Pages subpath:

```sh
BASE_PATH=/meshcore-cardputer-website npm run build
BASE_PATH=/meshcore-cardputer-website npm run preview
```

Open `/meshcore-cardputer-website/` under the localhost URL printed by Astro. Without `BASE_PATH`, the site runs at `/`. Use the production preview to test the Content Security Policy (CSP); the dev server does not apply the production policy.

`npm run dev` and `npm run build` first run `npm run firmware`. The first run needs access to GitHub Releases. Subsequent runs reuse cached binaries only if their digests match. `public/firmware/`, `dist/`, `.astro/`, and `node_modules/` are generated or installed locally and are ignored by Git.

## Change the page and images

- Keep visitor-facing content in English. Use the existing dark, documentation-style layout: ordinary headings, lists, and blue accents for links and actions.
- For hardware and interface imagery, use the actual upstream photograph and screenshots, or captures from the upstream firmware simulator. Keep source links and distinguish simulator captures from photographs. The Contacts slide comes from `f3_contacts_count` in the upstream [`contacts_full.txt` scenario](https://github.com/arthubhub/meshcore-cardputer/blob/main/app/sim/scenarios/contacts_full.txt), which can be run with `app/sim/build/cardputer_sim <scenario> <output-directory>` after [building the simulator](https://github.com/arthubhub/meshcore-cardputer/tree/main/app/sim).
- Preserve readable display details and modest file sizes. The product photo uses 440/880 px AVIF variants; the themes image uses 760/1480 px AVIF variants; the small firmware screenshots use lossless PNG. The themes assets were encoded from resized copies of the upstream PNG with `avifenc --codec aom --speed 0 --yuv 444 --qcolor 72 --qalpha 100` to keep colored text legible and preserve transparency. Keep responsive `srcset`/`sizes`, intrinsic dimensions, and informative alt text in sync with replacements. Leave the main photo available immediately and keep the below-the-fold images lazy-loaded.
- Add or reorder carousel entries in the `screens` array in `ScreenCarousel.astro`. It expects a nonempty list of 720 × 405 screenshots; if the aspect ratio changes, update the image dimensions and check for layout shifts. It shows one slide at a time and advances every 5 seconds while visible, unhovered, and in an active tab. Manual navigation pauses playback; reduced-motion users get no autoplay by default and no slide animation. Keep the first slide readable without JavaScript.
- Build links to local assets with `import.meta.env.BASE_URL`, following the existing components. Root-relative paths such as `/images/...` would break under the project-site subpath.

## Update or roll back firmware

1. Select an explicit stable tag from the [upstream releases](https://github.com/arthubhub/meshcore-cardputer/releases). Read the release notes for changes to supported hardware, edition names, setup, or recovery. A newly published upstream tag does not automatically change this site.
2. Update the `tag` and each release asset's exact `asset` filename and `sha256` in `firmware.json`. Use the GitHub release asset's published SHA-256 digest, without the `sha256:` prefix. Keep edition IDs stable for a normal version bump.
3. Run `npm run firmware` or a production build. The script downloads the specified release's `.bin` files, checks cached and downloaded files against the pinned digests, and generates `public/firmware/<tag>/<id>.json` for each edition. An HTTP error or digest mismatch must fail the build; resolve it against the upstream release.
4. Verify both manifest URLs and their relative `.bin` paths under the production subpath. Check the release label and links, then verify that selecting either edition changes both the installer manifest and the manual download to the same image.
5. Commit the configuration and any relevant changes to the guide. To roll back, restore the previous tag, filenames, and digests together and redeploy.

**Flash behavior to preserve:**

- **Dual** is the recommended and default edition; **Standalone Map** is the alternative without phone mode. The picker defaults to the first `images` entry, and `Flash.astro` initially points the installer at `dual.json`. If IDs or ordering change, update those defaults together.
- Current upstream assets are **complete images for ESP32-S3 at offset `0x0`**. The manifest stores that offset as the number `0`. Confirm an upstream format change before changing chip or offsets.
- Preserve `new_install_prompt_erase: true` so the installer asks about erasing rather than defaulting to erase for devices without Improv Serial. `new_install_improv_wait_time: 0` disables Improv detection for this firmware. Keep the backup and manual-recovery instructions discoverable.
- Load ESP Web Tools from the pinned npm dependency only when the picker opens. The user's **Connect USB** click triggers port selection, then ESP Web Tools handles its own install dialog. Keep the download available when Web Serial/WebUSB, HTTPS, or the installer is unavailable; the no-JavaScript fallback links to the upstream release.
- The production CSP in `index.astro` allows same-origin scripts and connections. Astro's `assetsInlineLimit: 0` keeps component scripts external so the CSP does not block them. Keep browser assets and firmware same-origin and check the production console after changes to bundling, scripts, or CSP.

## Verify changes

There is no checked-in browser test suite. Pick the checks that cover your edit:

| Change | Verify |
|---|---|
| Text, layout, or assets | Production build passes; mobile and desktop have no overflow; images are readable and credits work; keyboard focus is visible. |
| Carousel | One screen appears at a time; it advances after five seconds in view; pause, resume, and wrap work; reduced motion disables initial autoplay; the first slide works without JavaScript. |
| Flash UI or release | Dual is selected by default; both editions resolve to the right file; unsupported browsers get the manual download; the close button and Escape work; **Connect USB** reaches the ESP Web Tools dialog on a compatible browser. |
| Firmware or installer internals | Validate the actual write on an appropriate Cardputer ADV when available, including the erase choice and restart. A simulated serial port can confirm dialog and manifest behavior but cannot validate writing or booting real hardware. |
| Dependencies, asset paths, CSP, or workflow | Use `npm ci`, build at the Pages subpath, and check the production browser console and network panel. Confirm the flasher stays lazy-loaded and check `npm audit` after dependency changes. |

## Deploy and maintain the workflow

- The website repository uses **Settings → Pages → Build and deployment → Source → GitHub Actions**. The workflow runs on pushes to `main` and via manual dispatch.
- The **build** job checks out the source, installs Node/npm dependencies, obtains the base path from `configure-pages`, verifies the firmware, builds Astro, and uploads `dist/`. The **deploy** job publishes that artifact to the `github-pages` environment.
- Keep actions pinned to full commit SHAs. The build job has read permissions; only the deploy job has `pages: write` and `id-token: write`. Keep this separation unless deliberately changing the deployment permission model.
- Before optimizing CI, inspect job and step timings in the Actions run. The historical baseline had roughly one second in `npm run build`; runner startup and the handoff between jobs accounted for more time. An Alpine job container still needs a hosted runner and its own image startup.
- After pushing, check the Actions run and the URL reported by the `github-pages` deployment. Try the page, local images, and both manifest URLs at the published base path.
