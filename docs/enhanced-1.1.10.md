# Overdrive Enhanced 1.1.10 — test 1

Three-way source merge of upstream 1.1.9, the Enhanced Test 2 source tree, and
the supplied upstream 1.1.10 snapshot.

- Retains the original title ID and firmware support through 14.23, inherited
  from upstream 1.1.7. The Enhanced 1.1.10 image still needs console testing.
- Includes the upstream 1.1.10 source selection and built-in catalog changes
  from the supplied source snapshot. No additional external catalog was fetched.
- Keeps the Enhanced native adaptive connection policy, 64-connection global
  budget, host-specific caps, and validated HTTP 416 recovery.
- Keeps the browser-capture allowlist, redirect checks, filename/title checks,
  and safe reporting of source failures from Enhanced 1.1.9 Test 2.
- The direct-source resolver stops at HTTP 429 and terminal HTTP errors; a
  transient HTTP failure or connection error may be retried at most three
  times with a 5/15/30-second backoff. An advertised Retry-After is honored
  (including its HTTP date form), or the attempt ends if the wait exceeds
  60 seconds. No browser fallback is triggered solely by overload.
- Preserves upstream's new queue progress and long URL handling. The PS5
  browser's navigation and ads remain outside this application's control.
- Catalog crawling remains restricted to upstream. The remote web client
  requires deployment separately; no third-party service was changed.

Test with permitted files only. Service overload and access refusals are
server decisions, not defects that a client can guarantee to remove. No
firmware offsets were added or changed. The upstream automatic update feed
remains unchanged; installing an upstream update can replace the Enhanced image.

The workflow is manual and produces `Overdrive-Enhanced-1.1.10-test1`
(Overdrive.exfat and SHA256SUMS.txt). It does not publish a release.
Keep the previous working image as a rollback copy outside the mount scanner.

## Local validation

- 226 focused and wider queue/source/remote-snapshot tests passed; the 8
  headless catalog/facet tests passed after adding test-only asset handling.
- All three native regression scripts passed with the available Linux compiler:
  network policy, localhost HTTP 416 and browser matcher/scanner.
- A wider JavaScript run had 472 passing tests, one skipped and seven failures;
  six relay/server test files require the unavailable `ws` dependency, and
  the seventh was the headless asset-import issue fixed above. No remote
  integration or PS5 hardware verification is claimed.
- No PS5 toolchain build was run locally. The GitHub workflow uses LLVM 18 and
  Node 22, whereas these local native and JavaScript checks used GCC and Node 24.
