# World Flags

A flag memory game inspired by the national flag match from the exile zone of _The Devil's Plan: Dead Again_ (Netflix, Season 3).

In the original match, players watched 10 national flags appear one per second for 30 seconds, then had to circle the 5 of them hidden among 25 choices. The lowest-ranked player was eliminated. This project recreates that format as a single-player web game with selectable difficulty.

This is an unofficial fan project and is not affiliated with Netflix or the show's producers.

## How to play

1. **Memorize.** 10 flags appear one at a time, 1 second each. The sequence plays 3 times.
2. **Find.** A 5×5 grid of 25 flags appears. 5 of them were in the sequence.
3. **Pick.** Choose up to 5 flags within 60 seconds. Submit early, or your picks are submitted when time runs out.

A game lasts 3 rounds, and the final score is the total across all of them.

| Pick    | Points |
| ------- | ------ |
| Correct | +1,000 |
| Wrong   | −200   |
| Unused  | 0      |

### Difficulty

| Level  | Flags to memorize              | Decoys in the grid                    |
| ------ | ------------------------------ | ------------------------------------- |
| Easy   | Look different from each other | Look different from the memorized set |
| Medium | Chosen at random               | Some resemble the memorized set       |
| Hard   | Look alike                     | Most resemble the memorized set       |

Every rule above, including the difficulty settings, lives in [`src/lib/game/config.ts`](src/lib/game/config.ts).

## Getting started

Requires Node.js 24 or newer. The build scripts import TypeScript directly, which relies on Node's built-in type stripping.

```sh
npm install
npm run dev
```

The game runs at `/`. During development, a flag explorer at `/explorer` shows every flag and ranks the rest by similarity to any flag you select. It returns 404 in production builds.

## Scripts

| Command                    | What it does                                                                                             |
| -------------------------- | -------------------------------------------------------------------------------------------------------- |
| `npm run dev`              | Start the development server                                                                             |
| `npm run build`            | Render flag PNGs, then build the app                                                                     |
| `npm run build:pngs`       | Render flag PNGs from the source SVGs: `static/flags/sm` (120px tall) and `static/flags/lg` (600px tall) |
| `npm run build:attributes` | Analyze every flag, then rebuild the similarity cache                                                    |
| `npm run build:similarity` | Rebuild the similarity cache from the existing attributes                                                |
| `npm test`                 | Run the unit tests                                                                                       |
| `npm run check`            | Type-check with `svelte-check`                                                                           |
| `npm run lint`             | Check formatting and lint                                                                                |
| `npm run format`           | Format with Prettier                                                                                     |

Rebuild the attributes after changing the flag set or `scripts/build-flag-attributes.js`. Rebuild the similarity cache after changing anything in `src/lib/similarity`. A test fails if the cache no longer matches the current attributes.

## How flag similarity works

Difficulty depends on knowing which flags look alike, which is computed ahead of time from the flag artwork.

1. **Attributes** (`scripts/build-flag-attributes.js` → `src/data/flag-attributes.json`). Each SVG is rendered and its colors are clustered, with anti-aliasing blends removed. The result is a palette with each color's share of the flag, a 24×16 grid recording which color fills each cell, and a matching grid recording the direction of any boundary between colors.
2. **Comparison** (`src/lib/similarity`). Each pair of flags gets three scores between 0 and 1:
   - **Color** compares palettes using the CIEDE2000 color difference. It mostly checks which colors appear, so different shades of the same colors still match closely.
   - **Layout** compares the shapes of the colored regions regardless of which color fills them. Boundaries that are rare across all flags count for more, so a hoist triangle outweighs a common horizontal stripe. A layout rotated a quarter turn counts at 80% of a match drawn the same way, which is what relates Germany to Belgium.
   - **Arrangement** checks whether the same colors sit in the same places. Colors from the same family, such as navy and sky blue, count as a strong match whatever their shade, which is what relates the Netherlands to Luxembourg.
3. **Cache** (`scripts/build-flag-similarity.js` → `src/data/flag-similarity.json`). The overall score is stored for every pair. It combines layout and color, where arrangement replaces color when the colors line up almost completely. The two are combined so the stronger one counts for more: a pair scoring 0.75 and 0.25 outranks a pair scoring 0.5 and 0.5. The game reads this cache instead of comparing flags while you play.

Crests, seals and other fine detail aren't recognized, so flags that differ only in an emblem can score as near-identical.

## Credits

- Flag artwork from [hampusborgos/country-flags](https://hampusborgos.github.io/country-flags/).
- Typefaces [Big Shoulders Display](https://fonts.google.com/specimen/Big+Shoulders+Display) and [Barlow](https://fonts.google.com/specimen/Barlow), served by Google Fonts.
- Game format from _The Devil's Plan: Dead Again_. See the [season overview](https://en.wikipedia.org/wiki/The_Devil's_Plan) and the [NamuWiki article on the exile matches](https://en.namu.wiki/w/%EB%8D%B0%EB%B8%94%EC%8A%A4%20%ED%94%8C%EB%9E%9C:%20%EB%8D%B0%EB%93%9C%20%EC%96%B4%EA%B2%8C%EC%9D%B8/%EC%9C%A0%EB%B0%B0%EC%A7%80).

## AI attribution

This project was built with [Claude Code](https://claude.com/claude-code) using Claude Opus 5.5, an AI model by Anthropic. Claude wrote most of the code, including the flag analysis and similarity scripts, the game, the explorer and the tests, working from the maintainer's specifications and feedback. The maintainer directed the design, reviewed the output, and decided what shipped.
