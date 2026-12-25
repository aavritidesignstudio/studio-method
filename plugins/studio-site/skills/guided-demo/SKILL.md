---
name: guided-demo
description: After something is built (an app, a website, a local tool), build a guided, spoken demonstration inside it that onboards a new user, perform it live in the owner's browser, and record it as a tutorial video with captions. Use when the user says "make a demo", "guided tour", "onboarding tour", "tutorial video", "record a demonstration", "show me how it works end to end" or "walkthrough".
---

# Guided demo

Goal: a new person gets onto the product quickly, from a tour inside it and from a video of the same words.
Three results: **the tour** (in the product), **a live performance** (in the owner's browser), **the video**.

Depth: [tour-engine.md](references/tour-engine.md) · [script-writing.md](references/script-writing.md) ·
[recording.md](references/recording.md)

## 1. Look first, then ask (at most 3 questions, with a default for each)
Read the product: its pages, the main job, what can publish, pay or send. Then ask only what you could not learn:
1. **Who is the newcomer and what is the one job they should finish?** (default: the product's main job)
2. **A recorded voice (paid: show the price), or text only for now?** (default: text only, voice later)
3. **What should the video be for, and what size?** (default: onboarding, 1920x1080)

## 2. Check the screen is worth demonstrating
Measure for the main job: page heights in screens, number of controls, number of presses. Long pages, many presses or
scattered controls mean **say so and propose fixing the UI first**. Why: a tour does not repair a confusing screen,
and it must be recorded again after the fix.

## 3. Make a practice copy
The tour runs on made-up data that is wiped at each start, never on real data, and cannot publish, pay or send
(switched off in the server, not only hidden). Why: a newcomer presses anything, and so will you.

## 4. Write the script
Two parts, in this order. Introduction first, use case second:
1. **Look around**: what each place is for, about 90 seconds, plays by itself.
2. **One real job**, start to finish: the person presses the lit thing.

Short sentences, one idea each; say what to press by its exact label; no step over about 20 seconds. Show the script
to the owner before any voice is paid for. See script-writing.md.

## 5. Build the tour into the product
Steps are data (`say`, `title`, `page`, `at()`, `until()`); one small engine lights the target and shows and speaks
the same text, so it works muted. Controls: Back, Skip/Next, Pause voice, Sound off, Close, and a **Show me around**
button that restarts either part. Keyboard, reduced motion, phone layout. The card never covers the lit control.
See tour-engine.md for the step format and the pitfalls.

## 6. Voice (only after a yes to the price)
One file per sentence, named by a hash of the sentence, so only changed sentences are recorded again. Add a test that
fails when a step has no file. Transcribe each recording and compare the words with `say`: speech models skip and
swap words.

## 7. Perform it live
Ask for permission to drive the owner's own browser. Then:
- Keep that window in front: a hidden tab is throttled and may not play sound.
- Click the lit element with real clicks, let every sentence finish, say in one line in chat what is happening.
- Press decision buttons (approve, accept, delete) **only in the practice copy**.

## 8. Record the video
```
node <this skill>/scripts/record-demo.mjs <url> <steps.mjs> --out demo.mp4 --voice <voice dir> --project <repo>
```
It records from a separate hidden Chrome, silent on the speakers, with a drawn cursor, click ripple, typing at human
speed and captions (srt and vtt). Needs Google Chrome and Playwright in the project. Try it first on
`assets/sample/`. Options, the step list it takes, and the screen-recorder fallback: recording.md.

## 9. Check the video
- The printed report has no warnings: length, size, picture size, frames a second, sound peak.
- **Open every frame** in `<name>.frames/`: each shows its step's result, and no private data, tokens, emails or
  real customers are visible (the address bar is not recorded; the page is).
- Watch it once with sound: ask the owner, or say plainly that you only measured the sound and did not hear it.
- Keep the video and captions where the owner asked; do not commit large files unless asked.

## 10. Keep it true
Add a test that fails when a label or page the tour points at changes, or re-run the tour after UI changes.
Re-record only what changed. Note the product version shown in the video next to the file.

## Done means
- The practice copy starts clean; a test shows it cannot publish, pay or send.
- Both parts run from **Show me around**, muted and with sound, on desktop and phone widths.
- Performed once in the owner's browser; video, captions and poster exist; report clean; frames looked at.
- The product's README says how to start the tour; the owner knows where the video is and which version it shows.
- Anything not done (no voice yet, phone not checked, sound not heard) is said, not hidden.
