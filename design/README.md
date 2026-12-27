# Full colour

**The idea:** each project fills the screen in its own colour, and the next colour pours in around the next word, so the word is left standing in the colour that was there before.

## Rules

1. **One hue at a time.** A page or a part of a page has one hue in four strengths, made in `lib/site/colour.ts` from one field colour: `--field` (strong), `--deep` (very dark),
   `--pale` (very light, for reading) and `--ink` (text on the field: deep or pale, whichever reads best). The only guest is `--word`, the colour before. Two projects' colours meet only at a pour.
   Never a rainbow, never a grid of coloured parts.
2. **The big word wears the colour before.** `wordOn()` makes it lighter or darker in its own hue until it reads (3.8:1 or more). Small text uses `--ink` on `--field`, or `--deep` on `--pale` (4.5:1 or more).
3. **Every change of colour has a cause.** On the start page it comes out of the picture. Everywhere else it is the pour (`<Pour>`), or the flood from the place you pressed (`components/site`).
4. **One large moment per page.** Quiet pages (papers, Ask, photography) get the smallest version: one word in a strong field, then calm reading on the pale tint.
5. **Few words, large pictures.** Nothing in boxes, no rows of cards, no pills, no icons in tinted squares, no small labels above headings, no "01 / WORK", no monospace, no shadows under cards.
   Said once, never repeated. No arrows glued to links. One main button (`.go`) per page.

6. **A word is never covered so that it can't be read** where it stands still. Meridian wears the film's own dusk and stays high in the sky, where only thin spires pass it. KLIV IF's word is white, the club's own.
7. **In the list the chosen name is large and in its word colour.** The others wait a fifth smaller, in the text colour held back at most a fifth (`faded()`, 4.6:1 or more). Beside them stands one large thing taken from
   the project's own work, with one slow movement of its own. It stands above the names on every upright screen and beside them on every wide one.
8. **Two words never show at the same time.** The old one is covered before the next one comes.
9. **Class names are never shared between parts.** Every style sheet stays loaded while one moves through the site.

## Type

- **Full Colour** (`app/fonts/full-colour.woff2`): Anybody (OFL) at weight 900 with softened corners, made by `design/type/make.py`. It can be 50 to 150 % wide (`font-stretch`). `<Word>` stretches a word until it fills
  its line: tall and narrow on the phone, wide on the computer. `.title` is the same face for smaller headings.
- **Wix Madefor Text** (OFL) for everything that is read, 450 to 750. No third face. Text is never smaller than 15 px.

## Parts

| Part | Where |
|---|---|
| `<Colours look>` | First in every page: paints the page and the browser's bars |
| `<Word lines tall wide>` | The huge word |
| `<Pour look before seed>` | A part whose colour rises over the one before it. Moves with the scroll in CSS alone |
| `<Foot lang before>` | The end of pages that don't lead to another project |
| `<Film>` | A silent film with a poster, loaded near the screen, with a pause button |
| `.go`, `.link`, `.title`, `.vh` | Main button, link, heading, hidden text |
| `look(id)`, `homeLook`, `paint()` | A project's colours, the site's own (green and blush), and either as custom properties |

A part of a page with a colour of its own has `data-field` and `data-ink`, so the bar at the top follows.

A page's styles stay when the visitor goes on to the next one. So a class or an animation that belongs to one kind of page has a name no other kind of page uses (`bun lib/site/check.ts` checks the animations).

## Motion

`--ease-out` for things that arrive, `--ease-drawer` for the menu and the flood, 160 ms for a press. Only transform, opacity and clip-path move. What follows the scroll is a CSS scroll timeline: the same
path both ways and nothing to replay after a reload. Browsers without it show the finished state. With reduced motion nothing travels; it changes by fading. Presses from the keyboard are never animated.
All hover styles live inside `@media (hover: hover) and (pointer: fine)`.

## Languages

English has the plain addresses, Swedish the same under `/sv`. Every page is made ahead for both (`app/[lang]`), and gets `lang` from its params. Facts come from `lib/data` (`{ en, sv }`), the words that belong to
the design from `lib/site/copy.ts` or a `copy` object at the top of the page's file. Swedish is written, not translated. Links are made with `to(lang, path)`.

## Ultrawide screens

From 11:5 and up (`min-aspect-ratio: 11/5`, higher than 520 px) the page is a column in the middle, 2.2 times as wide as the screen is high, and only the colours and films go on to the edges.

- `vw` in our css is a hundredth of that column (`postcss.config.mjs`), `svw` a hundredth of the real screen. On every other screen they are the same.
- `--rim` is the margin inside the column, `--over` what is left on each side of it, `--m` both together: the distance from the screen's edge to the text. Inside `.lead` and `.band`, which are the column, `--m` is `--rim`.
- Something that should run from edge to edge on a project page gets its line in `components/project/wide.css`.
- Look at a new page at 5120 x 1226 and 3440 x 1300 before it is done.
