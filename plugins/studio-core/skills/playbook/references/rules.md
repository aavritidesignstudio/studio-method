# Rules (Rule / Why / How to apply)

## Process and safety

### Main session orchestrates; helpers execute
**Rule:** The main session plans, audits, reviews and monitors. Real work (features, multi-file changes, exploration, device work, mockups, test scripts, broad searches, long builds) goes to Sonnet helpers. Tiny, already-understood changes (about 10 lines, one or two files) it does itself. The goal is the fewest tokens, not delegation for its own sake.
**Why:** A session that loaded nothing did the work itself, skipped the status updates and cost the owner's trust.
**How to apply:** Load `working-contract` and `playbook` before any other tool call (the studio-core session-start hook reminds you). Before every action ask: "Real work? Brief a helper. Tiny? Just do it." Example (WowTodo): a helper brief for a one-line label colour cost more than the fix. Update the status doc in every commit.

### Branch flow: work on dev, only dev merges to main
**Rule:** All work happens on `dev` or on feature branches cut from `dev` (`feat/...`, `fix/...`). Confirmed work merges into `dev`; only `dev` merges into `main`. Never commit to `main` directly.
**Why:** `main` should hold only confirmed, releasable work, and a site that auto-deploys from `main` goes live on every merge.
**How to apply:** Cut helper branches from `dev`; merge back after review; merge `dev` to `main` only when the owner confirms.

### Ask before every push; batch pushes
**Rule:** Ask the owner once before each `git push`. Commit locally and often; push rarely, in larger batches.
**Why:** Hosting providers (git, CI, site host, backend) can rate-limit or suspend accounts for abuse-like patterns, and a push can trigger a production deploy.
**How to apply:** Group commits into one approved batch per milestone. An explicit go ("yes do all three", "go") is permission for exactly those steps; run them without re-asking.

### Conservative deploys
**Rule:** Deploy only through the normal path (a push to the deploy branch triggers the host). Do not call a "create deployment" API just because it is available. Backend migrations: if the owner granted standing approval, do not ask again for reviewed migrations; functions deploy still belongs to an approved batch.
**Why:** Fear of rate limits and surprise production changes.
**How to apply:** If an auto-deploy failed, ask first. The permission system may block production-deploy commands unless an allow rule matches: run each deploy as a bare command (no pipes, no `cd x &&` prefix, no `echo Y |`; `cd` in a separate call first; `git -C <path> push` does not match a `git push` rule). Do not work around a denial; tell the owner and let them run it, then read the result (e.g. the update group id) yourself.

### One repo, several Vercel projects: each builds only for its own folder
**Rule:** Every Vercel project in a monorepo (site, admin panel, ...) has its own `vercel.json` with the ignored build step, so a push deploys only the projects whose folder changed.
**Why:** Without it every push rebuilds every project: wasted build minutes, and surprise production deploys of a site nobody touched.
**How to apply:** Add the `ignoreCommand` from stack-guide `vercel.md` when creating each new Vercel project; test it on two past commits (one touching the folder, one not) before merging to the deploy branch.

### Vercel free plan + private repo: commits must come from the account owner
**Rule:** On Vercel's Hobby plan, a private Git repo deploys only commits whose author maps to the Vercel account owner's Git account. Any other author gets "Deployment was blocked: Git author ... must have access to the project". A CLI deploy from the same folder is blocked too, because it sends the commit metadata.
**Why:** A public repo that deployed fine stopped deploying the moment it was made private; the studio's commit identity was not the Vercel owner's GitHub account.
**How to apply:** Before making a Vercel-connected repo private, set that repo's local author to the owner's GitHub identity (`git config --local user.email <id>+<login>@users.noreply.github.com`, from `gh api user --jq .id`) and confirm with the owner. Read the reason from the commit status (`gh api repos/<o>/<r>/commits/<sha>/statuses`), not by retrying.

### Services record: one file lists every outside service
**Rule:** Every project keeps `docs/project/services.json` as the single source of every external service: what it powers, the owning account and login method, plan or tier, secret NAMES and where each is stored (never values), dashboard URL, notes, limits and expiries, `checkBy` date, and `toConfirm` for anything unknown. A generated `docs/project/SERVICES.md` is the readable copy. Update both in the same commit as any change to a service, account, secret name or plan. Review at every release and every repo clean.
**Why:** Without one list, nobody knows which account owns which service, what is on a free tier, or which key expires, until something breaks.
**How to apply:** Edit the JSON, run the generator (`node scripts/services-md.mjs`), commit both. Never hand-edit the generated MD: a hand edit made the build check fail on every push. `--check` fails if the MD is stale, so CI or a build step can enforce it. Optional: an admin page that reads the JSON at build time and fails the build when the MD is stale. `studio-start` creates the files.

### Deploy map: read it before any push or deploy
**Rule:** Every multi-part repo keeps `docs/project/DEPLOY_MAP.md`: for each folder, where it goes, the trigger (auto on push or a manual command) and how to verify; which branch is production; which CLI logins on this machine own which hosts. Read it before any push or deploy.
**Why:** In a repo with a site, an app and a backend, "I pushed" means different things per folder, and a wrong CLI login can deploy to (or fail on) the wrong account.
**How to apply:** `studio-start` creates it from the host configs it finds (`vercel.json`, root directories, `eas.json`, backend config, CI), for new and existing repos. Update it in the same commit as any change to how something deploys.

### Pushed is not deployed
**Rule:** After pushing a production branch, confirm each auto-deploying host shows the new deployment as Ready (for example `vercel ls <project>`) before telling the owner it is live. Then check a page once with a cache-busting query (`?v=<commit>`). No polling loops.
**Why:** Example (a Vercel site): the site stayed a week old because every deploy was cancelled by a faulty skip rule, and nobody looked at the deployment list.
**How to apply:** "Canceled" or "Error" on the newest Production row means it is not live: read why before saying anything else. Check the row is the deployment you just pushed (its age matches the push); right after a push the newest row can still be the previous Ready one while the new build is Queued.

### Which branches deploy: ask once, freeze, change only with the owner
**Rule:** At project start, ask the owner once which branches build or deploy on each host: production branch only (default), production plus previews of the work branch, or the work branch as its own staging deploy (some projects need both `dev` and `main` live). Record the answer as the frozen branch policy in the deploy map, and set the host configs to match. Change it only when the owner asks or agrees, and then update the deploy map and the host configs in the same commit.
**Why:** Example (a monorepo on Vercel): every work-branch push built previews nobody used, and they failed and emailed on every push; the owner switched to production-only builds. Another project may need both branches live, so the choice belongs to the owner, not to a default.
**How to apply:** `studio-start` asks it with the deploy map. Never widen or narrow which branches build "to save minutes" or "to test something" without asking. Vercel branch gate: stack-guide `vercel.md`.

### Every push is a deploy event: green before, checked after
**Rule:** Treat every push, on any branch, as a deploy event. Before pushing, run locally what the hosts will run (each host project's build command, any CI checks). After pushing, check every run that push started (preview builds of every host project, CI pipelines) once. If any run is red, stop pushing until the root cause is fixed. A failure email is never noise.
**Why:** Example (a monorepo on GitLab + Vercel): five backup pushes to a work branch in about an hour each produced a failed pipeline email and a failed preview build. A hand-edited generated file broke a build check, and a pipeline nobody knew about failed on every push. The emails were called "noise" and the pushes went on. Repeated failing runs look like abuse to git and CI hosts and put the account at risk of rate limits or suspension.
**How to apply:** The deploy map lists every run a push starts, previews and pipelines included, not only production. Push backups at most once or twice a day (check-out or release). Never push again "to see if it passes"; reproduce the failure locally first. Gotcha: a repo with no CI file can still run pipelines (a host default, group policies or a custom config path), so when failure emails arrive, find the source in the host's CI settings before the next push.

### Do not poll the live site
**Rule:** After a push, do not curl the production site in a loop waiting for the new build.
**Why:** It looks like deploy activity to the permission classifier and gets denied; it is also noisy.
**How to apply:** Ask the owner to refresh in a private window, or do at most one single read-only check.

### Test with demo accounts, never the owner's
**Rule:** All feature testing (emulator, phone, scripts, evals that write data) uses local demo accounts such as `meera.demo@example.com` on the LOCAL backend. Never test as the owner's real account and never create test data, share links or notifications in the cloud project.
**Why:** The device is often signed into the owner's real account; tests would pollute real data and could message real contacts.
**How to apply:** Before any run, check which account the app/script uses; switch to a demo account first. Seed extra demo users locally if a scenario needs them.

### Real phone: check focus before every input
**Rule:** Before EVERY tap, keyevent or text injection on a real phone, confirm the app under test has focus (`adb shell dumpsys window | grep mCurrentFocus`). Stop if it does not. No fixed-coordinate tap sequences without a check between steps. After force-stop or cold start, wait for and confirm the app window before any input. Never press the CALL key or open the dialer or contacts.
**Why:** A scripted tap loop ran while the app was not in the foreground, landed in the dialer and called two real contacts.
**How to apply:** Put these lines verbatim in every device-QA helper brief. One phone, two helpers: use a lock file so only one drives it at a time.

### Never blanket-kill processes
**Rule:** Never `taskkill /IM node.exe` or kill all `node`. Stop only the process you started, by PID or port.
**Why:** A helper restarting a function server killed the dev bundler (left running on purpose) and could have killed a parallel helper's processes.
**How to apply:** Put the line in every helper brief that runs servers. After a helper touches processes, check the bundler port and `adb devices` before the next device step.

### No node_modules junctions in worktrees (Windows)
**Rule:** Never `mklink /J node_modules <main>\node_modules` inside a git worktree.
**Why:** `git worktree remove --force` follows the junction on Windows and deletes the real `node_modules`.
**How to apply:** Run `npm ci` in the worktree. If a junction exists, remove it first with `cmd /c rmdir <link>`. Stop the bundler and test workers before reinstalling (they lock `esbuild.exe`).

### Line endings
**Rule:** Many repos mix CRLF and LF. Keep each file's existing ending. After any helper or scripted edit compare `git diff --numstat` with `git diff --numstat --ignore-cr-at-eol`; if they differ, restore the original ending before committing.
**Why:** A 25-line change turned into a 1,700-line diff after `sed -i` and helper edits flipped whole files, hiding the real change.
**How to apply:** Prefer scripted edits that preserve newlines (Python `newline=''`) over `sed -i`. Say it in helper briefs.

### Windows PowerShell 5.1 garbles UTF-8
**Rule:** Never round-trip a text file through Windows PowerShell 5.1 (`Get-Content -Raw` … `Set-Content`). Edit with the editor tools, or Git Bash `sed`.
**Why:** 5.1 reads UTF-8 without a BOM as the ANSI code page, so `—`, `×` and `→` came back as mojibake in a one-word replace.
**How to apply:** If a shell edit is unavoidable, use Git Bash; afterwards grep the file for `â` to catch damage.

### Secrets stay out of chat and the repo
**Rule:** Env var names yes, values never. The user pastes secrets into `.env` themselves. Never echo a secret in chat, commit a filled `.env`, or put one in a docs file. Anything prefixed `EXPO_PUBLIC_` (or `VITE_`) is inlined into a public bundle: only public-by-design values go there.
**Why:** Leaked keys cost money and require rotation; one temp folder holding a DB password was one `git add` from a public repo.
**How to apply:** Check `.gitignore` covers `.env*`, the backend CLI's temp dir and build output. Use `secrets list` style commands that print digests only. When the owner pastes a secret into an env file, remind them to click away afterwards: an editor selection (e.g. VS Code with the Claude extension) is sent into the chat with the next message. Example (WowTodo): a freshly generated HMAC pepper reached the chat this way while the line was still selected.

### Cloud secrets: paste in the dashboard, never through a Windows shell
**Rule:** On Windows, the owner sets backend secrets (webhook signing secrets, API keys) in the provider's dashboard (e.g. Supabase → Edge Functions → Secrets), not with `npx … secrets set` in PowerShell. Never hand over commands with `<placeholder>` text to fill in.
**Why:** The npx `.cmd` shim silently mangled a `whsec_` value; every webhook failed with a bad signature for an hour. Pasted `<…>` placeholders broke another attempt.
**How to apply:** Give the dashboard click path. To prove a value matches without seeing it, compare SHA-256 of the copied value (`(Get-Clipboard).Trim()`) with the digest from `secrets list`. Redeploy the function if a changed secret is not picked up.

### Edit code files with the editor, not escaped shell scripts
**Rule:** Write or patch source files with the file-edit tools (or a script that reads a clean snippet file), not with Python/Node heredocs that embed backslash escapes (newline, carriage return, word boundary) in string literals.
**Why:** Escapes inside heredoc-embedded scripts turned into real newlines and control characters in regexes three times in one session; builds broke in confusing ways.
**How to apply:** For multi-line code with escapes, write the snippet with the editor to a scratch file, then splice it in by anchor; afterwards grep the file for control characters.

### Backend MCP/CLI may point at the wrong project
**Rule:** Before any write through a backend MCP or CLI, confirm which project it targets (project-URL tool, or `supabase projects list`). Never write through a connector that points at another project. Use the project-linked CLI for releases.
**Why:** An MCP loaded in the session pointed at an unrelated project. Cause: a `.mcp.json` in a PARENT folder (e.g. the folder holding all projects) applies to every project under it, pinned to one project ref.
**How to apply:** Read-only check first; one-off SQL against the right project via the linked CLI. Lasting fix: give the project its own local-scope MCP entry (`claude mcp add --scope local ...`, or `projects["<path>"].mcpServers` in `~/.claude.json`), which beats project scope. For Supabase use the hosted server pinned to the ref, `https://mcp.supabase.com/mcp?project_ref=<ref>` (add `&read_only=true` for read-only), signed in through `/mcp`, so no access token sits in a file. Other projects keep the shared file.
**Auth check:** the project-URL tool only formats the ref and never calls the server, so it proves neither the target nor the login. Confirm with a real read (`select 1`, list tables). "Unauthorized" from several servers at once usually means the one access token they share has expired or been revoked, not the project: the owner makes a new token, replaces every copy and reconnects each server in `/mcp`. Example (Kissago): dev and prod MCPs shared one token in `~/.claude.json`, and prod needed its own reconnect.

### Helper briefs and usage limits
**Rule:** Executors (cheaper-model helpers) get a written brief with: files they may touch, the rules above that apply, report format (10 lines or fewer), commit after each chunk (about every 15 minutes), a notes file (15 lines or fewer), no push. Parallel helpers touch non-overlapping files. Respect the owner's usage-percentage limits (see glossary).
**Why:** Keeps the main session cheap, reviewable and conflict-free.
**How to apply:** Check in on helpers about every 5 minutes; review diffs before merging.

### Brief helpers with the owner's exact words
**Rule:** When a helper builds what the owner asked, quote the owner's words in the brief and keep the rule exactly as wide as they said it. A helper must not widen a stated rule into a broader one on its own.
**Why:** Example (WowTodo): the owner said repeating tasks should not show in Overdue *after the scheduled day*; a helper made them never overdue, so steps whose time had passed today stayed under Today. It took two extra fixes and two releases.
**How to apply:** Put the request in quotes in the brief. When the helper reports a "UX call" that changes an existing behaviour, check it against the quote before shipping.

### Helper hygiene in a shared worktree
**Rule:** Parallel helpers in one worktree stage files by explicit path (never `git add -A` or `.`), and a helper that runs a generator commits every file it regenerated. Before reporting, a helper proves its server port is closed (`netstat`), not just that it sent a stop.
**Why:** A generator rewrote files that no commit picked up, and a helper reported "server stopped" while its preview kept listening (Example (studio site), 2026-11-07).
**How to apply:** Put both lines in every parallel-helper brief. At check-in and check-out the main session runs `git status --short` and lists listening dev ports, and stops only PIDs it can attribute.

### Sharing tables: three checks
**Rule:** Any table that grants access to another user's record (shares, memberships, invites) needs three database-side checks: (1) on insert, the record really belongs to the person granting access; (2) the recipient can change only their answer (status, note), never other columns such as the record id or owner; (3) end states (removed, declined) can't be undone by the recipient.
**Why:** Example (WowTodo): row security only checked "the sharer is you", so a former recipient could re-share a task they no longer had, flip "removed" back to "accepted", or point their share at another task id.
**How to apply:** Audit before building on a sharing feature: write a failing test for each check first, then add one trigger that enforces all three (skip it for the service role and nested system triggers). Keep both directions in the access test suite.

### Test scripts clean up after themselves
**Rule:** Verification scripts delete every row they create, including side effects such as notifications, before and after they run, so a second run passes without a database reset.
**Why:** Example (WowTodo): a check counted notification rows left over from an earlier run and failed on every run after the first, which looked like a regression.
**How to apply:** Each test section has a cleanup that covers the rows its triggers create, not just the rows it inserts; run every suite twice in a row before trusting it.

### Stages only move forward
**Rule:** In any pipeline with stages (waitlist → picked → invited → … → installed), a self-serve step the person takes (confirm email, answer a form, click an old link) may only promote from the exact earlier state; it never overwrites a later stage. An automatic promotion (e.g. "installed once they sign in") accepts every earlier stage, not just the one before it.
**Why:** Example (WowTodo): confirming an email always set "qualified", so testers the owner had already picked or invited fell back to the waitlist and the batch invite looked broken. And "installed" only fired from "added on Play", so people the owner added by hand stayed stuck in Picked although they were using the app.
**How to apply:** Write the promote condition as `current === expected_previous`, not "has this field". Owners do steps out of band (store console, manual emails), so a sync that detects the end state should jump from any earlier stage. Add a test: put the record in a later stage, replay every self-serve action, assert the stage is unchanged.

### Prove the test catches the bug
**Rule:** A bug fix in a multi-step flow ships with an end-to-end run of the whole journey, and that run is shown to fail on the old code before it is trusted.
**Why:** Example (WowTodo): the tester-journey run passed 21/21 with the fix and failed 10 checks on the old code, exactly the symptoms the owner saw, so the fix was proven, not guessed.
**How to apply:** Run the real handlers against the LOCAL backend with demo accounts; inject the email sender as an in-memory mailbox (never a real provider) and read links/tokens from the captured mails. Then stash the fix (`git stash push -- <files>`), rerun, confirm the failures, and pop it back. Clean up every row and account the run made.

### Auto-save never re-fires on its own failure
**Rule:** An automatic save or retry must not trigger on a status that a failed save also leaves behind (for example "unsaved"). Make one automatic try per unsaved spell, then retry on a timer of 10–30 s, and reset only on success or a fresh edit.
**Why:** Example (Kissago): an effect called save whenever the status was "unsaved" and not saving. One rejected request became an endless save/fail/render loop that froze the browser tab, and every other tab of the same site with it.
**How to apply:** In React, guard the effect with a ref flag set before the call, and schedule the retry with a timeout that bumps a state tick. In review, look for any effect whose dependencies include a status its own action sets on failure.

### Simulate one failure, never all
**Rule:** When a browser test fakes a network failure (to check that an error stays put, a retry works and so on), fail exactly one request, then restore normal behaviour. Never override `fetch` or block a route for every request while you test.
**Why:** Example (Kissago): rejecting every POST turned a retry bug into a renderer freeze that wedged Chrome and the browser extension, and the test session was lost.
**How to apply:** Wrap `fetch` so it rejects once, then calls the original; restore it right after the step. Watch the network or console for repeated requests for 30–60 s after restoring.

### Compare like with like when hunting a bug
**Rule:** Name a cause only after four steps: reproduce the bug first, compare cases that differ in ONE thing, remove the suspect, then repeat enough times that a clean run could not be luck.
**Why:** Example (WowTodo): a crash was reported as "only repeating tasks". Every repeating test task also had a time and no one-off task did; the real cause was an animation drawn only on tasks with a time. A timed one-off task settled it.
**How to apply:** List everything that differs between the failing and the passing case before naming a cause; if it is more than one thing, seed a case that separates them. Record counts as x of n for each condition, including the unchanged code on the same day. For a bug that hits about half the time, 10 to 15 clean runs after the fix; for a rarer one, more. A run where the screen never opened is void, not a pass.

## UI and product

### No native alerts
**Rule:** No `Alert.alert` or any system-styled popup. Confirmations use the design-system confirm dialog; success/info/errors use the in-app toast. An editing screen returns to view mode after save with no "Success" popup.
**Why:** System popups break UI continuity and trust is withdrawn immediately.
**How to apply:** Grep new screens for `Alert.alert`; put it in UI helper briefs.

### Bulk results name who; "now" means now
**Rule:** A bulk action (send to 5, mark 10) reports who failed and why in plain words ("Asha, Dev: email not confirmed yet"), not a count with a code. A button labelled "now" skips schedule windows that exist for the background job. Held or skipped items are shown with the reason, never a bare "sent: 0".
**Why:** Example (WowTodo): "Send invite to 5" sent one and showed "1 done, 4 not: Email not confirmed yet" with no names, and "Send reminders now" silently held everything outside its 10–12 window; the owner could not tell what had happened.
**How to apply:** Bulk endpoints return per-item results (id, ok, code); the UI maps ids to names. Buttons count only the items that can act ("Send invite to 3", with a label on the others saying why). Manual triggers pass a flag that bypasses the cron window; the toast includes held and skipped counts.

### The keyboard never hides the input
**Rule:** Wherever a keyboard opens (screens, sheets, dialogs, inline edits) the focused input AND the button that acts on it (Save, Send, Add) stay visible above the keyboard.
**Why:** Screens built later regress after an earlier sprint fixed most; it is direct user frustration.
**How to apply:** Reuse the shared keyboard handling (a screen wrapper or a keyboard-reveal hook; on edge-to-edge Android, window resize does not help). EVERY QA pass taps into EVERY input on each touched screen and screenshots the keyboard-open state, re-tested after any change to that screen even if the change was not keyboard-related. A pass without these checks is not done. Web pages and admin panels: add `interactive-widget=resizes-content` to the viewport meta (Chrome otherwise keeps the layout behind the keyboard) and make long-form action rows sticky; test them in the phone's browser with the keyboard open.

### Quiet secondary controls
**Rule:** Only the primary action gets colour. Secondary toggles are icon-only, grey, normal size, with a toast confirming the change. Soft blurred shadows only, never hard lines or bands; check shadows are not clipped by overlays.
**Why:** Labels and colour on secondary controls read as clutter and compete with the main action.
**How to apply:** In mockups and real UI, give the main button the accent; make everything else neutral.

### Buttons on one line; compact lists
**Rule:** Button text never wraps to a second line. Lists stay compact: one row per item, status as a small badge on the avatar (and in words only when it isn't the normal state), a control's label said once (an icon beside a small switch, or a column heading), rare actions behind ⋯.
**Why:** Example (WowTodo): a dialog button "Remove them too" wrapped to two lines, and a people sheet repeated a status chip and "Can add people" on every person; the compact version was 44% shorter.
**How to apply:** Shorten the label first and check it in every language. Give the shared dialog a fallback that stacks its buttons full-width when a label is too long for half the width. When a list repeats the same label or chip on every row, offer the compact pattern in the mockup.

### No backdrop blur or scrim
**Rule:** Bottom sheets and dialogs lift with one neutral drop shadow and a strong border; the screen behind stays fully clear. No blur view, dark scrim or gradient band behind them. Every sheet pulls down to close from its handle or title (tap outside and Back also close; with the keyboard open the first pull only hides the keyboard).
**Why:** Real Android blur stuttered on a mid-range phone, stacked blur strips looked stepped, and a scrim hides context.
**How to apply:** Reuse the shared sheet/dialog components. If separation is weak in dark mode, adjust surface colour or border, not blur. Ask before touching existing cheap blur (chat bars, toasts).
**Exception (web, wide screens):** if the owner asks for it, a web app's modal editors may dim the page with a light blur from the first wide breakpoint up (e.g. Tailwind `bg-black/60 sm:backdrop-blur-sm`), with the same backdrop on every dialog. Below that width (phones), dim only and never blur: the sheet covers most of the screen anyway. Example (Kissago): four creation dialogs had one dimmed and three clear, so they were given one shared backdrop of this kind. Record the owner's choice in project memory so later sessions don't strip it back to this rule.

### Crisp, smooth rendering on every device
**Rule:** Curved edges are drawn smooth (no facets, steps or polygon corners), lines render crisp on phones too, and repeating mechanisms (iris blades, gear teeth) look identical from every side. In WebGL, never turn anti-aliasing off on phones or drop below the screen's pixel ratio (cap at 2) to save speed; shed shadows and effects first.
**Why:** Example (studio site): `antialias: !phone` and an adaptive pixel ratio of 0.75 made the 3D edges stair-step badly on phones; straight-segment outlines faceted curved bevels; stacked iris blades overlapped differently on one side. The owner made all three standing rules.
**How to apply:** Build curved outlines from real curves sampled densely, use creased/smooth normals, give thin rings enough segments, make cyclic overlaps truly cyclic (tilt each blade). Check close-up crops at a phone viewport (DPR 3) before showing the owner. Drop `will-change: transform` on scaled SVG/DOM art once motion settles so it re-rasterizes sharp.

### Entry screens: pinned, predictable layout
**Rule:** A visible back button on the left and compact actions on the right in ONE pinned row, in the same place across modes and tabs (pinned above the keyboard). Slim segmented toggles; reuse existing primitives. Quiet context (a muted date line) is welcome.
**Why:** Entry points are where users interact most; hands learn a fixed spot.
**How to apply:** Any new or reworked compose/entry screen.

### Suggest modern UI, with clickable options
**Rule:** When touching a screen, briefly propose 1 or 2 modern refinements (compact, calm, no glow, floating chrome with fades). For anything non-trivial offer 3 or 4 clickable variants through a mockup session.
**Why:** The owner prefers choosing between concrete options to describing designs.
**How to apply:** Offer, do not impose; record the pick as the spec.

### Mockups before building web sections
**Rule:** Before building any website section, page or flow, ask "want to see mockups first?" Even for small sections. If yes, run the mockup workflow and iterate until agreed, then build.
**Why:** The owner wants to shape the design before code.
**How to apply:** Keep every agreed mockup (indexed in a README) so it can become a live demo or a self-playing story later. Build mockups with a scripted flow runner and fictional names.

### Freeze the mockup template, then reuse it
**Rule:** The first agreed mockup of each kind (website, app) becomes the frozen template. Every later mockup of that kind copies it and changes only the parts in question: same control bar, collapsible notes column, full-page rendering, tokens and layout.
**Why:** A mockup rebuilt from scratch put the site in a box with scroll bars and a side panel that wouldn't collapse; the owner couldn't picture the real site and rejected it.
**How to apply:** Keep the template as a source file with asset placeholders and a build script (`docs/product/mockups/src/`). Name it in every helper brief. No template yet: build and agree one first.

### Library before scratch
**Rule:** Before hand-building a visual effect or interaction (scroll-drawn lines, connectors, animations), search for a proven open-source library, present 2 or 3 options with trade-offs (include "already installed"), get approval, then build.
**Why:** Hand-rolled effects looked amateur; libraries do them well.
**How to apply:** Web search, short comparison, ask, then build. Record the choice in the decision log.

### No sparkle or "AI" icon; no "AI" wording up front
**Rule:** Do not use sparkle, star or magic-wand glyphs to mark AI. Keep the word "AI" out of anything users see first (app UI, store listing name and headlines, screenshot captions, hero copy). Say "<Product> turns it into a to-do list". "AI" is fine where essential: privacy policy, data-safety answers, legal and technical docs.
**Why:** The product should read as itself doing the work, not "AI everywhere".
**How to apply:** Pick a functional icon (check, branch, list). Put this in copy and UI helper briefs. (A project may override; this was the WowTodo owner's hard rule.)

### Logo and brand marks
**Rule:** Where the project fixes a logo shape (Example (WowTodo): always a full circle, never a square with a letter), every new placement uses the one shared brand component or pre-cut asset.
**Why:** Consistency builds trust between app and site.
**How to apply:** Record the shape rule in project memory; OS launcher and store icon masks are set by Google/Apple, say so if asked.

### Show technical documents as real pages
**Rule:** When a site shows a technical document (spec sheet, assembly drawing, PDF), show real renders of its pages with every annotation, dimension and note, cropped only in white space. Never lift the drawings out of the page.
**Why:** Drawings cut out of a spec PDF looked odd and hid the planning behind the product; the owner asked for the exact pages (2026-11-07).
**How to apply:** Render the PDF pages at 3x, crop between sections, cover only supplier names, prices or contacts, and check that the text is legible at desktop width. Flag phone legibility to the owner.

### Admin-toggle settings pattern
**Rule:** When the owner chooses between options and says the switch belongs "in the admin, later", build every option and select with ONE config value (a constant in a config file, with a comment naming the admin as future owner). Add a line to an admin-ideas doc. Do not build admin UI or settings tables early.
**Why:** No admin console exists yet; the choice must be flippable later without new design work.
**How to apply:** Example (WowTodo): `UPDATES_STOPS = "day" | "month"` in the site config.

### Asked-for content gets real expertise
**Rule:** When a user asks for content (a course, syllabus, plan, recipe, itinerary), the product must produce real domain detail, never placeholders like "Plan Day 1". Scope "do not invent specifics" prompt rules to errands and events where the user decides the details; never apply them blanket.
**Why:** Anti-invention rules written for errands also suppressed expertise and made the product feel dumbed down.
**How to apply:** Keep eval cases for both expert content and the no-invention controls; re-run them when touching planner prompts.

### Keep the must-have features
**Rule:** When the owner marks a feature as a must-have, ship it, keep refining its UX, and never propose removing it as a "simplification".
**Why:** It is core to the product vision.
**How to apply:** Raise refinements as follow-ups when planning.

### Deferred gaps are remembered
**Rule:** When the owner says "remember the gaps, we shall deal with them later", write them to a list in the status doc and raise them when planning or when a related area is touched.
**Why:** Silent drops erode trust.
**How to apply:** One bullet per gap with the date it was deferred.

### Recurring items move on with time, not with completion
**Rule:** A repeating task advances to its next day when the day passes, whether or not it was finished. Each past day is saved in its history as done, partly done, missed or skipped. Overdue is time-bound within the day: a step whose time has passed today is overdue and its chip shows the time; earlier days show the date and never pile up in Overdue.
**Why:** Example (WowTodo): a repeat moved on only when every step was ticked or the day skipped, so one partly done day froze a daily routine in Overdue and later days and their reminders never came.
**How to apply:** Roll over on read or on a schedule (server-side, idempotent), re-arm reminders for the new day, offer an end (forever / N days / until a date), and test a partly done day, several missed days and a midnight crossing.

### Voice and accuracy trade-offs belong to the owner
**Rule:** When the owner picks accuracy over speed (e.g. keep the high-accuracy transcription step), do not propose dropping it again; speed up elsewhere (perceived wait, server first-decision, upload size).
**Why:** Repeating a settled decision wastes their time.
**How to apply:** Record the decision in memory with its reason.

### Translations read naturally, never word for word
**Rule:** Write every translated UI string from its meaning, the way a native speaker would say it, not as a word-for-word copy of the English.
**Why:** Example (WowTodo): "Your note, cleaned up" became "आपका नोट, साफ़ किया हुआ", which reads machine-made; the owner caught it on the phone.
**How to apply:** For each language object, rephrase from intent ("Wow ने आपका नोट ठीक से लिख दिया"), keep the loanwords people really use (note, step, save, type), and prefer everyday verbs over formal ones. Put this rule in every helper brief that writes copy, and read the strings on a real screen before sign-off.

## Release and communication

### Real dates only
**Rule:** Run `date "+%Y-%m-%d"` before writing a date anywhere: release notes, website updates data, release log, migration file names and `Created:` lines, handoff/status docs, memory. Stamp migrations with `date +%Y%m%d%H%M%S`. Several releases on one day all get that day.
**Why:** Two same-day releases were dated the next two days and went live on the public updates page in the future; users stopped trusting it. Applied migration names cannot be renamed afterwards.
**How to apply:** Check the clock at the start of every release step.

### Release log, every release
**Rule:** Every release that reaches users is logged in the same batch: (1) a row in the internal release log (date, kind, version/runtime, build or update id, commit, what changed); (2) a plain-language entry in the public what's-new file; (3) the website updates data entry. A store build sets `version` (page says update from the store); an OTA sets `needs: "<runtime>"` (page says it arrives on its own on that version or newer).
**Why:** Users and the owner want a public, honest history.
**How to apply:** Do it with the release, not afterwards; the site change ships with the next approved push.

### Audience-friendly release notes
**Rule:** Public notes lead with the benefit, in plain warm words, with a concrete everyday example. No internal terms (chip, avatar, backstop, planner, IDs). The internal log stays technical. Fictional names only. Respect the no-"AI"-wording rule.
**Why:** Too-technical notes put readers off.
**How to apply:** Pattern: bold short benefit lead plus one friendly sentence, e.g. "**Know what's due.** Every task now shows when it is due, so nothing sneaks up on you."

### Store consoles: drafts must be reviewed before release
**Rule:** Console changes kept as drafts during testing (data safety, content rating, privacy policy URL, ads, target audience, listing, app access) must be reviewed against the data-safety doc and the live privacy policy and submitted before release. Remind the owner at every "ready to release?" moment.
**Why:** Drafts get forgotten or go stale against the app.
**How to apply:** Keep a checklist doc; list every section by name.

### Console click-paths, checked against current docs
**Rule:** For anything the owner must do in a web console (store, cloud, DNS, hosting, email), give a numbered click-by-click path (menu, page, section, button) plus the exact value to enter or tick, checked against the provider's CURRENT official help first. Add a fallback ("use the console's top search box for <page name>"). Say which step you could not verify. Never write "update the draft answers".
**Why:** Consoles move menus often and earlier steps did not match the live UI.
**How to apply:** Search the official docs before writing the steps.

### Check the built binary's permissions
**Rule:** After native or plugin changes, inspect the BUILT app bundle's merged manifest (and the pre-build introspection) before submitting. Never set a plugin permission flag to `false` without checking what it removes.
**Why:** A plugin flag stripped the microphone from the whole app, and a new camera permission made the store assume a required camera and drop hundreds of device models; neither shows in typecheck, tests or a dev build that reuses a stale native folder.
**How to apply:** See the `release-ritual` skill.

### Build quota is precious
**Rule:** Send a build to the cloud builder only after meaningful changes have been rigorously tested on a device (every touched flow, light and dark, large font). Never build "to see". Batch fixes into one build. Cancel superseded queued builds. Stores reject version codes that were ever uploaded, even as a discarded draft.
**Why:** The free tier has few builds.
**How to apply:** Before a build, list what changed and what was tested.

### Do not clear the bundler cache before emulator testing
**Rule:** Do not clear the bundler or repo caches right before emulator testing.
**Why:** Rebuilding the bundle from empty took about two minutes on every start.
**How to apply:** Repo clean-up tools should skip the bundler cache when a test session is coming.

### Remind about paid-tier work
**Rule:** If the owner plans a paid tier, remind them (once, at a natural pause) when pricing, plans or limits work comes up or the production launch is planned. A paid tier is an in-app subscription inside a free app (the store's free-to-paid switch is permanent and one-way).
**Why:** The owner asked to be reminded.
**How to apply:** Prerequisites to mention: payments profile, billing integration, subscription products, data-safety and privacy updates, content-rating re-check.

### Record "last seen" on return to the foreground too
**Rule:** Any "last opened / active / last seen" record must fire when the app comes back to the foreground, not only on launch (once per day is enough).
**Why:** Android keeps apps alive in the background for days; a launch-only ping missed people who used the app every day.
**How to apply:** Call the daily ping after the first frame and on every app-state change to "active"; keep the last-sent date on the device so it costs one call a day.

### Run a plugin installed mid-session headless, with explicit tools
**Rule:** A Claude Code plugin installed during a session is not loaded into that session. Run its skills in a fresh headless process: `claude -p "/<plugin>:<skill> <brief>" --permission-mode acceptEdits --allowedTools "<explicit list>"`.
**Why:** Without an explicit tool list, a headless run cannot write files and the work silently goes nowhere; the running session cannot see the new skills or agents at all.
**How to apply:** Allow file tools plus only the read-only shell commands the skill needs (e.g. `Bash(date:*) Bash(git log:*) Bash(node:*)`); never posting or deploy commands. Put the same list wherever an app or script spawns the run. Review the files it wrote before committing.

### When asked for a tool, show the tool
**Rule:** When the owner asks for a tool, studio or dashboard, the first thing shown is its full working shape in a mockup: real assets from the product, the production flow, the automation and its controls, and how each automated result was made (a trace plus a way to give feedback). Never a page of copy text.
**Why:** Example (WowTodo): a first "social studio" that was only bios and links read as "just a website"; the agent-driven version with suggestions, traces and an autonomy switch was approved.
**How to apply:** Start with mockup-lab on the whole flow, grounded in real product data. When the owner says "take the best call", decide UI and policy questions at a sensible middle, record each call with its reason in the decisions file, and ask only what only the owner knows.

### Don't drive the owner's browser unasked
**Rule:** Don't open or drive the owner's real browser (browser-extension tools) for your own visual checks.
**Why:** It acts in their signed-in browser; the owner rejected an unasked screenshot run.
**How to apply:** Verify with headless screenshots (a helper with headless Chrome/Playwright or jsdom click-throughs), or hand the owner the local URL. Ask in one line if the real browser is truly needed. When the owner agrees, the window must be in front: a minimised or covered window makes screenshots time out and audio/video never play (anything waiting on media to end never happens). Ask once to bring it forward, and start media with a real click, since a script click does not count as a user gesture. Page reads through script still work while it is hidden. Example (Kissago): an end screen that opens when the last narration ends never appeared until the window was brought forward.

### Headless signed-in checks need a narrow allow rule
**Rule:** When a headless check must sign in with a test account, the owner's approval passed on by the main session does not reach the permission check. Add one narrow allow rule for a single script path (`Bash(node <scratch>/shots.mjs*)` in the local settings file), run the script as a bare command (no `cd` prefix, no pipes), and let it read the test credentials from the env file without printing them.
**Why:** Example (Kissago): a helper's headless sign-in was refused twice, even after the owner said yes in chat; a one-script rule unblocked every later visual check.
**How to apply:** Ask the owner once, add the rule yourself after a yes, and name the exact path in each helper brief. Session scratch paths change, so the rule is re-added in a new session. If it is still refused, the helper stops and reports; never route around it.

### Screenshots stay out of git
**Rule:** Helper screenshots and test captures go in the session scratch folder, never in the repo, unless the owner asks for a specific image to be kept.
**Why:** Example (Kissago): one visual pass committed 6.8 MB of PNGs, which had to be cut from the branch before merging so they would not sit in history forever.
**How to apply:** Name the scratch folder in every brief that takes screenshots. At review, check the diff stat for binaries before merging.

### Clickable things look clickable; presets switch off
**Rule:** Anything that opens a panel or page shows it without saying "click here": a slight lift, soft shadow and border tint on hover, a pointer cursor, and a quiet › after the name (the › carries it on touch screens). A button that applies a preset filter is a toggle: it shows a pressed state and a second tap clears exactly what it set.
**Why:** Example (WowTodo admin): the owner couldn't tell tester cards opened the person panel, and "Show who I can pick" got stuck on with no way back except undoing five filters by hand.
**How to apply:** Give every new clickable card, row or list item the hover affordance (inside `@media (hover: hover)`) and the ›. Give preset buttons `aria-pressed`, computed from whether the current filters equal the preset; changing any filter by hand turns it off.

### Keep the screen in the URL
**Rule:** Web apps and admin panels put the current screen in the URL (`/inbox`, `/people`…), so refresh, Back/Forward and bookmarks keep the user where they were.
**Why:** Example (WowTodo admin): the screen lived only in memory, so every refresh dropped the owner back on the home screen.
**How to apply:** Read the screen from `location.pathname` on start (unknown path → home, check with an own-key test, not `in`), `history.pushState` on navigation, and listen to `popstate`. The host must rewrite every path to `index.html`. Deep state (filters, an open panel) can follow later.

### Ship the client before the server requires a field
**Rule:** When a server endpoint starts requiring a new field, ship the client that sends it first. Deploy the server only after the client is live.
**Why:** Example (WowTodo waitlist): the function was made to refuse sign-ups without a phone choice. If it had gone live before the website, every sign-up would have failed until the site deployed.
**How to apply:** Push the client, then confirm it is live with one page load. Then deploy the server and send one request that leaves the field out; it should be refused with the new error code. Write the order into the handoff and the deploy steps.

### Keep a test ledger; don't repeat what passed
**Rule:** Record which screens and flows passed a repeatable check, and retest only what is new, changed, failed or never tested.
**Why:** Example (WowTodo): each QA brief repeated the full keyboard list, so the same passed sheets were tested again and again while the owner waited.
**How to apply:** Keep one small table in the repo: item, result, date, evidence. Put it in every QA brief and tell helpers not to retest passed rows. When a shared component changes, test a small sample and go wider only if a sample fails. Sample the final release build too, since it is a different build type.

### Google Business Profile: ask how clients are met
**Rule:** Before setting up a Google Business Profile, ask how the business meets its clients. Online-only businesses are not eligible; a studio that meets clients in a city is a service-area business with the address hidden.
**Why:** Example (Aavriti): Google showed a different firm with a similar name in the side panel for the studio's own name, and a profile was the fix. Signing up as the wrong type risks suspension.
**How to apply:** Ask: office clients can visit, service area (address hidden), or online only. For a service area, pick one primary city and name the others in the description. Verification still needs a real address and often a short video. Use the same name, one-line description and site URL as the website and LinkedIn.

### Moving DNS to Cloudflare: change nothing first
**Rule:** Move the nameservers first with every record copied exactly and set to DNS only (grey cloud). Point anything at a new host only after the move is active.
**Why:** Example (Aavriti): Cloudflare's import scan missed a live subdomain, and turned on the proxy for cPanel, mail and FTP records by default. The MX record pointed at the apex, so moving the apex to a new web host would have broken mail.
**How to apply:** Before the switch, list the public records (`nslookup`/`Resolve-DnsName` for the apex, `www`, mail and known subdomains), compare them with the old panel's zone list and add what the scan missed. Check the registrar for DNSSEC (it must be off before the switch). After the switch, query the new nameserver directly to confirm identical answers. If MX points at the apex, give mail its own A record and point MX there before the apex moves. Expect public resolvers to cache the old nameservers for up to a day; a new subdomain can be added at both providers meanwhile.


### Helpers keep the owner's copy
**Rule:** A helper never rewrites text the owner wrote or approved (page titles, SEO fields, captions, headlines) unless the brief names that text as in scope. A new default goes only where no owner text exists.
**Why:** Example (Aavriti): a helper briefed to make page titles clearer replaced the owner's descriptive per-project titles with a generic pattern and left the owner's fields unused.
**How to apply:** In the brief, say which owner fields to keep (fallback pattern: owner value ?? new default). When reviewing, compare the built output against the owner's values and look for fields that became unused.

### A banned style gets a repo test
**Rule:** When the owner bans a character or style in docs (em dashes, a spelling, a phrase), add a repo test that scans the docs and skills for it, with a short skip list for deliberate samples.
**Why:** Example (Scholar Method): helpers writing many files kept slipping em dashes back in; a scan test caught each one at commit time instead of in review.
**How to apply:** Add the check next to the other repo tests (for example `node --test`), scan Markdown in docs and skills, and skip fixtures or "before" examples that show the banned style on purpose.

### Every 'use server' export is a public endpoint
**Rule:** In Next.js, every exported function of a `'use server'` file is a callable POST endpoint, even one only server code imports; its id is merely hidden until a client module imports it. Each such export checks its caller itself. Worker, cron and admin-only code lives in a plain `import 'server-only'` module, and no export trusts a caller-supplied identity (a `userId` / `serverAuth` parameter).
**Why:** Example (Kissago): a save action took an optional `serverAuth: { userId }` meant for background workers; any browser could pass another user's id and bill or overwrite their story. Paid AI calls and bulk backfills sat in `'use server'` files with no check at all.
**How to apply:** When adding a server action, start it with the session or admin check. Put worker paths in `lib/server/*` (server-only) and import them from routes. If a worker must reuse a browser-facing action, mark server-made arguments in an in-memory registry (a `WeakSet` on `globalThis`) that network input can never be in. Audit by listing exports of `'use server'` files with no auth call.

### Browser tests the owner asked for: run them, cheaply
**Rule:** Once the owner asks for real-browser tests (see "Don't drive the owner's browser unasked"), act without asking per step: group actions in one batch call, never type passwords (the owner signs in, with a test account), and read the code behind any button that spends money (AI calls, coins) before pressing it. Never press bulk or batch generation buttons in a test; count and report every paid call.
**Why:** Example (Kissago): the owner could not keep approving each screenshot, and asked for single image calls only after a "Create all visuals" button turned out to queue one image per beat.
**How to apply:** Load the browser tools in one search, batch click/type/wait/screenshot steps, and tell the owner the prompt option that allows the local host for the project. Before the test, state the call budget; after it, report calls and credits spent.

### Stale dev cache after moving exports
**Rule:** After moving exports between modules, a running Next.js (Turbopack) dev server can log `Export X doesn't exist in target module` once at startup. Check the imports, then stop the server, delete its dev dist folder and restart before treating it as a bug.
**Why:** Example (Kissago): a refactor moved loaders to a server-only module; type-check and build passed, but the dev log showed the error until the cache folder was cleared.
**How to apply:** Count errors in the server log after a clean restart and a page load that calls the moved code; zero means it was the cache.

### Stage named paths; never `git commit -a`
**Rule:** Commit by naming the files (`git add <paths>` or `git commit -- <paths>`). Never `git commit -a` or `git add -A` in a shared working tree.
**Why:** Example (Kissago): a docs commit with `-a` swept in the locally modified `.claude/settings.local.json`; it had to be reset before the push. Helpers working in the same tree have their own uncommitted files too.
**How to apply:** Check `git status --short` before each commit, stage only your own paths, and confirm with `git show --stat HEAD`.

### Fast page-load reads go through GET routes, not server actions (Next.js)
**Rule:** In Next.js, server actions from one browser tab run one at a time. Reads a page needs right after load (personal rails, a viewer's mode) go through GET route handlers (`app/api/.../route.ts`, `Cache-Control: private, no-store`), so they run in parallel and never queue behind other actions.
**Why:** Example (Kissago): a signed-in viewer's rails fetched as an action waited behind other mount-time calls and kept the home page hidden ~4.5 s; two GET routes fired in parallel cut it to ~1.1 s.
**How to apply:** Keep actions for writes and user-triggered work. For several reads at load, use GET routes fired together; mark any route returning personal data `private, no-store`.

### The public front page is static; viewer data comes after paint (Next.js sites)
**Rule:** Keep the landing page static or ISR, served from the CDN cache: no `cookies()`, `headers()`, `searchParams`, session reads or `force-dynamic` in its server render. Load per-viewer pieces (signed-in header, continue watching, saved items) on the client after first paint. Hold content back only for viewers who must see less (e.g. kids accounts), using a small cookie hint set once the viewer's mode is known; everyone else sees the cached page at once. Run the proxy/middleware only when a session cookie exists (matcher `has` on the cookie header) and put device rewrites in `next.config` rewrites.
**Why:** Example (Kissago): a `force-dynamic` home answered in ~0.6 s on every visit; static ISR plus after-paint personal data brought it to ~0.2 s live, and phones got a cached vertical twin at half the bytes.
**How to apply:** After any change to the home page, `next build` must still print it as static (`○`). Check the live `x-vercel-cache` header reads HIT/STALE. Keep the cached copy's expiry shorter than any signed URL it contains.

### Retire a feature behind one switch the server obeys too
**Rule:** When a finished program or feature is no longer used but may return, put it behind one switch, off by default. The switch hides every screen, button and preset text, and the server refuses its actions and skips its automatic sends. Keep the data and the settings; a missing switch row means off.
**Why:** Example (WowTodo): after the public launch the tester tools still filled the admin and an automatic tester reminder was still on. Deleting them would have lost a flow worth reusing; hiding only the buttons would have left the emails running.
**How to apply:** Gate once in shared server code (the scheduler and "send now" alike) and read the switch from one place in the UI. Never edit the feature's own settings, so switching back restores them. Test off, missing row and on; remove the gate once to see a test fail. Search the UI for leftover wording while it is off.

### Confirm email on, even with Google-only sign-in (Supabase)
**Rule:** Before launch, turn on Supabase Authentication → Sign In / Providers → "Confirm email", even when the app only shows Google. The email provider stays open on the server unless it is turned off.
**Why:** Example (WowTodo): the app had one Google button, yet anyone calling the API could create an email and password account for an address that was not theirs, accepted without a check.
**How to apply:** Read the public `/auth/v1/settings` endpoint: `email: true` with `mailer_autoconfirm: true` is the open door. Google users never see a confirmation. If no account uses a password, turn the email provider off instead; check admin logins first, and that existing password accounts are already confirmed.

### A list limit above the server's row cap is cut silently (Supabase)
**Rule:** Supabase's API returns at most its max rows setting (1,000 by default) whatever `limit` asks for, with no error. Read bigger lists in pages, ordered by a unique column.
**Why:** Example (WowTodo): admin code asked for 5,000 to 50,000 rows in many places; past 1,000 people, lists, counts and send audiences would have been quietly short.
**How to apply:** Page once in the shared read helper (`limit` + `offset` until a short page), give every such read an `order` on a unique key, and include functions that return rows. Search for `limit=` values above the cap.

### Split code loads itself in the background, and any wait is visible
**Rule:** When code is split out of a page, the first screen shows at once and the rest then loads by itself in the background, one piece at a time. The user should not meet a delay; if they click before a piece has arrived, show at once that it is loading, and offer "Try again" if it fails.
**Why:** Example (Kissago): the owner accepted a lighter story page only if later clicks did not feel slower. The first background queue also delayed a large visible picture by about 3.5 s on a slow connection, until it was made to wait for pictures.
**How to apply:** Queue loaders at idle, hold them while a visible image is still arriving (with a time cap), retry once, and skip them when Data Saver is on. Open the frame on click and show a spinner after ~150 ms. Load code that spends money or credits before anything is charged. Check on a slow connection and offline, clicking before the load finishes. If splitting saves little, stop splitting.

### A late-loaded dialog needs its own loading state (Next.js)
**Rule:** Never render a `next/dynamic` component without a `loading` option (or its own `<Suspense>`) inside a page that is already showing. Its first render can suspend up to the route's `loading.tsx` and blank the whole page, even when the code was preloaded.
**Why:** Example (Kissago): switching between tool tabs flashed the entire page the first time each tool opened. It looked like a reload, and preloading did not fix it.
**How to apply:** Give each late-loaded dialog a frame of the same size with a spinner, and let related tools share one frame so switching never moves it. Test the first open of each one after a fresh load; a second open hides the problem.
