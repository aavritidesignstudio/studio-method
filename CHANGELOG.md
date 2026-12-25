# Changelog

## 0.2.33 · 2026-12-26
- **studio-core 0.1.41 · playbook glossary:** "social accounts" runs the `social-accounts` skill of the sibling Studio Social plugin (0.0.9).

## 0.2.32 · 2026-12-26
- **studio-site 0.3.1 · guided-demo:** lessons from the first real film: `--scale` for readable text, `drag`, `do` and `setup`, how to film a tour built into a product, and a check of the film against the real page at every step (a first take had good numbers and a garbled picture).

## 0.2.31 · 2026-12-26
- **studio-site 0.3.0 · new skill guided-demo:** a spoken guided tour built into a product (practice copy, look around then one real job), performed live and recorded as a captioned tutorial video; `record-demo.mjs` records from a hidden Chrome, silent on the speakers, and checks the file.

## 0.2.30 · 2026-12-25
- **studio-core 0.1.40 · playbook:** rules "Split code loads itself in the background, and any wait is visible" and "A late-loaded dialog needs its own loading state (Next.js)".

## 0.2.29 · 2026-12-24
- **studio-core 0.1.39 · playbook:** rules "Retire a feature behind one switch the server obeys too", "Confirm email on, even with Google-only sign-in (Supabase)" and "A list limit above the server's row cap is cut silently (Supabase)".
- **IDEAS:** closed-test-kit.

## 0.2.28 · 2026-12-24
- **studio-app 0.2.2 · device-qa:** "A crash stops the test" (crash log read after every step, first crash reported at once, count in every status update), a known Reanimated entering-animation crash on Android, and what to do when adb hangs.
- **studio-core 0.1.38 · playbook:** rule "Compare like with like when hunting a bug".

## 0.2.26 · 2026-12-16
- **studio-core 0.1.36 · playbook:** rule "Which branches deploy: ask once, freeze, change only with the owner"; **studio-start** asks the branch policy with the deploy map; DEPLOY_MAP template gains a frozen branch-policy line. **studio-services 0.2.4 · stack-guide vercel.md:** production-only branch gate for `ignoreCommand`.

## 0.2.25 · 2026-12-16
- **studio-core 0.1.35 · playbook:** rule "Every push is a deploy event: green before, checked after" (build locally first, check every preview and pipeline a push starts, red = stop pushing, failure emails are never noise, backup pushes 1-2 a day, hidden pipelines gotcha); services record: never hand-edit the generated MD.

## 0.2.24 · 2026-12-01
- **studio-core 0.1.34 · playbook:** "Backend MCP/CLI may point at the wrong project" gains an auth check (the project-URL tool proves nothing; "Unauthorized" across servers = one shared token died). **mockup-lab:** tick off each agreed decision against the running app when the build comes back.

## 0.2.23 · 2026-12-01
- **studio-core 0.1.33 · playbook:** rules "Stage named paths; never `git commit -a`", "Fast page-load reads go through GET routes, not server actions (Next.js)" and "The public front page is static; viewer data comes after paint (Next.js sites)". IDEAS: web-perf-pass.

## 0.2.22 · 2026-11-30
- **studio-core 0.1.32 · playbook:** rules "Auto-save never re-fires on its own failure" and "Simulate one failure, never all"; "No backdrop blur or scrim" gains a web wide-screen exception (dim + light blur from the first wide breakpoint if the owner asks, phones dim only).

## 0.2.21 · 2026-11-28
- **studio-core 0.1.31 · playbook:** browser rule: an owner-approved browser must be in front (hidden window = screenshots time out, media never plays; start media with a real click).
- **studio-site 0.2.1 · site-updates:** count entry items (3–6) and run the updates-data test before committing.

## 0.2.20 · 2026-11-27
- **studio-site 0.2.0 · site-builder, site-updates:** a ready-to-copy updates page reference (`references/updates-page/`: Next.js timeline with sticky rail and phone chips, intro glide, batching, deep links, tokens-only theming, tests) and the owner rule that every `/updates` page is a 1:1 port of it; a backfill method (dates from the production branch, prod flags, major milestones only); site-updates aligned (WHATS_NEW mirror, verify by content).

## 0.2.19 · 2026-11-27
- **studio-core 0.1.30 · playbook, working-contract:** rules "Headless signed-in checks need a narrow allow rule" and "Screenshots stay out of git"; working-contract: stop finished helpers after merging their work.

## 0.2.18 · 2026-11-26
- **studio-core 0.1.29 · playbook:** rules "Every 'use server' export is a public endpoint", "Browser tests the owner asked for: run them, cheaply" and "Stale dev cache after moving exports". Idea added: an `app-drive` skill.

## 0.2.17 · 2026-11-26
- **studio-core 0.1.28 · playbook, studio-start:** rule "Windows PowerShell 5.1 garbles UTF-8"; studio-start checks old docs' deploy/migration claims against the live source, may archive a 1,000+-line ledger behind a new short status, may move docs to the standard names, and link-checks after any move.

## 0.2.16 · 2026-11-25
- **studio-core 0.1.27 · playbook, forge:** rule "A banned style gets a repo test"; forge notes the bundle-plugin pattern (a `dependencies`-only plugin installs every pack in one go). Idea added: a `studio` bundle plugin.

## 0.2.13 — 2026-11-13
- **studio-core 0.1.21 · playbook, studio-start, working-contract, optimize-repo:** new rules "Services record", "Deploy map" and "Pushed is not deployed"; studio-start now offers `services.json` + generator + `DEPLOY_MAP.md` templates (new and existing repos); working-contract lists both docs; optimize-repo reviews services.json.
- **studio-app 0.1.5 · release-ritual:** Android-only OTAs use `--platform android`; review services.json at release.
- **studio-services 0.2.2 · stack-guide:** Vercel ignored-build step made safe (exit codes, missing previous SHA builds, 256 chars, monorepo shared files, CLI login check); Supabase MCP migration versions, CLI 403, dashboard captcha "challenge-error".
## 0.2.12 — 2026-11-07
- **studio-core 0.1.19 · playbook:** rules "Helper hygiene in a shared worktree" (explicit-path staging, commit regenerated files, prove the port is closed) and "Show technical documents as real pages".
- **studio-site 0.1.5 · site-builder:** light-only work switches dark visitors automatically with a note; brand marks fit whole inside circles; theme-aware inline SVG logo (currentColor, cut-out lettering, no pill) and mark-only favicon with a dark variant.

## 0.2.11 — 2026-11-07
- **studio-core 0.1.18 · playbook, working-contract:** rule "Moving DNS to Cloudflare: change nothing first"; helpers can hand back silently, so check git and notes before saying you're waiting.
- **studio-site 0.1.4 · site-builder:** showcase screenshots of live sites in light and dark pairs, whole visuals, widgets in use, theme notice for dark-only work.
- **IDEAS:** product-film (narrated demo videos with Remotion).

## 0.2.10 — 2026-11-06
- **studio-core 0.1.17 · playbook:** rules "Vercel free plan + private repo: commits must come from the account owner" and "Crisp, smooth rendering on every device".
- **studio-site 0.1.3 · site-builder:** click-test header toggles; `all: unset` resets `pointer-events` inside a click-through header.

## 0.2.9 — 2026-10-29
- **studio-core 0.1.15 · working-contract, playbook, session-start hook:** rule 0 is about the fewest tokens: real work goes to Sonnet helpers, tiny already-understood changes (about 10 lines, one or two files) the main session does itself.

## 0.2.8 — 2026-10-29
- **studio-core 0.1.14 · working-contract:** hard rule 0, the main session never executes (plans, audits, reviews, monitors; helpers execute); loaded first in every session. Playbook rule "Main session orchestrates; helpers execute". New session-start hook (startup, resume, clear, compact) that reminds every session to load working-contract + playbook, and gives a light catch-up (handoff Stopped at / Next step + age, status Updated line) so a session that opens with a task still knows where things stand.

## 0.2.7 — 2026-10-28
- **studio-core 0.1.12 · playbook:** rule "Ship the client before the server requires a field".
- **studio-site 0.1.2 · site-builder:** anchor links land on the first click (no ScrollTrigger refresh mid-scroll, reserve late/animated heights, one re-land on near miss, headless check); must-have signup answers go in the form itself, required.

## 0.2.5 — 2026-10-25
- **studio-core 0.1.9 · playbook:** rules "Clickable things look clickable; presets switch off" and "Keep the screen in the URL".
- **studio-app 0.1.3 · device-qa:** section 10, phone-width QA of web panels with a mocked API and a simulated keyboard.
- **IDEAS:** `web-qa` (site).

## 0.2.4 — 2026-10-25
- **studio-core 0.1.8 · mockup-lab:** hard rule "the template shows the product as it looks today": examples teach structure only; compare the template with the newest agreed mockup before copying; on a UI change replace the template; old-UI mockups stay untouched as the record, never copied.

## 0.2.1 — 2026-10-22
- **studio-core 0.1.5:** rules "Run a plugin installed mid-session headless, with explicit tools", "When asked for a tool, show the tool", "Don't drive the owner's browser unasked"; forge: everything a plugin needs lives inside the plugin folder.

## 0.2.0 — 2026-10-22
- **studio-services 0.2.0 · new skill `email-system`** (from WowTodo, proven live): one shared sender, versioned templates
  edited in the admin panel (draft · test · publish · restore), replies on a Resend receiving subdomain that land in the
  panel and the team inbox, Svix-verified webhooks for delivery/bounce/complaint, suppression list, service vs update
  consent, one-click unsubscribe, an app "email me updates" switch, privacy lines, and the gotchas that cost time.
  `email-setup` points to it and names the right Zoho alias screen.
- **studio-core 0.1.4:** rules "Cloud secrets: paste in the dashboard, never through a Windows shell" and "Edit code
  files with the editor, not escaped shell scripts"; the keyboard rule covers web pages (`interactive-widget=resizes-content`).
- **studio-app 0.1.2:** device-qa covers web pages on the phone and Chrome's password-manager sheet.

## 0.1.2 — 2026-10-22
- **Harvest from WowTodo.** studio-core 0.1.3: new rule "one repo, several Vercel projects: each builds only for its
  own folder"; the wrong-project MCP rule now names the cause (a parent-folder `.mcp.json`) and the fix (a
  local-scope MCP entry pinned to the project). studio-services 0.1.1: Vercel monorepo setup + Root Directory picker
  workaround; env-setup naming hygiene (fold `NEW_*` names, never `SUPABASE_ACCESS_TOKEN` in `app/.env`) and why the
  cloud block stays default. studio-app 0.1.1: release-ritual checks `.env` points at the cloud before `eas update`;
  device-qa notes the Git Bash `/sdcard` path rewrite.

## 0.1.1 — 2026-10-21
- **studio-core 0.1.1 · studio-start is safe to run by accident.** A project that already has its status doc and
  handoff gets a choice (catch up · fill only the gaps · full re-read) instead of a full codebase read. When the
  current folder isn't a git repo but one sits inside it, it asks which folder is the project and never runs
  `git init` around an existing repo. An existing status doc is merged, never rewritten; memories are updated, not
  duplicated; the commit goes on `dev` or a branch, never directly on `main`.

## 0.1.0 — 2026-10-21
First public version, distilled from building WowTodo (Expo app on Google Play + Vite website on Vercel).

- **studio-core**: studio-start (new or existing project; existing repos are read in full and said back before
  anything changes), working-contract, playbook (hard rules + glossary), catch-up, check-out, mockup-lab,
  product-pulse with the product-lead agent, harvest, forge, teach, optimize-repo, github-to-gitlab.
- **studio-app**: device-qa, perf-pass, release-ritual, store-listing-kit.
- **studio-site**: site-builder, site-updates.
- **studio-services**: stack-guide, env-setup, email-setup.
- Roadmap of next skills in `IDEAS.md`.
