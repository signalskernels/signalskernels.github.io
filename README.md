# signalskernels.com

Website of Signals Kernels AI LLC, built with [Astro](https://astro.build/) and Tailwind CSS.

## Commands

```bash
npm ci            # install
npm run dev       # local dev server
npm run build     # static build into dist/
npm run preview   # serve the build
npm run check     # astro check + eslint + prettier (see note)
```

`npm run check` currently fails on known errors in files this cleanup didn't touch
(`Pricing.astro`, `ImageMetadata` types in three pages, Prettier formatting).

## Layout

- `src/pages/`: one file per page. App privacy policies are Markdown (`*-privacy.md`).
- `src/components/widgets/`: page sections. `src/components/ui/`: building blocks.
- `src/config.yaml`: site name, URL and default SEO metadata.
- `src/navigation.ts`: header and footer links.
- `src/assets/images/`: images processed by Astro. `public/`: files served as-is.

## Deploy

Every push to `main` builds and publishes the site with GitHub Pages
(`.github/workflows/deploy.yml`). Cloudflare sits in front of the site.

## Contact form

`src/components/ui/Form.astro` posts to Formspree form `xbgyrnbg`, which delivers
submissions to the team inbox. Spam is blocked with a reCAPTCHA v2 checkbox and a
honeypot field. The reCAPTCHA secret key lives only in Formspree's form
settings, never in this repo.

## Credits

Based on the [AstroWind](https://github.com/arthelokyo/astrowind) template (MIT, see `LICENSE.md`).
