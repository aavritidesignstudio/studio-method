# The tour engine

A tour is one list of steps (data) and one small engine, about 200 lines of plain JavaScript. Write it in the
product's own stack; use a tour library only if the project already has one.

## Step format
```js
export const STEPS = [
  { id: 'welcome', part: 'Look around', title: 'Welcome',
    say: 'Welcome to the plant diary. This is a practice copy, so press anything.' },
  { id: 'list', part: 'Look around', title: 'Your plants', page: '#/plants',
    at: () => document.querySelector('#plant-list'),
    say: 'Your plants are listed here.' },
  { id: 'add', part: 'Add a plant', title: 'Add one',
    at: () => document.querySelector('#add'),
    until: () => document.querySelector('#plant-list li'),
    say: 'Now press Add plant.' },
];
```
| Field | Meaning |
|---|---|
| `say` | Shown on the card and spoken. One text for both, so muted and spoken never differ. |
| `title`, `part` | Card heading; `part` drives the counter ("Look around · 2 of 8") and the restart menu |
| `page` | Where the step happens; the engine goes there itself |
| `at()` | What to light. A function, so it can change while the step runs (field, then Save, then Confirm) |
| `until()` | What the person must do. With it the step waits; without it the step moves on about 0.9 s after the voice ends |

## How the engine behaves
- Poll `at()` and `until()` about five times a second. Redraws replace elements, so never keep an element from an
  earlier tick as the truth.
- Put the light and the card outside the part of the page that redraws. The light ignores the pointer
  (`pointer-events: none`), so it never blocks the click it asks for.
- Move on only when `until()` changes from false to true. Otherwise Back jumps straight forward again.
- Scroll a new target fully into view once; do not fight a person who then scrolls away.
- Place the card in a corner that does not cover the lit part; on phones, top or bottom.
- A missing or refused voice file only means the step waits for Next. Never stall the tour.
- Stop the voice when any video or audio on the page plays, so they do not talk over each other.
- Browsers play sound only after a click: start with **Start with voice** and **Start without sound**.
- Escape closes and returns focus to **Show me around**; announce the step text (`aria-live="polite"`); no smooth
  motion when reduced motion is asked.

## Voice files
`<first 16 hex of SHA-256(say)>.m4a` (mono AAC around 64 kbit/s is enough). The browser computes the same hash, so
there is no index file to keep in step.
- A recording script lists what is missing, shows the count and price, and records only with an explicit `--yes`.
  It deletes files no step uses any more.
- A test checks every step has its file. If the server serves them, serve only names of that exact shape, to the
  same signed-in people as the rest.
- Transcribe each file and compare the words.

## The practice copy
A separate workspace, database or folder with made-up content, wiped at each start, on its own port. The command that
wipes may only ever delete that one place. Starting it while it already runs opens it and wipes nothing. Show
"Practice copy" on screen. Publishing, paying and sending are refused by the server in this copy.

## Pitfalls
- A light around something that redraws (a progress bar, a list being refreshed) flickers or disappears: light its
  stable parent, and look at it while it works, not only before and after.
- A target that is below the fold on a small laptop: test at 1280x720 too.
- A selector built on styling classes breaks silently. Use ids, roles or visible labels, and test that each step's
  target exists in the practice copy.
- "Press Save" when the button says "Save changes": the test or a read-through against the screen catches it.
