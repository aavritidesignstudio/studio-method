# Review flow

## Managed publishing
- Turn it on before the first production submission. Approved changes then wait under "Changes ready to publish" until the owner chooses Publish changes (live within a few minutes).
- Google ("Control when app changes are reviewed and published"): on or off at any time, even during review; not usable when publishing an app for the first time; internal testing is not covered. Publish is possible only when "Changes in review" is empty.
- Contradiction note: Google's page does not use the words "restart review". It says review time counts from the last submitted change and the app "may be pushed to the back of the app review queue". The console dialog seen on 2026-12-02 read "Do you want to restart your review?" and cancels and restarts the review. Follow the dialog wording and expect extra waiting.

## One submission, not many
Batch everything first: release, countries, listing, translations, Data safety, App content. Submitting more changes while a review runs triggers the restart question. If something must be added soon after submitting, restarting early costs little; later it costs the time already waited. "Save for later" holds items out of a submission.
Pre-review quick checks run up to about 15 minutes after submit.

## Who clicks what
Send for review, Restart review, Publish: only after the owner's explicit yes in that turn (an auto-mode classifier may block the click otherwise). Say what the click will do first.

## Countries and privacy policy
Adding countries "affects other tracks". Add them before pressing Publish, after the policy is updated.
- EU/UK: policy names the controller (identity and address), legal bases, international transfers, GDPR rights and the supervisory authority.
- India: a grievance officer contact (DPDP).
Draft the policy text with the owner; do not publish legal text unreviewed.

## Pre-submit checklist
1. Build checked via `release-ritual` (not debuggable, permissions as intended, target API level current).
2. Privacy policy and delete-account pages live and matching.
3. Data safety matches the code and policy (`data-safety.md`).
4. Listing final in every language, counters inside limits, AI asset declaration answered.
5. App content "Actioned" consistent: Target audience, Sign-in details, special permissions, privacy URL.
6. Release saved and listed in Publishing overview.
7. Managed publishing on.
8. Owner says yes; submit; read the quick-check result.
9. Record in status doc and release log with the real date; after approval, ask before Publish.

## If rejected
Read the message in Publishing overview / Policy status. Fix the cause, re-sync Data safety and policy, then click Send for review yourself (rejections are not resent automatically), after the owner's yes.
