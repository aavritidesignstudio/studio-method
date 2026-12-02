---
name: play-console
description: Operate Google Play Console for an app's release and compliance work - either by driving the owner's Chrome with Claude in Chrome or by guiding the owner screen by screen - covering production release, store listing and translations, Data safety, App content, countries, sign-in details and Managed publishing, ending in ONE review submission. Use when the user says "play console", "submit to Play", "production release", "send for review", "data safety", "app content", "managed publishing", "store listing in Play Console", "promote to production", "Play review".
---

# Play Console

Job: get an app's release and compliance changes into Google Play with one batched review submission under Managed publishing.
Owned elsewhere (link, do not repeat): `release-ritual` builds the AAB, checks permissions, does OTA and the release log; `store-listing-kit` makes listing text, screenshots and graphics. Rules used here live in `playbook` (console click paths, console drafts reviewed, real dates, ask before outward actions).
Details: `references/console-map.md` (URLs, click paths), `references/review-flow.md` (Managed publishing, restart, checklist), `references/data-safety.md`, `references/official-pages.md` (what was checked, when).

## 0. Ground rules
- Never type passwords. Never accept terms or change account/payment settings. The owner does those.
- Ask for an explicit yes, in that turn, before every Send for review, Restart review and Publish.
- Report exactly what was clicked or typed. Run `date "+%Y-%m-%d"` before writing any date.
- Google's help pages change; if the live console or a page contradicts these files, follow the console and say so.
- Placeholders below: `<n>` account index, `<devId>`, `<appId>`.

## 1. Pick the mode and get access
1. Ask: "Should I drive your Chrome, or guide you screen by screen?" Default to guiding if Chrome is not connected.
2. Drive mode: load the Chrome tools (see the `chrome-browser` skill), call `list_connected_browsers`. If several, ask which one; never pick. Claude in Chrome only controls tabs it opens itself, in the profile whose extension is connected: the owner's already-open Play tab in another profile is invisible. Open the console URL in a new tab.
3. The `/u/<n>/` in a console URL is the Google account index inside THAT profile and can be a different person elsewhere. If a page says "Create a developer account", you are in the wrong account: stop, do not try other indexes, ask the owner for the exact console URL or to connect the right profile. If the owner switches their Claude account mid-session, the browser link may need a session restart.
4. Get the app's console URL from the owner once; derive the rest from `references/console-map.md`.
5. Guide mode: give numbered click paths from the map, one screen at a time, and ask for a description or screenshot of each result.

## 2. Inventory what is pending
1. Read Publishing overview (`publishing`): what is under "Changes not yet sent", "in review", "ready to publish", and whether Managed publishing is on.
2. Read App content (`app-content/overview`), both tabs "Need attention" and "Actioned" (declarations with last-edited dates).
3. Write the batch list in chat: release, countries, listing, translations, Data safety, App content items. Everything goes in one submission (`references/review-flow.md`).

## 3. Prepare the content (in the repo first)
1. Listing text lives in the repo (`listing.json` or a STORE_LISTING doc from `store-listing-kit`); type from it, never improvise. Limits: name 30, short 80, full 4000.
2. A new language needs name, short AND full description in that language, drafted before adding it.
3. Data safety answers come from a code audit and the privacy policy, see `references/data-safety.md`. Anything newly sent to the app's own backend (crash reports, analytics) must be declared.
4. Selling into the EU/UK or India changes the privacy policy: see "Countries and privacy policy" in `references/review-flow.md`. Add countries only after the policy matches.

## 4. Do the console work
Order: Managed publishing on, App content items, store listing (+ translations), countries, release. Follow `references/console-map.md`.
- Release: upload the AAB from `release-ritual` into a production release, add release notes, then OPEN the draft (Releases tab, Edit release) -> Next -> Save, or it never reaches Publishing overview.
- Check API level / target SDK in the bundle row (Google requires the current target API level for new submissions; see `references/official-pages.md`).
- Long text: type from the repo file, then verify with the character counter, not the tool's timeout message.
- Checkbox dialogs (Data safety): re-screenshot before every click and verify after; layouts shift after each tick.

## 5. Pre-submit checklist (all must be true)
- Build checked (not debuggable, expected permissions) via `release-ritual`.
- Privacy policy and delete-account pages live and matching the app and Data safety.
- Data safety, Target audience, Sign-in details, Full-screen intent / special permission declarations, privacy policy URL all Actioned and consistent.
- Listing final in every language; AI asset declaration answered.
- Release saved and visible in Publishing overview; Managed publishing on.
- Status doc and release log lines drafted (real date).

## 6. Submit and publish
1. Show the owner the exact list of changes. Ask: "Send these for review now?" Click Send for review only after a yes.
2. If the console asks "Do you want to restart your review?", explain it cancels and restarts review and adds waiting time; ask; click only after a yes.
3. Pre-review quick checks can run up to about 15 minutes after submit; read the result.
4. When approved, changes wait under "Changes ready to publish". Tell the owner; Publish only after their yes (it goes live within minutes).
5. Record in the status doc and release log (`release-ritual` section 4): date, what was submitted, version code, outcome.

## What done means
One review submission contains every change; Managed publishing was on; the owner approved each Send/Restart/Publish; status doc and release log updated; the owner knows what the console still shows as pending.

## Ask the owner
Drive or guide? Which browser profile? The console URL. Which languages and countries? Any declaration only they can answer (target audience, content rating, grievance officer, controller address)? Yes before Send, Restart, Publish.
