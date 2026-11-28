# Changelog

## 0.1.0-beta.7 (community beta, prepared 2026-11-28)

- Made the on-screen Folio sheet opaque so sticky headers, menus and sheets do not show the page through them, and printed Folio on plain white.
- Kept circles round on Folio while boxes and pills stay square, and gave buttons a flat ink treatment.
- Gave stacked panels a default gap that leaves grid rows aligned, added `.l-stack`, made the menu sheet opaque and drew a padded select arrow.
- Added a small button size, arc and round dial forms, app navigation, a dialog sheet, a page header with a date, hairline rows, a stat with a meter and evidence grade badges.
- Added React `Button` `size` and `Gauge` `form` props.
- Retired the Chapters page; the component reference now demonstrates the chapter rail.

## 0.1.0-beta.6 (community beta, 2026-11-28)

- Fixed the browser download landing so its links name its own release files.

- Gave Folio its own on-screen paper and ink treatment without changing the reading size or hiding chapter navigation. Smaller sizes, printed link addresses and chapter page breaks now apply only in print.

- Brought a warmer voice to the site and replaced repeated chapter filler with distinct garden notes.
- Kept published downloads fixed during site-only updates, with tag and checksum verification.

- Updated documentation and tool messages to reflect the public beta, with a publication record and clear labels on historical gate evidence.
- Clarified file downloads, current support and security reporting, and the remaining manual and stable-release work.
- Simplified support and adoption guidance and package introductions while preserving technical contracts and evidence limits.

## 0.1.0-beta.5 (community beta, 2026-11-07)

- Removed ambiguous numeric-token parsing and clarified test-pattern escaping after public code scanning.

- Scoped mode and Folio rules to Lamplight boundaries while retaining inherited and nested modes.
- Preserved React menu keyboard focus across unrelated parent renders.
- Kept chapter navigation and anchor targets readable without JavaScript.
- Added checked release downloads and a manually gated GitHub Pages workflow.
- Updated development dependencies, clean-checkout privacy checks and platform-specific browser baselines.

- Corrected FocalCatch to follow Day paper and ink with a crisp source marker.
- Added rendered Roman-numeral chapter openers and overview pills to the component reference.
- Versioned preview styles by content so refreshed pages load current component and mode rules.

- Added Chapter rail, Chapter opener and Case overview components, with an opt-in scroll-tracking module.
- Aligned rail dots, connecting rules, subsection labels and chapter arguments, with measured header offsets and responsive/print handling.

- Added a compact pill size for segmented controls with an ink underline in Folio.
- Documented and demonstrated a persistent Night, Day and Folio appearance switcher.

## 0.1.0-beta.4 (prepared, not released)

- Clarified navigation between the examples, components and principles pages, with Get started on the landing page.
- Added AI starter guidance for working with the local beta files.

## 0.1.0-beta.3 (prepared, not released)

- Restored the compact Field notes landing and moved expanded Reading, Report and Dashboard compositions to a separate examples guide.
- Added example presets, a lean print view and an active example mode and surface indicator.

## 0.1.0-beta.2 (prepared, not released)

- Added Lead line and Thread patterns, including React bindings and HTML and React guidance.
- Expanded the showcase with reading, report and dashboard examples, plus component and principles reference pages.
- Preserved Panel grain and focal backgrounds in compositions, kept Thread geometry in print, and limited sticky Ledger headings to column headers.

## 0.1.0-beta.1 (prepared, not released)

- Prepared a free community beta as GitHub release files: core and React tarballs and a browser starter ZIP.
- Added Night and Day modes, Ledger and Folio surfaces, and experimental automatic Folio print styling.
- Prepared framework-neutral tokens and CSS, optional fonts and living light, structural React bindings and examples.
- Real Safari, manual assistive technology and physical monochrome print remain unobserved. See the [beta notes](docs/release/beta-release-notes.md).

Beta.5 is distributed through GitHub release files. These package names do not claim an npm namespace.
