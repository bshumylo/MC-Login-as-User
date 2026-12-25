# Changelog

## 1.0.5

### Added
- Update notifications: EspoCRM now shows a new version of Login as User in the administrator notifications, as for official extensions. The manifest has `checkVersionUrl`. EspoCRM checks it once a day (the scheduled job "Check for New Versions of Installed Extensions"), so a new release appears within about two days. It works only after 1.0.5 is installed, and only when *Administration → Notifications → Show notification when new versions of extensions are available* is on (the default) and cron runs.

### Changed
- The *Acting as …* banner keeps its look (theme colors, small box with a shadow, default button) and is now always visible at the top of the screen wherever there is room:
  - Phones (up to 767px, where the MC PWA bottom bar shows): the box at the top. The page, the core bars that stick to the top (list header, record buttons) and the full-screen Notifications, Global Search and Last Viewed panels move down by the space it takes, so it covers nothing.
  - Wider screens with the side navbar: the box at the top, next to the navbar and away from the search field. While a tab menu of the navbar is open, the box is hidden, so it does not cover the menu.
  - Wider screens with the top navbar, and screens from 768px to 1099px with the expanded side navbar: there is no room at the top, so the box stays in the bottom start corner, as before.
- The banner is more compact: one line, a long name is cut with "…" (the full text shows on hover on a computer), a core small button (`btn-sm`, so its size, corners and font come from the theme) with the short label *Return*. The button keeps the full *Return to My Account* text as its tooltip and for screen readers. New label `loginAsUserReturn` (English, Ukrainian, Czech).
- The banner styles moved from inline styles in JavaScript to the CSS file `client/custom/modules/login-as-user/css/login-as-user.css`, added through the official `app.client.cssList` metadata. Uninstalling removes it. Sizes use the core size variables, so they follow the theme font size; positions follow the reading direction (right-to-left languages).

### Fixed
- On phones the banner covered buttons at the bottom of the page and the bottom bar of other extensions, for example MC PWA.
- The banner covered dialogs: EspoCRM dialogs and their buttons now show above it.
- A user name with `$` characters is shown correctly in the banner.

### Build
- The release workflow puts `checkVersionUrl` from `extension.json` into the ZIP manifest (the template does not copy it) and checks that it is the GitHub Pages address of this repository. On `main` it publishes `release/latest/index.html` with `{"version": "<version>"}` to GitHub Pages and reads it back the way EspoCRM does. If the deploy fails, *Actions → Release → Run workflow* on `main` publishes the page again. The CI package build makes the same check. A ZIP built locally with `node build --extension` has no `checkVersionUrl`; install the release ZIP.

## 1.0.4

### Fixed
- After *Return to My Account* the page could stay blank, also after a reload, until the browser data of the site was cleared. Cause: when the browser fetches metadata or language while an administrator acts as a user (for example after an upgrade, or when the user has another UI language), it saves the data of that user, which the server cuts by ACL. The administrator could then get this data back. Now the extension clears the EspoCRM browser cache when the administrator returns, as the core does when another user logs in.
- If the return request fails, the *Return to My Account* button in the banner works again; before, it stayed disabled until a reload.

### Build
- Build tools: espo-extension-tools 0.5.0 (Babel 8, newer adm-zip and archiver). The ZIP content does not change. Local builds need Node.js 22.18 or newer.

## 1.0.3

### Security
- The core setting `authAnotherUserDisabled` now also turns off *Login as User*: the start endpoint refuses, an existing ticket is ignored, and the *Login as User* button is hidden. If the setting is turned on while an administrator acts as another user, the next requests are served as the administrator; the *Acting as …* banner goes away after the page is reloaded. The ticket cookie is kept until it expires or the administrator stops; if the setting is turned off again before that, acting as the user resumes.
- Only administrators can learn whether the setting is on: the start endpoint checks the administrator first.
- Hardening: an administrator session limited by access scopes without the admin scope (EspoCRM 10.1+) cannot start acting as another user or use a ticket. EspoCRM already refuses such sessions here (API logins are not allowed on the start and stop endpoints, and the ticket check runs only for auth-token logins); this is a second line of defence.
- A ticket cookie sent by a non-administrator is ignored before it is decoded, so it cannot fill the log.

### Build
- The release workflow gives its write token only to the steps that publish the release, not to the build.
- The release ZIP is now named `mc-login-as-user-<version>.zip` (it was `login-as-user-<version>.zip`). Installing it over the old version works as before.

## 1.0.2

### Security
- Only active **regular** users can be chosen as a target now — the same rule as the built-in EspoCRM feature. Administrators, super-admins and portal users are no longer available; the *Login as User* button is hidden for them.
- Starting and stopping are written to the EspoCRM log at the `warning` level, so the lines are kept with the default log settings.
- Action History records made while acting as another user keep the link to the administrator's login (auth token and auth log record), and the administrator is named correctly in the "stopped" log line.
- The start request is accepted only with the auth token of the current session, and API users are refused explicitly.

### Tests
- Unit tests for the start and stop endpoints and for the authentication hook.

## 1.0.1

### Fixes
- *Login as User* and *Return to My Account* failed with "Access denied / Missing required header." on EspoCRM 10: `Espo.Ajax` no longer adds `X-Requested-With`, so the client now sends it explicitly. The backend check is unchanged.
- The *Acting as …* banner now follows the active theme (`alert-danger` and theme variables) instead of a hard-coded red.

## 1.0.0

First release of this fork on the official extension template.

### Compatibility
- EspoCRM ≥ 10.0 (checked against 10.0.11, PHPStan level 8 with no errors), PHP 8.3 – 8.5.
- The navbar override of the old version relied on `getMenuDataList()`, which no longer exists; the logout item is now replaced through `clientNavbar` metadata and a handler.
- The *Login as User* action uses `actionFunction` / `checkVisibilityFunction`.
- Translations moved to `Resources/i18n` (they were not loaded before); Ukrainian added.
- Team-based ACL works for the user you act as (teams are loaded).
- Build and release moved from Grunt/GitLab CI to the extension template and a GitHub release workflow.

### Security
- The plain, script-readable `login-as-user-id` cookie is replaced by a server-signed **HttpOnly** ticket bound to the administrator, the session token and an expiry (1 hour by default, `loginAsUserTtl`). Forged, expired or foreign tickets are ignored.
- Acting as another user is refused for yourself, inactive, system and API users, and for super-admins unless you are one. The rules are checked when the ticket is issued and on every request.
- Starting and stopping are written to the EspoCRM log (who, as whom, IP address).
- A stale cookie no longer breaks the login of non-admin users (previously the request was rejected).

### Added
- *Acting as …* banner with a *Return to My Account* button.
- CI on PHP 8.3 / 8.4 / 8.5, Dependabot, pinned GitHub Actions, security policy.
