# Enhanced downloader test build

This work targets upstream Overdrive 1.1.9, source snapshot
`1ebfe47bd1d61886a802da5c9bbc8cb3d348e20b`, and is limited to the shared
native HTTP transfer scheduler. It is not a new game catalog, provider or
user interface. The app title ID remains PPSA99058.

## Changes

- Inspect an HTTP 416 response against the actual requested range, its source
  offset, the expected size, and available HTTP validators.
- If the range is valid and the unsatisfied Content-Range reports the original
  file size, reduce the per-origin adaptive concurrency window. Wait for 20
  quiet seconds after refusals before growing again. The configured upper
  limit and existing per-host caps remain in effect.
- Bound retries for a transient 416; keep the current endpoint initially
  instead of immediately re-resolving it on each refusal.
- Do not classify an invalid range or changed file identity as congestion.
  Continue to enforce the existing integrity checks.
- Extend failure diagnostics with source-relative request start and length.
- Preserve the existing adaptive handling of 408, 429, HTTP 5xx, and
  connection failures. Fixed-concurrency mode remains fixed.

The previously console-tested binary patch was narrower. This is the more
complete source implementation and requires its own hardware test.

## Local tests

With a C++20 compiler, libcurl and OpenSSL development packages:

```sh
CXX=clang++ python3 ps5-react/tools/test_network_policy.py
CXX=clang++ python3 ps5-react/tools/test_range_416.py
CXX=clang++ python3 ps5-react/tools/test_network.py
```

The focused tests use generated local test data only. The 416 integration test
checks a successful transfer under temporary refusals, its exact SHA-256,
and a safely rejected response reporting a changed file size. It does not
contact any catalog, provider, or actual console.

### Local validation results

- Targeted native policy tests: passed in both build modes (GCC, Linux).
- Local HTTP 416 recovery test: passed; the generated 32 MiB file completed
  with the expected SHA-256 and five retries; changed-size responses were
  rejected.
- Extended native networking suite: not completely green. The patched
  run completed the suspension test's file but failed its expected
  retry-count assertion. The unmodified baseline also failed a later
  TLS/refusal-burst test in this environment. These runs do not establish
  full regression-suite success; the timing-sensitive cases need further
  investigation.
- PS5 cross-build and console validation: pending. The workflow builds
  the on-console artifact after the focused tests.

## GitHub Actions

1. Enable Actions in this fork if prompted.
2. Open **Overdrive Enhanced - test build** and choose **Run workflow**.
3. The workflow runs the native policy and HTTP 416 tests before building.
4. Download **Overdrive-Enhanced-1.1.9-test** from the successful run.
5. Test the exFAT image using the original title ID. Back up the current
   installation and keep only one copy visible to the mount scanner.
   Close Overdrive completely before replacing its image. Installing
   this image does not require deleting save data.
6. Test downloads of files you own or have permission to access. Check the
   transfer result and hash, not just instantaneous speed.

The build creates an Actions artifact only, not a public release or draft.
The inherited automatic catalog workflow is gated to the upstream repository.
The built-in app updater still points to the original upstream service; do not
install an upstream update while testing this fork, since that would replace
the modified build. No separate update source is activated.

## Validation and license

No new PS5 hardware claim is made until the source build is tested on the console.
Preserve the upstream project, PS5 React license and all dependency notices.
The application's redistribution permission has not been independently established;
keep the build for personal testing rather than publishing it as a release.
