# coburnstaniland.com

My personal website, live at **[www.coburnstaniland.com](https://www.coburnstaniland.com)**. The home page is a Wii U style plaza: my Mii drops in, a crowd of Miis runs in, and each glass block opens a part of the site, to the Wii U Menu music.

It's still under construction. **Open:** About, Contact, CV, Blog, Projects, Timeline, Gallery, Welcome, Privacy, Credits and Apps (Mii Studio, Plaza Doodles, Mii Photo Booth, Photo Mode, Buyer's Check, Which Model Is It?, Right Card, Lost Parts, What's Wrong?, Shelf Care and Clean Slate). **Still shut:** Music and the Console Sound Board.

Built with [Astro](https://astro.build), [three.js](https://threejs.org) and Tailwind, hosted on Cloudflare.
## Running it

```sh
pnpm install
pnpm dev      # http://localhost:4321, every page, open or not
pnpm check    # type check
pnpm build    # the site, in dist/
pnpm test:safe      # after a build: nothing private and no long dashes in the repo, no dead links on the site
pnpm test:doodles   # after a build: Plaza Doodles' Worker, on a throwaway local database
pnpm test:review    # after a build: the doodle review page's buttons, in a browser
pnpm test:miis-sent # after a build: Miis suggested for the plaza, on a throwaway local database
pnpm test:gallery   # the gallery's Worker, on a made-up album of 100 months
pnpm test:shut      # after a build: the Worker keeps shut pages shut, on a made-up site, and what's new names none
pnpm test:radio     # the Music app's radio, against a made-up YouTube
pnpm test:nearest   # what the 404 page suggests
pnpm test:governor  # the plaza keeps up on slow machines, on made-up frame rates
pnpm test:rotation  # the plaza's bubbles don't repeat too soon
pnpm test:crowd     # Miis leaving the plaza run off, not glide
pnpm test:models    # Which Model Is It?: every model can be found, and the Switch serial bands
pnpm test:consoles  # a console picked in one tool is the same one in the next
pnpm test:loop      # The row of consoles that loops on a phone
pnpm test:parts     # Lost Parts: no number twice, and what typed numbers answer
pnpm test:faults    # What's Wrong?: every entry is whole, and what typed codes find
pnpm test:photo     # after a build: Photo Mode's camera, freezing and photos, in a browser
pnpm test:suggest   # after a build: Suggest for the plaza's dialog, and the plaza with suggested Miis
pnpm test:settings  # after a build: the plaza's settings menu, in a browser
pnpm test:checker   # after a build: the Buyer's Check's message for the seller, in a browser
pnpm test:pages     # after a build: popups, B and Escape, the 404 page and more, in a browser
pnpm shots /apps/   # after a build: a sheet of pictures of any pages, computer and phone, light and dark
```

Every push to `main` goes live in about two minutes: Cloudflare builds it (`pnpm run build`) and deploys it as a Worker (`npx wrangler deploy`, `wrangler.jsonc`). GitHub Actions checks each push builds.

## Where things are

| To change | Edit |
|---|---|
| Name, description, email, socials | `src/site.ts` |
| Home and About text | `src/content/pages/home.md`, `about.md`, and `src/data/profile.ts` |
| CV | `src/data/resume.ts` (the PDF is `public/cv.pdf`, printed from the CV page) |
| Blog posts, projects, timeline | `src/content/blog/`, `projects/`, `timeline/`: a folder each, with `index.md` |
| The plaza's blocks, Miis and what they say | `src/data/plaza.ts` |
| Miis | QR code pictures or `.ffsd` files in `src/data/miis/` (the file name is the name tag) |
| Plaza music | `PLAZA_MUSIC` in `src/data/plaza.ts`, files in `public/media/` |
| Start screen speech bubble | `INTRO` in `src/site.ts` |

## Opening a section

While the site is under construction, unfinished sections show cones on the plaza and lead to the work in progress page (`/wip/`), and the Worker (`worker/index.js`) keeps their pages shut. To open one, add its path to `OPEN` in `src/site.ts`, then update the plaza's dialogue as [AGENTS.md](AGENTS.md) describes. To open the whole site, set `UNDER_CONSTRUCTION` in `src/site.ts` and `WIP` in `wrangler.jsonc` to false. Pages in `SHUT` (`src/site.ts`), like Music, stay shut either way until they're taken out.

## The domain and Matrix

The site is at `www.coburnstaniland.com`. The bare `coburnstaniland.com` stays on my home server, which runs Matrix (`matrix.coburnstaniland.com`), and a Cloudflare redirect rule sends everything except Matrix's paths (`/.well-known/` and `/_matrix/`) on to `www`. Copies of the Matrix delegation files are in `public/.well-known/matrix/` too, in case the bare domain ever moves onto this site.

## More

How everything works in detail, from the plaza to Plaza Doodles: [docs/how-it-works.md](docs/how-it-works.md).

## Licence

My own code is under the [AGPL-3.0](LICENSE), the same licence as [FFL.js](https://github.com/ariankordi/FFL.js) (`src/components/mii/vendor/`), which draws the Miis. The licence doesn't cover what isn't mine to license: the parts that come from [Ankush Singh's site](https://github.com/ankushKun/ankushKun.github.io) and [Mii Creator](https://github.com/ankushKun/mii-creator), Nintendo's files (`public/ffl/`, `public/media/`), the console sounds (`public/sounds/`), and other people's Miis, photos and logos. My writing, photos and Mii aren't covered either: ask first.

Mii, the Mii voices, and the plaza and Wii U Menu music belong to Nintendo. Full credits: [/credits/](https://www.coburnstaniland.com/credits/).
