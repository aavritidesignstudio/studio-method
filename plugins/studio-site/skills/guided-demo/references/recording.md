# Recording the video

## Method
`scripts/record-demo.mjs` opens the page in a hidden Chrome, captures that tab with its sound through
`MediaRecorder` (H.264 + AAC, mp4) from a second tab, and performs the steps itself.
- **Google Chrome**, not Playwright's bundled Chromium, which has no H.264.
- **Silent on the speakers by default** (`suppressLocalAudioPlayback`): the sound goes into the file only, and the
  script stops if Chrome will not honour that. `--aloud` plays it too. A page that autoplays sound on load can still
  be heard for the moment before capture starts.
- `--mute-audio` (a headless default) is removed, or the file has no sound.
- The real pointer is not captured, so a cursor is drawn in the page: 400-700 ms eased glide, a press ripple, typing
  at human speed, a short hold after each result.
- A still page sends no new frames; an unseen repainting dot keeps the rate steady.
- Chunks are written to disk as they arrive, so long videos do not fill memory.
- A fresh browser profile: no saved sign-ins, extensions, notifications or other windows can appear. Sign in with a
  practice link or a demo account, never the owner's.

## Run
```
node record-demo.mjs <url-or-html-file> <steps.mjs|steps.json> [--out demo.mp4] [--size 1920x1080]
     [--scale 1.25] [--voice <dir>] [--project <dir with playwright>] [--aloud]
```
`--scale` makes the page bigger inside the same picture, so small app text can be read: 1.25 films a
1536x864 page as a sharp 1920x1080 picture, 1.5 a 1280x720 one. Use one of these two: 1.3333 comes out 2 pixels short.
Never enlarge with an emulated device scale instead: that once gave a full-length film of garbage with good numbers.

Try the sample first (tones instead of speech, about 20 s):
```
node record-demo.mjs ../assets/sample/index.html ../assets/sample/steps.mjs --out <temp>/sample.mp4 --project <repo>
```

## The step list
An array (default export of an `.mjs`, or a `.json`). All fields are optional.
| Field | Meaning |
|---|---|
| `say`, `title` | Caption text; `say` also picks the voice file in `--voice` (same hash as the tour) |
| `audio` | A sound file for this step, relative to the steps file |
| `goto` | Address to open first, relative to the current one |
| `at` | Playwright selector (`#save`, `text=Add plant`) the cursor glides to |
| `click`, `type`, `press` | Press `at`; type this text into `at`; press a key |
| `drag` | `[dx, dy]`: hold `at` and move it by that many page pixels |
| `do` | `.mjs` only: `async (page) => {}` for anything else, run after the press |
| `waitFor` | Selector that shows the result (up to `timeout` ms, default 120000) |
| `cut` | `true`: leave the waiting out of the video |
| `hold` | Milliseconds to stay after the result (default 800) |

The voice finishes before the press. A step with `say` and no sound file waits about as long as reading it takes.
An `.mjs` file may also export `setup(page)`: it runs before filming (sign in, close a welcome card).

**Filming a tour that is built into the product** (the lit part and the card then work as captions): start it without
sound in `setup`, build the steps from the tour's own list, let the recorder play the voice files, and move on with
`do` (press the tour's Next) or `waitFor` (the next step's title). Walk the whole tour once in a hidden, muted Chrome
before filming: it finds broken steps in a minute. To show the product without the tour card, record the product directly.

## Output
`demo.mp4`, `demo.srt`, `demo.vtt`, `demo.poster.png`, `demo.frames/step-NN.png`, and a JSON report. Exit code 1
means a warning or a failed step; a failed run leaves an earlier video in place.

Short cuts per step: run again with a shorter step list, or cut at the caption times in any video editor.
Speed up a long wait with `cut`, or in an editor.

## Checks
| Check | Good |
|---|---|
| Length | about the script's length (2.5 words a second, plus presses) |
| Picture size | exactly what was asked |
| Frames a second | 25-30; under 15 looks broken |
| Sound peak | above 0.02 when there is a voice |
| `unlikeThePage` | near 0 for each step; over 0.5 the film is damaged (a playing video or a fade gives a little) |
| Frames | each step's result visible; nothing private anywhere |
| Sound by ear | a person listens once; a peak does not prove the words are right |

## Fallback: a screen recorder (OBS and others)
Use it only when tab capture cannot show the thing (a desktop app, a file dialog, the browser's own frame). It takes
over the screen and can catch notifications and private windows: ask first, turn on do-not-disturb, close other
windows, record one window rather than the whole screen, and check the result frame by frame. The script's report
and captions do not apply to it.
