# Console map

Base: `https://play.google.com/console/u/<n>/developers/<devId>/app/<appId>/` (relative paths below). `<n>` is the Google account index in the Chrome profile in use; the same number can be another person in another profile. If you land on "Create a developer account", stop and ask the owner.
Menu labels move; if a path fails, use the console's top search box for the page name and say which step you could not verify. Verified in a real session 2026-12-02 (Google's own pages: `official-pages.md`).

| Page | Relative URL | Notes |
|---|---|---|
| Publishing overview | `publishing` | Changes not yet sent / in review / ready to publish; Managed publishing status |
| Production track | `tracks/production` | Releases tab; Edit release |
| Store listings | `store-listings` | Then "Edit default listing" -> `store-listings/default/edit` |
| App content | `app-content/overview` | Tabs: Need attention, Actioned |
| Data safety | `app-content/data-privacy-security` | The wizard, see `data-safety.md` |
| Sign-in details | `app-content/testing-credentials` | Formerly "App access" |
| main-store-listing | (do not use) | Redirects to the app home |

## Click paths
**Turn on Managed publishing:** Publishing overview -> "Managed publishing status" -> Turn on managed publishing -> Save. Needs a permission such as Admin or Release to production. Google's page says it cannot be used when an app is published for the first time; in the real session the app already existed (testing tracks), so read the status card first and report what the console shows.

**Production release:** Production track -> Create new release (or Releases tab -> Edit release on a draft) -> upload the AAB, or "Add from library" to reuse a bundle already uploaded to another track -> release name -> release notes -> Next -> review warnings -> Save.
- A versionCode can be uploaded only once, ever. Reuse in another track means "Add from library".
- Release notes use language tags: `<en-US>text</en-US>`. A language's notes count only if that language exists in the store listing.
- Warning "no deobfuscation file" is harmless when R8/minify is off.
- Read the bundle row: API level, target SDK, version code.
- A bundle uploaded straight into a production release creates a DRAFT; it is absent from Publishing overview until the draft is opened and saved.

**Store listing text:** Store listings -> Edit default listing -> App name (30), Short description (80), Full description (4000) -> Save. Type from the repo file; check the counters. One long type action (~3.5k characters) may report a CDP timeout yet complete: verify by the counter, not the error. Devanagari typed fine.

**Add a translation:** Store listings -> language drop-down -> Manage languages -> tick the language -> Apply. Draft name, short and full description in that language first; the console wants all three. Localized graphics are optional (the default language's show otherwise). Machine translation is a separate order under Grow users -> Translations and is not human reviewed.

**Countries:** Production track -> Countries/regions tab -> Add countries/regions. Adding countries affects other tracks. Update the privacy policy first (`review-flow.md`).

**Review step:** the submission flow asks an "AI asset declaration" (were listing assets made with AI). Ask the owner, never guess.

**App content "Actioned" list** shows each declaration with a last-edited date. Check: Target audience (age band must match the privacy policy), Sign-in details, Full-screen intent (and other special permission declarations), Data safety, Privacy policy URL.
Sign-in details: reviewers cannot create accounts. For Google sign-in, "any Google account works" is true only if the OAuth consent screen is In production and the backend allows new sign-ups; otherwise give a working test account (never the owner's real one; the owner supplies and pastes credentials). Google asks for credentials that are reusable, valid from any location and skip two-step codes.

## Account notes
- Organisation account conversion keeps the same app and listing; production access is then open.
- Play App Signing note "signing key choice will be fixed once you publish to an open track": read it with the owner; the choice is theirs.

## Browser mechanics
- Claude in Chrome acts only in tabs it opens, in the connected profile (`list_connected_browsers`; several -> ask).
- Screenshot before each click in dialogs; confirm after.
- Never type passwords or accept terms.
