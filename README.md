# Ghanashyam Aryal — Portfolio

React + Vite + Tailwind CSS v4, with framer-motion for scroll animation, Lenis for smooth scrolling and three.js for the character.

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

## Pages

`/` home · `/work` · `/work/:slug` case studies · `/services` · `/about` · `/playground` · `/faq` · `/contact`

## Editing content

Everything you'd normally change lives in `src/data/`:

| File | What's in it |
| --- | --- |
| `site.js` | name, email, socials, nav, timezone, status line, the character settings |
| `projects.js` | featured projects (copy, role, year, stack, screenshot) + older experiments |
| `services.js` | the four services, their capabilities, tools and "what's included" cards |
| `experience.js` | the timeline on the About page |
| `content.js` | home offerings, the four-step process, FAQ answers |
| `tech.js` | tool icons, colours and one-line descriptions, plus the About toolbox |

Project screenshots are in `public/projects/`.

## The character

A character walks, sits, waves and dances through the site as you scroll. Each section tells it where to be (see `useStation` calls and `src/lib/stage.js`).

- **Your picture (`character.mode = "image"`):** save a full-body PNG with a transparent background as `public/character/standing.png`. It's trimmed automatically and cut at the hips so the legs can step. If the cut looks off, adjust `character.rig` in `src/data/site.js` (fractions of the picture, measured from the feet up). Extra poses of the same character (`sit`, `wave`, `type`, `walk` frames…) can be added under `character.images`.
- **Built-in cartoon (default, `character.mode = "builtin"`):** also shown if the picture is missing.
- **Rigged 3D model:** for full-body motion, turn the character into a rigged `.glb` (e.g. Mixamo animations merged in Blender), put it in `public/models/`, set `character.mode = "model"`, `character.model`, and match `character.clips` to the clip names.

## Contact form

Uses EmailJS. Set `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` and `VITE_EMAILJS_PUBLIC_KEY` in `.env`. Without them the form falls back to opening the visitor's email app.

## Deploying

It's a single-page app: `vercel.json` (Vercel) and `public/_redirects` (Netlify) send every route to `index.html`.
