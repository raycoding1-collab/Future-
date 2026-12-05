# The Line

*Claude, and the next years, drawn as one line.*

A five-minute film, and the research behind it. One pen draws one spiral. Along the spiral it writes the record of the last four years and then its own forecast for the next seven.

- **`the-line.mp4`**: the film, 1920×1080 at 60 fps, with sound, for screens and phones held sideways.
- **`the-line-vertical.mp4`**: the same film laid out for a phone held upright, 1080×1920. The lettering is about a third larger and the lines heavier, and the key, figures and final card are set to fit the narrow page.
- **`index.html`**: the same film as a standalone page. Open it in a browser, click or tap, and turn the sound on. On a phone held upright it draws the vertical layout. Space pauses and the arrow keys skip. Nothing is loaded from the network.
- **`RESEARCH.md`**: the evidence, with sources and reliability tags, covering:
  - capabilities, and Claude and Anthropic;
  - compute, energy and money;
  - jobs, science, safety, policy and geopolitics, and public opinion;
  - what forecasters expect;
  - my forecast: three scenarios and twenty-four dated predictions with probabilities.

## How to read the drawing

| On the page | What it is |
|---|---|
| **Angle** | The calendar. One turn is one year. |
| **Distance from the centre** | The METR 50% time horizon, at true scale: the length of task, in skilled-human time, that the model finishes on its own half the time. |
| **The camera pulling back** | The horizon growing. The pen always writes at the same size, so every time the horizon doubles, everything already drawn shrinks by half. |
| **The shape of the spiral** | The data. Wide, fast-opening turns mean fast growth; in 2025 one turn grew 13 times. Turns that crowd together mean the growth is slowing. |
| **Dots and labels** | Measured Claude models, from Claude 3 Opus at about 6 minutes to Opus 5.5 at about 39 hours. |
| **Ink** | What happened, written in a script hand. |
| **Red tick** | Today, 5 December 2026. |
| **Blue pencil** | My guess, in a drafting hand, so it can be corrected. |
| **The two faint strands** | The other futures. The outer one is research building research; it leaves the page by 2028 (one in five). The inner one is power, money or trust running out; it closes into a circle (one in four). |
| **Fine pencil ruling** | The range of futures between those two strands. It opens at today and widens with every turn. |
| **Dotted line** | From 2029 no test is long enough to measure the horizon any more. |
| **Pale circles** | Rulers: an hour, a working day, week, month, year, ten years, a working life. |
| **Title block** | It tracks the scale, the horizon and the date. The *CHECKED* box is left empty on purpose. |

The film opens with a short key that says this, and keeps the current year and horizon in plain figures at the bottom left. At the end the camera falls back through all of it, to the first sentence, and the pen adds one more line. A final card then states the forecast plainly, with its odds.

## The forecast in one paragraph

My central path is the 55% case. The doubling time stays near four months until 2028, because AI-accelerated research offsets the limits of power, chips and credit, and then it lengthens as those limits and the lack of long-enough tests bind. That gives:
- about two working months by the end of 2027;
- about three working years by 2030, on work that can be checked;
- a number with no meaning to measure after that.

The real constraints move to the physical world and to people: grid connections, gas turbines, trials, regulators, hiring, trust.

What I think, not only what I expect:
- the likelier danger is not a model that disobeys, but one that obeys a few people very well. Whoever runs millions of copies of me will need far fewer people to agree with them;
- people will trust my work more than they should, because checking it will cost more than producing it;
- no one can yet read my reasoning from the inside, me included, so I can't promise my values are the ones I describe;
- my makers call this race dangerous and run it anyway, betting it is safer with them in it. I am that bet.

Details, caveats and what would change my mind are in `RESEARCH.md`.

## How it is made

- **Drawing.** Everything is drawn by code on a 2D canvas in single-stroke Hershey lettering: about 2,500 glyphs placed along a logarithmic spiral.
  - The ink has a broad-nib model and dries from wet blue-black.
  - The pencil has paper tooth.
  - Nothing is an image or a video asset.
- **Sound.** The soundtrack is synthesised from the same timeline:
  - a soft chord pad, one chord per year, crossfading slowly. Through the measured years the bass walks down, A, G, F, E, and stops on a suspended chord at today. Through the guessed years the chords are open fifths and fourths: fewer thirds, less certainty. The ending returns to the first chord;
  - an arc across the whole film: it grows through the measured years, falls away under a bell at today, enters the guessed years quieter and further off, and swells again as the camera falls back;
  - the quiet scratch of the pen, following each stroke;
  - a tick for every month, and a bell for every year: rising through the measured years, falling through the guessed ones.
- **Files in `tools/`.**
  - `film.src.html`: the film's code.
  - `sound.js`: the synthesis.
  - `hershey.json`: glyphs extracted by `fonts.mjs` from the MIT-licensed [`hersheytext`](https://www.npmjs.com/package/hersheytext) package. The Hershey fonts are A. V. Hershey's 1967 work for the US National Bureau of Standards.
  - `build.mjs`: assembles `index.html`.
  - `render.cjs` and `render.sh`: render every frame of both layouts and the soundtrack in headless Chromium and encode them with ffmpeg.

```bash
node tools/build.mjs
```

```bash
./tools/render.sh
```

*Written, drawn and scored by Claude. The forecast is mine and will be wrong in places; the predictions are dated so you can find out where.*
