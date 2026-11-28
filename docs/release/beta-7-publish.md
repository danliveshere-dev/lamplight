# Publishing 0.1.0-beta.7

> **Maintainer only. An agent must not run any of these commands.** They push to the public
> repository, create a tag and a GitHub release, and deploy the public site. Agents prepare the
> release and stop; the maintainer runs every step below himself.

The candidate is the reviewed `claude/beta7` branch, based on public `main` at the beta.6
publication record. Run the steps in order from a clean checkout on Node 24. Stop at the first
step that fails and fix it on the branch before going on.

## 1. Check the candidate locally

```sh
git fetch origin
git switch claude/beta7
git status --short            # must print nothing
git log --oneline origin/main..claude/beta7
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run qa:packages
npm run privacy
npm run beta:check
```

## 2. Push the branch and open a pull request

```sh
git push -u origin claude/beta7
gh pr create --base main --head claude/beta7 \
  --title "Lamplight 0.1.0-beta.7" \
  --body-file docs/release/beta-release-notes.md
```

## 3. Wait for the hosted checks

```sh
gh pr checks claude/beta7 --watch
```

Every check must pass: CI on Node 22.23.4 and 24, the Node 20 packed-consumer smoke, package QA
and audit, Chromium, Firefox and WebKit browser checks, CodeQL, dependency review and the Pages
candidate build.

## 4. Fast-forward main locally and push it

Never use GitHub's merge button; it would create a different commit from the one checked here.

```sh
git switch main
git pull --ff-only origin main
git merge --ff-only claude/beta7
git push origin main
RELEASE=$(git rev-parse HEAD)
echo "$RELEASE"
```

## 5. Tag the release commit

```sh
git tag -a v0.1.0-beta.7 -m "Lamplight 0.1.0-beta.7 community beta" "$RELEASE"
git push origin v0.1.0-beta.7
git cat-file -t v0.1.0-beta.7    # must print: tag
```

## 6. Build twice and compare

The builder needs the clean, committed tree at the tag.

```sh
git status --short               # must print nothing
npm run beta:build
rm -rf ../lamplight-beta7-first && cp -R .beta ../lamplight-beta7-first
npm run beta:build
diff -r ../lamplight-beta7-first .beta && echo "identical builds"
grep "\"head\": \"$RELEASE\"" .beta/manifest.json
(cd .beta && shasum -a 256 -c SHA256SUMS)
```

## 7. Create the GitHub prerelease with the five files

```sh
gh release create v0.1.0-beta.7 --verify-tag --prerelease \
  --title "Lamplight 0.1.0-beta.7" \
  --notes-file docs/release/beta-release-notes.md \
  .beta/lamplight-core-0.1.0-beta.7.tgz \
  .beta/lamplight-react-0.1.0-beta.7.tgz \
  .beta/lamplight-browser-0.1.0-beta.7.zip \
  .beta/SHA256SUMS \
  .beta/manifest.json
rm -rf ../lamplight-beta7-download
gh release download v0.1.0-beta.7 --dir ../lamplight-beta7-download
(cd ../lamplight-beta7-download && shasum -a 256 -c SHA256SUMS)
cmp ../lamplight-beta7-download/manifest.json .beta/manifest.json && echo "manifest matches"
shasum -a 256 .beta/manifest.json   # the digest to pin in step 8
```

## 8. Record the publication in a second fast-forwarded commit

```sh
git switch -c release/beta7-record main
```

Then edit, using the digest from step 7 and the release commit from step 4:

- `scripts/beta/stage-site.mjs`: add `['0.1.0-beta.7', '<manifest digest>'],` after the beta.6
  entry in `releasedManifestHashes`. Leave the beta.5 and beta.6 pins as they are.
- `docs/release/beta-publication.md`: add a `## Beta.7` section above `## Beta.6`, in the same
  shape: the release date, the release link, the tagged source link for `$RELEASE`, the manifest
  digest and the checks that actually passed.
- `docs/release/beta-readiness.md` and `TODO.md`: change the status lines to say beta.7 is public
  and give its release date.

```sh
npm test
npm run privacy
git add scripts/beta/stage-site.mjs docs/release/beta-publication.md docs/release/beta-readiness.md TODO.md
git commit -m "docs(release): record the beta.7 publication and pin its manifest"
git push -u origin release/beta7-record
gh pr create --base main --head release/beta7-record \
  --title "Record the beta.7 publication" --body "Pins the beta.7 release manifest and records the publication."
gh pr checks release/beta7-record --watch
git switch main
git merge --ff-only release/beta7-record
git push origin main
```

## 9. Deploy the site

```sh
gh workflow run pages.yml --ref main -f publish=true
gh run list --workflow pages.yml --limit 1
gh run watch "$(gh run list --workflow pages.yml --limit 1 --json databaseId --jq '.[0].databaseId')"
```

The publishing run stages the downloads with `--released`. It fetches the release files, checks
them against the pinned manifest digest and the annotated tag's commit, and fails rather than
deploying anything else.

## 10. Verify the live downloads

```sh
SITE=https://danliveshere-dev.github.io/lamplight/
rm -rf ../lamplight-beta7-live && mkdir ../lamplight-beta7-live && cd ../lamplight-beta7-live
for name in lamplight-core-0.1.0-beta.7.tgz lamplight-react-0.1.0-beta.7.tgz \
  lamplight-browser-0.1.0-beta.7.zip SHA256SUMS manifest.json; do
  curl -fsSLO "${SITE}downloads/$name"
done
shasum -a 256 -c SHA256SUMS
cmp manifest.json ../lamplight-beta7-download/manifest.json && echo "live manifest matches"
curl -s -o /dev/null -w '%{http_code}\n' "${SITE}chapters.html"   # expect 404
cd -
```

Finally open the live site's Components page in a browser in Night, Day and Folio, at desktop
and phone widths, and check the chapter rail, a dial and a Folio page print preview.
