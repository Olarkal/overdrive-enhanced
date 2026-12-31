# Overdrive Enhanced 1.2.1 — test 1

Base: upstream MyLuxy/overdrive tag v1.2.1 (b447b32c089118e440ccfe821ddcb33168df471a).
Enhanced changes were merged from Olarkal/overdrive-enhanced (41e2daf, based on 1.1.10).

## Changes

- Retains upstream 1.2.1 catalog and source support, partial-download recovery, HTTP 429 cooldown and Retry-After handling.
- Restores Enhanced adaptive handling of HTTP 416, with bounded retries, validation and preservation of downloaded data.
- Restores explicit, redacted source and transfer failure diagnostics, including the paired remote.
- Defaults to the console browser for fresh settings. The built-in browser remains available as an opt-in setting, effective after restarting Overdrive. Existing explicitly saved choices are retained. The built-in browser crash guard remains active.
- Distinguishes browser process identification failures without weakening capture safety checks. A source's own access checks are still required.
- Checks releases on the Enhanced fork rather than automatically offering upstream images.
- Manual GitHub Actions test builds produce an artifact, not a release.

## Validation

- 150 selected host JavaScript tests passed.
- Native connection policy, local HTTP 416 recovery (including exact byte/hash verification), browser capture matcher and native HTTP/TLS test suite passed.
- Focused local HTTP 429 cooldown, cancellation and byte-identical resume passed.
- Native host tests used g++. The CI toolchain uses clang++-18.
- The PS5-specific executable/exFAT image has not been built or tested on hardware here. In particular, firmware 14.23 browser redirects and link capture still require real-console validation. These changes do not guarantee that every file host works.

## Source overlay revision 2

The original overlay is not a complete upstream update. A new CI preflight checks that
the checkout descends from the 1.2.1 release commit, then checks ten unchanged upstream
dependencies before spending time installing the toolchain. This detects mixed
1.1.10/1.2.1 source trees rather than trying to compile incompatible headers.

## Applying the source overlay through GitHub

1. Preserve the previous main branch in a backup branch (e.g. backup-1.1.10-enhanced). Verify that the backup still points to your previous Enhanced commit.
2. Prepare main from upstream v1.2.1, not a later upstream version. If using Sync fork, verify upstream main is v1.2.1 or a compatible descendant. As checked on 2026-12-31, upstream main 6abcbb3 follows the v1.2.1 commit through release-feed commit 14bcca2 and a catalog-only commit; the checked source dependencies are unaffected. Do not discard until your backup is verified.
3. Extract the source-update ZIP locally. Upload its contents with their directory paths preserved to the root of your fork's main branch. Include the hidden .github directory. This is an overlay, not an installable PS5 image, and must not be applied to 1.1.10 or a different upstream revision.
4. In Actions select **Overdrive Enhanced - test build**, then **Run workflow** for main (not Re-run jobs on an old commit).
5. Once green, download **Overdrive-Enhanced-1.2.1-test1** from Artifacts. It contains Overdrive.exfat, SHA256SUMS.txt and the build receipt.
6. Back up the currently working application and its data/queue first, then test the new image. Do not erase game saves, downloaded data or existing settings just to test this build. Compare normal console browser and built-in browser separately, restarting Overdrive after changing the mode. Test a permitted file from a source.
7. If a failure persists, collect app.log and service.log, identifying the build and browser mode, and exclude private URLs/tokens from shared logs. Publish a release only after actual hardware tests.

The application version remains 1.2.1; the startup log also identifies Enhanced test1.
