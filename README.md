# Cardputer ADV Flasher

A static, single-page Astro website for installing [MeshCore on the Cardputer ADV](https://github.com/arthubhub/meshcore-cardputer). The browser installer is bundled locally and loaded when the flash dialog opens.

[Open the MeshCore Cardputer ADV web flasher](https://pierrbt.github.io/meshcore-cardputer-website/).

## Local development

Use Node.js 24 LTS (or 26).

```sh
npm ci
npm run dev
```

`npm run build` generates the site in `dist/`. Both commands verify or download the pinned firmware release assets and create the ESP Web Tools manifests. USB flashing requires HTTPS or localhost and a compatible browser.

## Publish

In [`pierrbt/meshcore-cardputer-website`](https://github.com/pierrbt/meshcore-cardputer-website), set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The workflow deploys on pushes to `main` and can also be run manually. It uses the project site’s base path automatically.

## Update the firmware

Edit `firmware.json` with the exact upstream release tag, asset filenames, and SHA-256 digests from GitHub Releases. Run `npm run build` to verify the downloads before committing the change. The firmware binaries are generated build inputs and are not committed.
