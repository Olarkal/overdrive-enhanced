# Overdrive Enhanced 1.1.9 — Test 2

Based on the Test 1 fork of upstream Overdrive 1.1.9. Upstream added firmware
support through 14.23 in its 1.1.7 release. Launch of Enhanced Test 1 on FW 14.23
was verified by the tester; Test 2 is a new source build and is not yet console-tested.

## Changes

- Restrict automatic browser-capture probes to the selected provider and existing
  recognised file gateways. Check each redirect before issuing another request.
  An unrelated origin is not trusted merely because its path names a plausible file.
- Refuse a different title ID in the captured file name or redirect before contacting it.
  Keep the existing response-name, range, size and content-type checks.
- Stop when the payload repeats an already-refused candidate, including different
  HTML encodings of the same query separators; retain fresh signed links as distinct.
  Stop after three access refusals (401/403) in one capture, and retain the actual
  previous error if a later scanner attempt times out.
- Report actual 401, 403, 404, 410, 429 and 503 status codes. Do not open a browser
  as an automatic response to a rate limit or service outage on a source page.
  Respect Retry-After and the capture deadline for transient gateway retries.
  Stop on 429 rather than repeatedly asking the same service.
- Report Vikingfile's explicit overload message if it appears instead of usable
  file metadata; report storage SlowDown without sending further requests.
- Notify once on terminal capture failure, with URLs redacted, so the user can
  return from the browser. Forward redacted errors to paired clients and display
  them in the included web client. Preserve the existing direct-link form for
  jobs awaiting browser verification; reject empty or non-HTTPS web form input.
- Keep the native transfer scheduler, Test 1's HTTP 416 changes, catalog, title ID
  and configured connection limits unchanged.

## Limits

The app calls the PS5 system browser launch API, not an embedded webview with
a navigation policy. This change does **not** block the system browser's pop-ups
or advertisements. It filters what the app itself accepts or contacts after a
capture. An unrecognised new legitimate CDN may also be refused; use the normal
manual direct-link flow only for content you have permission to download.
HTTP 403, 429 and 503 are third-party server responses; no client patch can
guarantee access, remove a server limit or make unavailable files available.
No third-party catalogs or additional provider sources are bundled. No server
access restrictions are bypassed.

The existing console Downloads > From a link feature is unchanged. The remote
web client changes require deployment of the updated remote service/client;
they do not modify the upstream hosted website. No new remote service is deployed.

## Validation and build

From the repository root:

```sh
node --test app/state/browser-links.test.mjs app/state/browser-capture-queue.test.mjs app/state/viking-alias.test.mjs app/state/free-host-download.test.mjs app/state/filekeeper-source.test.mjs app/state/source-status.test.mjs remote/test/snapshot-errors.test.mjs
```

Local validation: **209 tests passed, 0 failed** (the focused tests and the wider
queue suite, plus remote snapshot, duplicate and removal tests).
The headless tests use simulated HTTP responses and queue dependencies.
When React is not installed locally, the test-only loader uses a fail-fast UI
stub; production imports/builds are unchanged. These are not hardware tests.
The manually dispatched GitHub Actions workflow runs them in addition to the
existing native HTTP 416 tests and produces the
`Overdrive-Enhanced-1.1.9-test2` artifact containing the exFAT image and checksum.

Close the app completely before replacing its image. Keep the Test 1 image
as a rollback copy outside the mount scanner. Test a small permitted download
first and collect app.log/service.log for failures; do not erase app data.
The upstream application's redistribution permissions remain unverified, so
keep the build for personal testing until permission is established.
