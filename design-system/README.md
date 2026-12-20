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
- `ground-deep` is for sheets that rise over the ground. There is no lighter surface and there are no cards. The one exception is the Gold pop-up (see Motion).
- The deed sheet and the Settings deed panel are filled with their win's colour, with everything on them in `on-win`. Dividers and underlines use `on-win` at reduced strength, but an underline must stay visible. A chosen deed flips to `coal` with text in the win colour. On a Gold day the sheet is oxblood with gold text.
- `coal` means not done yet. Steps, slabs and empty days start as coal. Do not use it as a page background.
- A `win-*` color only ever means that win. Do not use one for buttons, links, warnings or decoration.
- `gold` only ever means a five-win day.
- Put `on-win` on any `win-*` fill. White on red and white on pink are too weak.
- Silver and white sit close together, so a win color never appears without its symbol, its step or its fixed place in the order.

## Light and stars

Two things glow: the slab behind the stair, and a lit step, which fades from its win color at the tread down into `coal`. Everything else is flat fill. No shadows, blurs, glass or gradient buttons. The one addition is the flying XP gain, which may carry a flat 2px outline in `ground` so it stays legible over the stair. It is an outline, not a shadow or blur.

The beam breathes: every 3s it brightens and widens slightly, and soft bands of paler light rise up it. This is the one motion that never stops. Reduce Motion turns it off.

Stars appear only inside the stone of the stair. The ground has none. That keeps space as something you climb into rather than wallpaper.

## Type

One typeface, Commissioner, drawn by the Greek designer Kostas Bartsokas. It has a flare axis that widens stroke ends like cut letters.

- `title` and `heading` use Commissioner Flare, with that axis at full.
- `body`, `label` and `small` use Commissioner, with it at zero.
- Sentence case everywhere. No all caps, no letterspaced labels above headings, no monospace.
- Left-align text. Three things center: numbers under pillars, day numbers under day marks in Month, and tab names in their tab.

## Layout

- One idea per screen. Today is the stair and the dock. History has three tabs: Hall (your rank, the ten figure looks, records), Month (the month with its pillars under it), and Trends.
- The dock runs edge to edge at the bottom, under the thumb.
- Screen margins are `space-4`. Leave `space-6` or more of empty ground around the stair.
- Corners are `radius-cut`, always. Divide with `seam` gaps or `line`, not boxes.
- One centered vertical axis: figure, stair and light share it. Nothing else crosses it, except the XP gain in flight (see Motion).

## Symbols

Solid silhouettes on a 48px grid with details cut out of them, after Greek black-figure pottery. Unlit, a dock slab stays `coal` and its symbol takes the win color. Done, it flips: the slab takes the win color and the symbol goes dark. Coal still means not done.

- Smallest size is 24px. No outline versions and no emoji.
- The app icon is the Olympian look as a headshot: the star, halo, head and upper cloak in `ink` with grain, on `ground`, drawn by the app's own figure code. It replaces the stair in `assets/Mark/app-icon.svg` as the Home Screen icon (Regi's call, 20 Dec 2026). The maskable icon frames the same headshot with more room, so Android's crop keeps it whole.
- The five symbols are the whole set, plus two icons drawn the same way: a solid block arrow for back (and month navigation), and an 8-tooth cog with its centre cut out for settings. For anything else use a word, or a day mark for history.
- In code use `Sigil`, which takes its color from the text. The SVG files under `assets/Sigils` are marble and only work on `ground`, `ground-deep` and `coal`.

## Ranks

Rank emblems are the only badges. There is one per rank, ten in all, drawn like the symbols: solid black-figure silhouettes on the 48px grid with details cut out.

- They appear in the status bar, the Gold pop-up and the Hall.
- Rank names are fixed: Mortal, Initiate, Hoplite, Champion, Hero, Legend, Demigod, Titan, Ascendant, Olympian. They can't be edited.
- Earned, an emblem is `ink`. Not yet earned, it is a `coal` silhouette.
- A rank-up cuts the new emblem in over 1200ms and the figure takes the new rank's look, together, when the climb that earned it ends. On a fifth win that is when the Gold push-in ends. Nothing else happens.
- Records in the Hall are numbers (longest streak, Gold days, best month), not badges. They count wins only.

## The figure

One small robed figure seen from behind. Its body is never larger than a fifth of the stair; at high ranks its cloak and halo may grow past that. In the Gold view the figure is drawn about 2× its step-5 size and this rule is lifted. No face and no name. It is you, so it only climbs when you log something.

Its look grows with your rank, from a plain cape at Mortal to armour, a spear, crowns and halos up to Olympian. Every look is `ink` with details cut through to the ground, never a win color or gold. The figure alone carries a worn grain; the stair, slabs and ground stay flat. A halo may overlap the beam on the centre axis. Each look appears in the Hall, but you only see them: the figure always wears the current rank's look.

## Motion

Motion answers a tap and then stops.

- The slab and step fill from the bottom in 480ms.
- The figure climbs to the next step in 2.8s, a full climb (drive, leap, catch, pull-up, rise), while the light widens over 900ms. The step lights at the tap; logging never waits for the figure.
- After a win, a "+10" lifts off the slab and flies into the XP bar, and the XP number counts up. The fifth win shows one number, the win plus the Gold bonus.
- On a Gold day the stair pushes in on the top step over 1.2s, once the figure has climbed to step 5, and stays in for the day. Steps 1–4 fade out and the top step's front face runs down to the bottom, so it stands as a plinth. A tap still logs at once during the push-in.
- Queued climbs play in about 1s each. The first climb stays 2.8s.
- The turn to gold takes 1200ms. When the figure reaches the top, one pop-up opens, once a day: the Gold streak count, this week's day marks, and how far the next rank is. It is a centred `ground-deep` panel over a light scrim, with no praise words, and it closes with "Close". If today's wins reached a new rank, it also carries one rank line under the divider. On a fifth-win rank-up it waits for the 1200ms emblem cut, which starts after the push-in. It is the only pop-up: no confetti or badges.
- With Reduce Motion on, everything lands in its final place at once.

## Words

Use a word only where a picture can't do the job. Short, plain, second person. The XP number under the bar ("340 / 535") is one that earns its place: the bar alone can't show a 10 XP gain.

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

The app draws `Ascent`, `WinDock`, `DeedSheet` and `Month` itself (in `src/ui/`), so the bundle's versions of those four no longer show how they look; this README does. `Sigil`, `DayMark`, `Pillars`, `Button` and `Field` still come from the bundle.

Store a day as a list of win ids in the order they were done, such as `["mental", "physical", "heart"]`. The stair, the day mark and the month all read that one list. The theme is gold when its length is five.

The mood images under `assets/Mood` are references to look at. They are other people's artwork, so never place them in the app.
