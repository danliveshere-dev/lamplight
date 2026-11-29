# Publishing 0.1.0-beta.8

> **Only on the maintainer's go for this release.** These commands push to the public repository,
> create a tag and a GitHub release, and deploy the public site. An agent may run them once the
> maintainer has said go for beta.8; without that, agents prepare the release and stop.

The candidate is the reviewed `claude/beta8` branch. It is built on `claude/beta7`, so it carries
every beta.7 change, and it is based on public `main` at the beta.6 publication record. If beta.7 is never published on its own,
beta.8 releases both sets of changes; its notes cover moving from beta.6 as well as from beta.7.

If beta.7 was published first, its publication record is on `main` and not yet on this branch,
so step 1 stops at the ancestry check. Merge `origin/main` into `claude/beta8` first (an agent can
prepare and check that merge; the status lines in `beta-readiness.md` and `TODO.md` will conflict
and should keep beta.7 as public and beta.8 as prepared), then start here.

Run the steps in order from a clean checkout on Node 24, in one shell so the
variables carry through. Stop at the first step that fails and fix it on the branch before going
on.

The order matters. The tag, the build and the GitHub release are all bound to the one commit
that passed the hosted checks, and public `main` moves to that commit only after its release
exists, so the beta.8 download links on `main` never point at a missing release.

## 1. Check the candidate locally

```sh
set -euo pipefail
WORK=$(mktemp -d "${TMPDIR:-/tmp}/lamplight-beta8.XXXXXX")
echo "Evidence folder: $WORK"
git fetch origin
git switch claude/beta8
test -z "$(git status --short)"
git log --oneline origin/main..claude/beta8
git merge-base --is-ancestor origin/main claude/beta8
echo "based on public main"
# Steps 7 and 8 switch to main here. Stop now if another worktree (such as the beta.7 one,
# after publishing beta.7) still has main checked out, before anything is tagged or released.
HERE=$(git rev-parse --show-toplevel)
OTHER=$(git worktree list --porcelain | awk -v here="$HERE" '/^worktree /{w=substr($0,10)} $0=="branch refs/heads/main" && w!=here {print w}')
test -z "$OTHER" || { echo "main is checked out in $OTHER; run: git -C \"$OTHER\" switch --detach"; exit 1; }
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run qa:packages
npm run privacy
npm run beta:check
```

## 2. Push the branch and open a pull request

```sh
set -euo pipefail
git push -u origin claude/beta8
gh pr create --base main --head claude/beta8 \
  --title "Lamplight 0.1.0-beta.8" \
  --body-file docs/release/beta-release-notes.md
```

## 3. Capture the candidate commit, then check its results

Capture the commit first, so the checks you accept are the checks of that exact commit.

```sh
set -euo pipefail
REPO=$(gh repo view --json nameWithOwner --jq .nameWithOwner)   # the public lamplight repository
RELEASE=$(gh pr view claude/beta8 --json headRefOid --jq .headRefOid)
echo "Candidate commit: $RELEASE"
test "$(git rev-parse claude/beta8)" = "$RELEASE"
gh pr checks claude/beta8 --watch --fail-fast
# Every check run and status recorded for $RELEASE itself must have succeeded.
gh api "repos/$REPO/commits/$RELEASE/check-runs" --paginate \
  --jq '.check_runs[] | [.name, .status, .conclusion] | @tsv'
test "$(gh api "repos/$REPO/commits/$RELEASE/check-runs" --paginate \
  --jq '[.check_runs[] | select(.conclusion != "success" and .conclusion != "skipped" and .conclusion != "neutral")] | length')" = 0 || { echo "a check on $RELEASE did not pass"; exit 1; }
gh api "repos/$REPO/commits/$RELEASE/status" --jq '.state'   # success, or pending with no statuses
test "$(gh pr view claude/beta8 --json headRefOid --jq .headRefOid)" = "$RELEASE"
echo "PR head unchanged"
```

The list must include CI on Node 22.23.4 and 24, the Node 20 packed-consumer smoke, package QA
and audit, Chromium, Firefox and WebKit browser checks, CodeQL, dependency review and the Pages
candidate build. If the PR head or the local branch differs from `$RELEASE` at any point, stop:
something was pushed after the candidate was chosen.

## 4. Build twice from the checked commit and compare

```sh
set -euo pipefail
git switch --detach "$RELEASE"
test "$(git rev-parse HEAD)" = "$RELEASE"
test -z "$(git status --short)"
npm ci --ignore-scripts --no-audit --no-fund
npm run beta:build
cp -R .beta "$WORK/first"
npm run beta:build
diff -r "$WORK/first" .beta
echo "identical builds"
grep "\"head\": \"$RELEASE\"" .beta/manifest.json
(cd .beta && shasum -a 256 -c SHA256SUMS)
```

## 5. Tag the checked commit

```sh
set -euo pipefail
git tag -a v0.1.0-beta.8 -m "Lamplight 0.1.0-beta.8 community beta" "$RELEASE"
test "$(git rev-parse 'v0.1.0-beta.8^{commit}')" = "$RELEASE"
test "$(git cat-file -t v0.1.0-beta.8)" = tag
grep -q "\"head\": \"$RELEASE\"" .beta/manifest.json
git push origin v0.1.0-beta.8
```

## 6. Create the GitHub prerelease with the five files

```sh
set -euo pipefail
gh release create v0.1.0-beta.8 --verify-tag --prerelease \
  --title "Lamplight 0.1.0-beta.8" \
  --notes-file docs/release/beta-release-notes.md \
  .beta/lamplight-core-0.1.0-beta.8.tgz \
  .beta/lamplight-react-0.1.0-beta.8.tgz \
  .beta/lamplight-browser-0.1.0-beta.8.zip \
  .beta/SHA256SUMS \
  .beta/manifest.json
gh release download v0.1.0-beta.8 --dir "$WORK/download"
(cd "$WORK/download" && shasum -a 256 -c SHA256SUMS)
cmp "$WORK/download/manifest.json" .beta/manifest.json
echo "manifest matches"
DIGEST=$(shasum -a 256 .beta/manifest.json | cut -d' ' -f1)
echo "Manifest digest: $DIGEST"
```

## 7. Fast-forward public main to the released commit

Only now, with the release in place, does `main` move. Never use GitHub's merge button; it would
create a different commit from the one checked, tagged and released.

```sh
set -euo pipefail
git switch main
git pull --ff-only origin main
git merge --ff-only "$RELEASE"
test "$(git rev-parse HEAD)" = "$RELEASE"
git push origin main
```

If the fast-forward fails, public `main` moved during publication. Stop. Do not rebase: the tag
and release stay on `$RELEASE` as published. Integrate instead, keeping `$RELEASE` in history:

```sh
set -euo pipefail
git switch -c release/beta8-land "$RELEASE"
git merge origin/main            # a merge commit, never a rebase
git merge-base --is-ancestor "$RELEASE" HEAD
echo "released commit kept"
git push -u origin release/beta8-land
```

Open a pull request for it, check it as in step 3, fast-forward `main` to its checked head and
push. In the publication record, say that the tag stays on `$RELEASE` and name the merge commit
that landed it. Then continue with step 8, branching from the new `main`.

## 8. Record the publication in a second fast-forwarded commit

```sh
set -euo pipefail
git switch -c release/beta8-record main
```

Then edit, using `$DIGEST` and `$RELEASE`:

- `scripts/beta/stage-site.mjs`: add `['0.1.0-beta.8', '<manifest digest>'],` after the last
  entry in `releasedManifestHashes` (beta.7 if it was published, otherwise beta.6). Leave the
  earlier pins as they are.
- `docs/release/beta-publication.md`: add a `## Beta.8` section above the newest section (`## Beta.7` or `## Beta.6`), in the same
  shape: the release date, the release link, the tagged source link for `$RELEASE`, the manifest
  digest and the checks that actually passed.
- `docs/release/beta-readiness.md` and `TODO.md`: change the status lines to say beta.8 is public
  and give its release date.

```sh
set -euo pipefail
npm test
npm run privacy
git add scripts/beta/stage-site.mjs docs/release/beta-publication.md docs/release/beta-readiness.md TODO.md
git commit -m "docs(release): record the beta.8 publication and pin its manifest"
git push -u origin release/beta8-record
gh pr create --base main --head release/beta8-record \
  --title "Record the beta.8 publication" --body "Pins the beta.8 release manifest and records the publication."
RECORD=$(gh pr view release/beta8-record --json headRefOid --jq .headRefOid)
test "$(git rev-parse release/beta8-record)" = "$RECORD"
gh pr checks release/beta8-record --watch --fail-fast
test "$(gh api "repos/$REPO/commits/$RECORD/check-runs" --paginate \
  --jq '[.check_runs[] | select(.conclusion != "success" and .conclusion != "skipped" and .conclusion != "neutral")] | length')" = 0 || { echo "a check on $RECORD did not pass"; exit 1; }
test "$(gh pr view release/beta8-record --json headRefOid --jq .headRefOid)" = "$RECORD"
echo "PR head unchanged"
git switch main
git merge --ff-only "$RECORD"
test "$(git rev-parse HEAD)" = "$RECORD"
git push origin main
```

## 9. Deploy the site

Dispatch the publishing run, then find that run by its event and source commit. Do not watch
"the latest run": pushing `main` in step 8 also starts an automatic candidate build.

```sh
set -euo pipefail
git fetch origin
test "$(git rev-parse origin/main)" = "$RECORD" || { echo "main moved after the record; stop"; exit 1; }
SINCE=$(date -u +%Y-%m-%dT%H:%M:%SZ)
gh workflow run pages.yml --ref main -f publish=true
sleep 10
RUN=$(gh run list --workflow pages.yml --event workflow_dispatch --branch main --limit 10 \
  --json databaseId,headSha,createdAt \
  --jq "[.[] | select(.headSha == \"$RECORD\" and .createdAt >= \"$SINCE\")][0].databaseId")
echo "Publishing run: $RUN"
test -n "$RUN" && test "$RUN" != null
test "$(gh run view "$RUN" --json event,headSha,headBranch --jq '[.event, .headSha, .headBranch] | @tsv')" = "$(printf 'workflow_dispatch\t%s\tmain' "$RECORD")"
gh run watch "$RUN" --exit-status
```

If `$RUN` is empty, list the dispatched runs again after a few seconds; never fall back to
another run. The publishing run stages the downloads with `--released`. It fetches the release
files, checks them against the pinned manifest digest and the annotated tag's commit, and fails
rather than deploying anything else.

## 10. Verify the live downloads

```sh
set -euo pipefail
SITE=https://danliveshere-dev.github.io/lamplight/
mkdir "$WORK/live"
for name in lamplight-core-0.1.0-beta.8.tgz lamplight-react-0.1.0-beta.8.tgz \
  lamplight-browser-0.1.0-beta.8.zip SHA256SUMS manifest.json; do
  curl -fsSL -o "$WORK/live/$name" "${SITE}downloads/$name"
done
(cd "$WORK/live" && shasum -a 256 -c SHA256SUMS)
cmp "$WORK/live/manifest.json" "$WORK/download/manifest.json"
echo "live manifest matches"
curl -s -o /dev/null -w '%{http_code}\n' "${SITE}chapters.html"   # expect 404
```

Finally open the live site's Components page in a browser in Night, Day and Folio, at desktop
and phone widths, and check the chapter rail, a dial and a Folio page print preview. Keep
`$WORK` as the evidence for the publication record.
