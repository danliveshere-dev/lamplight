# 0.1.0-beta.8 community beta notes

**Community beta prerelease.** Lamplight is a free design system for calm interfaces, with
framework-neutral CSS and optional React bindings.

The [GitHub release](https://github.com/danliveshere-dev/lamplight/releases/tag/v0.1.0-beta.8) contains `lamplight-core-0.1.0-beta.8.tgz`, `lamplight-react-0.1.0-beta.8.tgz`,
`lamplight-browser-0.1.0-beta.8.zip`, `SHA256SUMS` and `manifest.json`. Install the tarballs from
local files or serve the extracted browser starter. See the [adoption guide](../adoption.md).

## What changed

- **Day has its own material.** Day is ink and graphite line on paper, with colour shaded in (a
  wash) where Night would glow. Panels, the focal catch, fields and tabs are outlined on white
  paper; the focal panel has a corner wash; orbs and status nodes are shaded; primary buttons,
  selected segments and switched-on toggles are amber-washed. Day focal panels and presence no
  longer borrow Night.
- **Folio is one ink on white.** Every signal colour prints as the text ink. Hatch, weight and
  shape carry state: filled is running, hatched is waiting on the person, hollow is done. Dials
  are drawn flat, the runway and switch read by pattern, skeleton bars are dashed outlines and
  presence shows on screen as a chart dot.
- **Night.** The thread head is the one lit knot and later knots are embers; a live knot keeps
  its colour. A switched-on toggle is a banked ember. Running status is white with matching text;
  done is green and unlit.
- **Status gains `ready`** for something waiting on the person, in CSS and in React's `Status`.
- **Quiet instruments.** Set `data-instruments="quiet"` on a container to still the breathing orb.
- **Labels in sentence case.** Etched labels, table headings, key-value terms and the compact
  switch label are no longer tracked capitals. Only the mode dial readout keeps them.
- **Tokens.** Eight wash pigment tokens (`--lamp-wash-*`), 195 tokens in total.

No export path or dependency changes. Diagrams is not part of this release and keeps its own
version.

## Moving from beta.7

1. Replace the core and React tarballs with the beta.8 files and update the lockfile.
2. If you serve a generated theme from the core tarball, regenerate it and check it matches the
   new pin.
3. Open one Day page with a focal panel, presence or orb. They now sit on paper with a wash
   instead of a Night island. If a region must stay lit on a Day page, mark it
   `data-mode="night"` yourself.
4. Check any layout that relied on etched labels being capitals, such as a fixed-width label
   column. Labels are now sentence case and usually shorter.
5. If you used an etched label as a kicker above a heading, remove it or turn it into body text.
6. Open one Folio page: state now reads by fill, hatch and outline rather than colour.
7. If you recoloured an ordinary thread knot through `--l-tone`, set `--l-knot-fill` on it instead.
   The Lead line, and the rule and head of a Thread that is not live, still follow `--l-tone`; a live
   Thread and live knots are always phosphor.

## Moving from beta.6

Beta.7 was not released on its own if its release page does not exist. Follow these steps, then
the steps from beta.7 above.

1. Replace the core and React tarballs with the new files and update the lockfile.
2. If you serve a generated theme from the core tarball, regenerate it and check it matches the
   new pin.
3. Open one Folio page and one dial with your content. Folio circles are round again and buttons
   are flat ink; if you relied on `--lamp-radius-full: 0` for a pill on Folio, square it yourself.
4. Wrap stacked cards in `.l-stack` to give them a gap. Nothing changes for cards you have not wrapped.
5. If you link to `chapters.html` from the browser download, link to `components.html#chapter-rail`
   instead.
6. Leave a separately pinned Diagrams stylesheet as it is.

## Limits

Beta.8 has been checked with headless Playwright browser tests in Chromium, Firefox and WebKit
and with A4 Folio PDFs from headless Chromium. Native Safari, physical printing, a physical phone
and manual assistive technology have not been checked. This is a prerelease and documented
contracts may change in response to feedback.

## After release

Check once from the published files: the GitHub release and the site's `downloads/` match these
checksums, the browser starter's download links resolve, and a pinned consumer's theme, rebuilt from
the beta.8 core, renders a Day focal panel, a Folio page and a dial where its users see it.
