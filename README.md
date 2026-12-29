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
| `/` | The room, then the 44san tools, then all projects |
| `/sing/yuki`, `/sing/haru`, `/sing/furusato` | Song sheets. `/sing` redirects to the first |
| `/star` | The holo card. Not linked from anywhere |

### Changing things

- **Projects and 44san tools:** `data/projects.ts`. `PLAYABLE` are the two you can try in the room, `PROJECTS` sit on the shelf and in the list, `TOOLS` are the 44san stickers. A new `PROJECTS` entry also needs a drawing under the same title in `Things` (`components/room/art.tsx`).
- **Social links:** `components/room/Room.tsx`.
- **Songs:** `lib/songs.ts`. The format is explained at the top of the file. Only add songs whose words and melody are in the public domain.
- **What the cat understands:** `lib/commands.ts`.
- **The cat's voice:** `lib/voice.ts`. It is made with Web Audio; there are no sound files.
- **Fonts:** cut down to the characters in use. After adding a kanji anywhere, run `scripts/fonts.py`.
- **The street:** `lib/street.js` is a copy of `home/street.js` in the 44san repo. When the street changes there, copy it again and keep the lines marked `hour`.

Links to 44san open in the same tab and keep the referrer, so visits from here can be seen in 44san's analytics.

`_archive/` contains retired content and is excluded from routing, linting, type checking, and Tailwind scanning.
