# 0.1.0-beta.7 community beta notes

**Community beta prerelease.** Lamplight is a free design system for calm interfaces, with
framework-neutral CSS and optional React bindings.

The [GitHub release](https://github.com/danliveshere-dev/lamplight/releases/tag/v0.1.0-beta.7) contains `lamplight-core-0.1.0-beta.7.tgz`, `lamplight-react-0.1.0-beta.7.tgz`,
`lamplight-browser-0.1.0-beta.7.zip`, `SHA256SUMS` and `manifest.json`. Install the tarballs from
local files or serve the extracted browser starter. See the [adoption guide](../adoption.md).

## What changed

- **Folio holds together.** The on-screen sheet is opaque, so sticky headers, menus and sheets no
  longer show the page through them. Circles stay round on Folio (dials, hubs, dial trails, status
  dots and chapter knots) while boxes and pills keep square corners. Buttons are flat ink, with
  the primary action printed in reverse on screen. Folio prints on plain white paper.
- **Small fixes.** Stacked panels get a gap of their own (`--l-stack-gap`, with `.l-stack` for
  explicit stacks), and grid rows stay aligned. The select draws a padded arrow in the mode's
  ink and returns to the system arrow with forced colours. The menu sheet is opaque in Night
  and Day.
- **New components.** A small button (`data-size="small"`); `arc` and `round` dial forms read from
  `--dial-part`; app navigation (`.l-app-nav`), a rail on wide screens and a bar on phones; a
  dialog sheet (`.l-sheet`); a page header with a date (`.l-page-head`); hairline rows
  (`.l-rows`); a stat with a meter (`.l-stat`); and evidence grade badges (`.l-grade`) with a key.
- **React.** `Button` takes `size="small"` and `Gauge` takes `form="arc"` or `form="round"`.
- **Chapters page retired.** The site and browser download no longer include `chapters.html`.
  The component reference now shows the chapter rail, chapter openers and case overview, with
  the rail tracking the reader.

No token, export path or dependency changes. `--lamp-radius-full` is no longer zero on Folio.
Diagrams is not part of this release and keeps its own version.

## Moving from beta.6

1. Replace the core and React tarballs with the beta.7 files and update the lockfile.
2. If you serve a generated theme from the core tarball, regenerate it and check it matches the
   new pin.
3. Open one Folio page and one dial with your content. Folio circles are round again and buttons
   are flat ink; if you relied on `--lamp-radius-full: 0` for a pill on Folio, square it yourself.
4. If stacked panels already had your own spacing, check the new gap. Set `--l-stack-gap: 0` on
   their container to keep the old layout.
5. If you link to `chapters.html` from the browser download, link to `components.html#chapter-rail`
   instead.
6. Leave a separately pinned Diagrams stylesheet as it is.

## Limits

Beta.7 has been checked with headless Playwright browser tests in Chromium, Firefox and WebKit
and with A4 Folio PDFs from headless Chromium. Native Safari, physical printing, a physical phone
and manual assistive technology have not been checked. This is a prerelease and documented
contracts may change in response to feedback.

## After release

Check once from the published files: the GitHub release and the site's `downloads/` match these
checksums, the browser starter's download links resolve, and a pinned consumer's theme, rebuilt from
the beta.7 core, renders a Folio page and a dial where its users see it.
