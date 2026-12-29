<div style="text-align:center">
    <img src="./public/logo.png" width="128" height="128"/>
    <p style="font-size:1.5em;font-weight:500"><a href="https://taterboom.com">Tater Boom</a></p>
</div>

The maker's room at night. The goggle cat sits at a desk you can talk to, and the window looks out on [44san.com](https://44san.com). Built with Next.js, React and Tailwind CSS. Every page is static.

### Development

Use Node.js 20.9 or newer and pnpm.

```sh
pnpm install
pnpm dev
```

Run `pnpm lint`, `pnpm exec tsc --noEmit`, and `pnpm build` before publishing. A push to `main` deploys to taterboom.com.

### Pages

| Path | What it is |
| --- | --- |
| `/`, `/ja`, `/zh` | The room, then the 44san tools, then all projects |
| `/sing/yuki`, `/sing/haru`, `/sing/furusato` | Song sheets, also under `/ja` and `/zh`. `/sing` redirects to the first |
| `/star` | The holo card. Not linked from anywhere |

English is at `/`, Japanese at `/ja`, simplified Chinese at `/zh`. Nobody is sent to a language automatically; the switch is the three cats on the window frame, copied from 44san (`lib/cats.js` from `home/cats.mjs`; the styles follow `home/langs.css`). Each language has its own `<html lang>`, so the pages in `app/` only name the language and the content is in `components/pages/`.

### Changing things

- **Any phrase:** `data/words/en.ts`, `ja.ts` and `zh.ts`. They have the same shape; a missing phrase stops the build. The Japanese page explains only the old words in the songs.
- **Projects and 44san tools:** links and images in `data/projects.ts`, descriptions in `data/words/`. The shelf in the room holds the 44san tools (`TOOLS`); older projects are only in the list at the end.
- **44san in Japanese and Chinese:** set `STUDIO_LANGS` in `data/projects.ts` to `true` once 44san.com/ja/ and /zh/ are live. Until then all links go to the English page.
- **Social links:** `components/room/Room.tsx`.
- **Songs:** `lib/songs.ts`, with translations in `data/words/`. The format is explained at the top of the file. Only add songs whose words and melody are in the public domain.
- **What the cat understands:** `lib/commands.ts`. It knows all three languages on every page.
- **The cat's voice:** `lib/voice.ts`. It is made with Web Audio; there are no sound files.
- **Fonts:** cut down to the characters in use. After changing any Japanese or Chinese, run `scripts/fonts.py`. It also writes `styles/fonts.css`.
- **The street:** `lib/street.js` is a copy of `home/street.js` in the 44san repo. When the street changes there, copy it again and keep the lines marked `hour`.

Links to 44san open in the same tab and keep the referrer, so visits from here can be seen in 44san's analytics.

`_archive/` contains retired content and is excluded from routing, linting, type checking, and Tailwind scanning.
