# Data safety

Wizard (URL in `console-map.md`): App content -> Data safety -> Start. Overview -> Data collection and security -> Data types -> Data usage and handling -> Preview -> Save (or Submit).

## Source of truth
Audit the code and SDKs for everything leaving the device, and read the live privacy policy. Declarations must match both. Google does not verify them, the developer is responsible, and inaccurate answers can block updates or remove the app. Every app needs a completed form, even one that collects nothing.
Anything newly sent to the app's own backend (crash reports, diagnostics, analytics) must be declared. Permissions and features that change the answers are listed in `release-ritual` section 5.

## Terms (Google's definitions)
- Collected: data transmitted off the device, including by SDKs and libraries.
- Shared: transferred to a third party. A service provider processing on your behalf generally is not sharing.
- Ephemeral: only held in memory while used; still answered, but not shown on the listing. Not allowed for ad or profile building.
- Required: the app's main function needs it, or any version requires it. Optional: the user can opt out or use the app without it.

## Per data type dialog
Collected and/or Shared -> processed ephemerally yes/no -> required or optional -> purposes.
Purposes: App functionality (features, authentication); Analytics (how users use the app or how it performs, including monitoring health and diagnosing crashes; use it for crash logs); Fraud prevention, security and compliance; plus the others the dialog lists.
Crash logs sit under the "App info and performance" category.

## Mechanics
- The checkbox layout shifts after each tick. Screenshot before every click and verify after: a stray click can tick the wrong purpose.
- Review the Preview card with the owner before saving.
- After saving, App content -> Actioned should show Data safety with today's date; note it in the status doc.

## Keep in sync
A change in permissions, SDKs, sign-in method, backend data, AI provider processing or account deletion means Data safety, privacy policy, delete-account page and (if content is shared with other users) content-rating answers are re-checked in the same release.
