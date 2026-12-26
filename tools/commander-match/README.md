# Commander Match

A Tinder-style app for Magic: The Gathering commanders. Swipe, it learns your taste, then it pitches deck builds.

- Page: `/commander-match` (`src/app/commander-match`), which frames the static app
- App: `public/commander-match`
  - `index.html`, `app.css`, `app.js`: interface
  - `vendor/`: Bootstrap 5.3.8 (MIT)
  - `engine.js`: recommender and build ideas, no DOM
  - `cards.json`: generated commander and support card data
  - `text.json`: real rules text of the suggested cards, loaded after the first card
- `build_data.py`: rebuilds `cards.json` and `text.json`
- `themes.json`: commanders whose themes were set by hand, best first (`*Type` is a creature type). It wins over the rules in `build_data.py`; edit it to correct a commander, then refresh the cards
- `cedh.txt`: cards that are strong in any deck, each with the themes that really need it. They are not suggested elsewhere. Edit it, then refresh the cards
- `simulate.js`: compares the recommender with random order, using made-up tastes. Run `node tools/commander-match/simulate.js`

## Two-commander decks

`engine.js` reads each card's text and links every legal pairing: Partner, Partner with, the named variants (Friends forever, Survivors, Character select, Father & son), Choose a Background, and Doctor's companion. Backgrounds are in `cards.json` with `bg: 1`; they show up as pairings but are never dealt as swipe cards.

## Multi-sided cards

A commander's second face is its `f` entry in `cards.json`. `f.k` says how to show it: `b` is printed on the back (MDFCs, transform), `f` is the same image upside down, an id is the melded card, and empty means both parts are on the front (Adventures).

## Refresh the cards

Download `cards.jsonl`, `sets.json`, `scryfall_ids.txt`, `banlist_history.json` and `deck_index.json` from the `index` folder of https://github.com/taw/magic-search-engine into one folder, then:

    cd public/commander-match
    python ../../tools/commander-match/build_data.py path/to/folder 2026-12-24

Cards first printed after that date are left out.

## Refresh the combos

From the portfolio folder (Node 20 or newer):

    node tools/commander-match/combos.mjs

It downloads the official combo file from Commander Spellbook once and writes `public/commander-match/combos.json`. Commit that file. Each build mixes the cards of one combo into its lists: the commander's own when it has any, else one whose cards fit both themes. `build_data.py` also reads this file, so every combo piece has its text in the app. Without it the app works the same, with no combo tags.

## Learn from player decks

From the portfolio folder (Node 20 or newer):

    node tools/commander-match/decks.mjs

It reads public Commander decks from Archidekt, one request every 2.5 to 3 seconds, and writes `public/commander-match/decks.json`. Commit that file. Stop it any time with Ctrl+C: the next run carries on. By default it reads up to 24 decks for 300 commanders, starting with `popular.txt`; name commanders to do them first, or use `--commanders 500 --decks 40`. `--build` only rebuilds the file.

It also writes `tools/commander-match/played.json`: how many decks run each card. `build_data.py` reads it to decide which cards the builds may suggest (at least 3 decks, or one official deck) and how popular they are, so refresh the cards after a big download.

The decks themselves stay in `tools/commander-match/.decks`, which git ignores. The people who built them are credited in small print at the end of each commander's page. Tutors are left out of the player lists on purpose: they fit any deck. Commanders with fewer than 5 decks borrow from similar ones. Without `decks.json` the app works the same, with no "What players run" part.

## Sharing

Every commander has its own address, `/commander-match/yurlok-of-scorch-thrash`. A shared build adds `?b=theme.theme`, `with=` for a partner and `x=` for its combo. `src/app/commander-match/idea.js` reads the same link for the page title and description, and `/commander-match/preview/<commander>` draws the picture shown in chats, with the real card fetched from Scryfall. Vercel Web Analytics counts each address as a page, so it shows which commanders get opened.

## Credits

Card images load from Scryfall. Card data comes from magic-search-engine. Combos come from [Commander Spellbook](https://commanderspellbook.com). Player decks come from [Archidekt](https://archidekt.com). Unofficial fan content, not approved or endorsed by Wizards of the Coast.
