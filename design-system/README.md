A day is five steps toward one light. Each win you log lights a step, the figure climbs, and the light behind the stair gets wider. At five, the whole screen turns gold. Build every screen so that picture does the talking.

## The five wins

| Win | Color | Symbol | Counts as |
| --- | --- | --- | --- |
| Physical | `win-physical` red | Helmet | Lift, run, box, 10k steps |
| Mental | `win-mental` blue | Owl | Read, language lesson, take a class |
| Spiritual | `win-spiritual` white | Altar flame | Pray, journal |
| Financial | `win-financial` silver | Hammer and anvil | Build a skill, work on the business, side hustle |
| Heart | `win-heart` pink | Heart and arrow | Call grandma, see your girlfriend, talk to a stranger, give a compliment |

The colors follow the castes in Red Rising: Reds labor, Blues navigate, Whites keep the faith, Silvers run the money, Pinks know the heart. One person holding all five becomes Gold.

Always list wins in this order in the dock and in charts. On the stair and in day marks, stack them in the order they were done, first win at the bottom. Two days with the same score should still look different.

## The theme is the state of the day

- **Climb** (`data-theme="climb"`) runs from zero to four wins. Oxblood ground, marble text, unlit stone in `coal`.
- **Gold** (`data-theme="gold"`) takes over at five. Gold ground, oxblood forms. All five win colors resolve to one.

Set the theme from the win count on the screen's root element. Never offer it as a light or dark setting. If someone can reach Gold without five wins, it means nothing.

## Color

- Keep `ground` flat and dominant. It should cover more than half of any screen.
- `ground-deep` is for sheets that rise over the ground. There is no lighter surface and there are no cards.
- `coal` means not done yet. Steps, slabs and empty days start as coal. Do not use it as a page background.
- A `win-*` color only ever means that win. Do not use one for buttons, links, warnings or decoration.
- `gold` only ever means a five-win day.
- Put `on-win` on any `win-*` fill. White on red and white on pink are too weak.
- Silver and white sit close together, so a win color never appears without its symbol, its step or its fixed place in the order.

## Light and stars

Two things glow: the slab behind the stair, and a lit step, which fades from its win color at the tread down into `coal`. Everything else is flat fill. No shadows, blurs, glass or gradient buttons.

Stars appear only inside the stone of the stair. The ground has none. That keeps space as something you climb into rather than wallpaper.

## Type

One typeface, Commissioner, drawn by the Greek designer Kostas Bartsokas. It has a flare axis that widens stroke ends like cut letters.

- `title` and `heading` use Commissioner Flare, with that axis at full.
- `body`, `label` and `small` use Commissioner, with it at zero.
- Sentence case everywhere. No all caps, no letterspaced labels above headings, no monospace.
- Left-align text. Numbers under pillars are the one thing that centers.

## Layout

- One idea per screen. Today is the stair and the dock. History is the month and the pillars.
- The dock runs edge to edge at the bottom, under the thumb.
- Screen margins are `space-4`. Leave `space-6` or more of empty ground around the stair.
- Corners are `radius-cut`, always. Divide with `seam` gaps or `line`, not boxes.
- One centered vertical axis: figure, stair and light share it. Nothing else crosses it.

## Symbols

Solid silhouettes on a 48px grid with details cut out of them, after Greek black-figure pottery. Unlit, the symbol is `stone` on `coal`. Done, it flips: the slab takes the win color and the symbol goes dark.

- Smallest size is 24px. No outline versions and no emoji.
- The five symbols are the whole set. For anything else use a word, or a day mark for history.
- In code use `Sigil`, which takes its color from the text. The SVG files under `assets/Sigils` are marble and only work on `ground`, `ground-deep` and `coal`.

## Ranks

Rank emblems are the only badges. There is one per rank, ten in all, drawn like the symbols: solid black-figure silhouettes on the 48px grid with details cut out.

- They appear in two places only: the status bar and the Hall.
- Earned, an emblem is `ink`. Not yet earned, it is a `coal` silhouette.
- A rank-up cuts the new emblem in over 1200ms. Nothing else happens.

## The figure

One small robed figure seen from behind, never larger than a fifth of the stair. No face, no name, no armor, no gestures. It is you, so it only moves when you log something.

## Motion

Motion answers a tap and then stops.

- The slab and step fill from the bottom in 480ms.
- The figure takes 800ms to reach the next step while the light widens over 900ms.
- The turn to gold takes 1200ms. That is the entire celebration: no confetti, badges or pop-ups.
- With Reduce Motion on, everything lands in its final place at once.

## Words

Use a word only where a picture can't do the job. Short, plain, second person.

- Buttons say what happens: "Log win", "Undo win".
- A deed is what you would tell a friend: "Run", "Call grandma". Not "Complete cardio session".
- An unfinished day gets no comment. The coal steps already say it.
- No quotes, pep talk, streak warnings or exclamation marks.
- The streak shows as a number. It looks cracked when it is on the line and has pips while it recharges. It never gets a text warning.

## Focus and touch

- Focus is a solid 3px ring in `focus`, 3px clear of the control. Inside dock slabs it is drawn inward in `focus-inset`.
- Phone targets are at least `target-min`. Day marks may go down to 40px.
- Every symbol-only button carries the win's name for screen readers. The stair reads out as "3 of 5 wins" with their names.

## Building with it

`components/bundle.js` is a plain script that needs React 18 (included under `components/lib`) and exposes `window.FiveWins`. Load `tokens.css` and `components/bundle.css` first.

Store a day as a list of win ids in the order they were done, such as `["mental", "physical", "heart"]`. The stair, the day mark and the month all read that one list. The theme is gold when its length is five.

The mood images under `assets/Mood` are references to look at. They are other people's artwork, so never place them in the app.
