# Community beta readiness

Status: **0.1.0-beta.8 is prepared for release** and is not yet published. It builds on 0.1.0-beta.7, which is also prepared and not yet published. 0.1.0-beta.6, released on 28 November 2026, remains the current public beta; the [publication record](beta-publication.md) links its exact source, downloads, deployment and passing hosted checks. The maintainer publishes beta.8 himself by following [the beta.8 publication steps](beta-8-publish.md), whether or not beta.7 is published first. The beta is distributed as files through GitHub. It has its own acceptance checks; the stable-production standard remains unchanged.

## Beta contract

- Version: `0.1.0-beta.8`.
- Release assets: `lamplight-core-0.1.0-beta.8.tgz`, `lamplight-react-0.1.0-beta.8.tgz`, `lamplight-browser-0.1.0-beta.8.zip`.
- Imports: `@lamplight/core` and `@lamplight/react`. Both workspaces remain private; these names make no npm ownership or availability claim. The beta is file distribution, not registry publication.
- The public site serves the same archives, checksums and manifest under `downloads/`. The browser ZIP links to the GitHub release so it does not contain another copy of itself.
- The browser ZIP includes the Field notes landing, an examples guide with Reading, Report and Dashboard compositions and a lean print view, a component reference and a principles guide, plus the full source principles as `principles.md` and AI starter guidance as `ai-starters.md`. It includes the lead line, thread and knot patterns across Night and Day modes and Ledger and Folio surfaces.
- The builder requires a clean committed checkout and verifies that source state does not change during the build. Rebuild and compare the candidate archives and checksums to verify reproducibility.
- Run `npm run beta:check` and `npm run beta:build`, then `node scripts/beta/stage-site.mjs` to verify and stage the archives in the showcase. Inspect the resulting files and consumer paths. Record what actually ran and what passed.
- The maintainer accepted and authorised beta.6 before publication, as with beta.5. He approved the beta.7 scope on 28 November 2026. Beta.8 was prepared from the Day, Night and Folio design work of 29 November 2026. Each publication needs his own acceptance and is run by him, never by an agent.

## Known limitations

Folio was checked in native Safari at desktop and phone widths and as an A4 PDF for beta.6. Beta.7 and beta.8 have so far been checked with headless Playwright browser tests in Chromium, Firefox and WebKit and with A4 Folio PDFs from headless Chromium, not in native Safari. Manual assistive technology, a physical phone and physical monochrome printing have not been checked. Folio remains experimental. Playwright WebKit checks do not establish Safari acceptance. Automated checks help, but the complete interface still needs manual acceptance. See the [browser matrix](gate-4-matrix.md) for earlier observed versions.

Gate 6 remains open. The separate independent dual-provider review remains required for stable production. This beta profile neither passes Gate 6 nor claims stable production acceptance. The [historical program](../../TODO.md) links prior gate evidence; those records describe their own review targets.

The package build omits implementation comments from distributed component CSS while retaining
them in the editable source. Package QA keeps size limits for each layer, the combined CSS and
the archives so that accidental growth is caught. When a deliberate change outgrows a limit, raise
it in the same change and say why; it is not a separate decision. Beta.6 raised the surfaces
limit to 13 KiB and the combined CSS to 74 KiB raw and 12.5 KiB gzip for the on-screen Folio. Beta.7 raised the components limit to 56 KiB raw and 10 KiB gzip for the eight new components and two dial forms, the surfaces limit to 16 KiB raw and 2.5 KiB gzip for the opaque Folio sheet, round circles and flat buttons, and the combined CSS to 92 KiB raw and 15.5 KiB gzip to match. Beta.8 raised the tokens limit to 9 KiB raw and 2.75 KiB gzip for the eight wash pigments, the surfaces limit to 32 KiB raw and 4.5 KiB gzip for the new Day layer and the one-ink Folio (Folio's rules ship twice, once for screen and once for print), the combined CSS to 112 KiB raw and 17.5 KiB gzip, and the unpacked core archive to 740 KiB.
Source-to-distribution CSS syntax equivalence is checked alongside package QA.

## Build and release checks

Full source and example builds require Node 22.23.4 or newer, as required by the patched Astro development dependency. CI checks Node 22.23.4 and 24; Node 20 remains a packed-package consumer smoke test. Browser screenshot baselines are platform-specific so macOS and Linux rendering are compared with their own reviewed images.

The released source passed source, browser, package, licence, privacy and dependency-audit checks. Public CodeQL and dependency review also passed. Earlier private-staging runs of those two scans were skipped; they are retained as historical evidence, not passes. The audit threshold is high severity. The launch audit recorded zero high or critical findings, four moderate and two low findings in development tooling.

The [public site](https://danliveshere-dev.github.io/lamplight/) presents the showcase and downloads, and the [GitHub prerelease](https://github.com/danliveshere-dev/lamplight/releases/tag/v0.1.0-beta.8) provides the release files. Pages builds only the showcase and its verified downloads. To update the live site, a maintainer must run the Pages workflow manually with `publish` enabled on public `main`. It deploys that run's build artefact. Pull requests cannot deploy.

Site-only updates keep the existing release downloads. The publishing workflow stages them with `--released`, which verifies the checksums and the source commit recorded by the annotated release tag. The site can change while the versioned beta archives stay fixed.

The released manifest digest is pinned in the staging script from the publication evidence. A consistently replaced set of release files is rejected even if its checksums agree with one another. A new version needs a separately reviewed manifest pin.
