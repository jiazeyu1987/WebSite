# Backend API Evidence

## Scope

Manual showroom release publish endpoint and release publisher service.

## Contract

After a release is persisted and the scoped current pointer is switched, the publish path must read back the scoped current release through the configured public Website origin and verify `releaseId` and `manifestHash` before returning success.

## BDD

BDD: Public read-back success -> Given a new release is published, When the public Website current endpoint returns matching JSON, Then the API returns success.
BDD: Public read-back mismatch -> Given a new release is published, When the public Website current endpoint returns HTML, an error status, malformed JSON, or mismatched identifiers, Then the API fails fast and does not report success.
BDD: Missing public origin -> Given the public Website origin is missing, When publishing is requested, Then the API fails fast with a configuration error.

## RED

RED: `mvn -pl yudao-module-showroom "-Dtest=ShowroomReleaseAdminPublishIntegrationTest,ShowroomReleaseCurrentApiTest" test` -> FAIL, `ShowroomPublicReleaseReadbackVerifier` was missing.

## GREEN

GREEN: `mvn -pl yudao-module-showroom -am "-Dtest=ShowroomPublicReleaseReadbackVerifierTest,ShowroomReleaseAdminPublishIntegrationTest,ShowroomReleaseCurrentApiTest" "-Dsurefire.failIfNoSpecifiedTests=false" test` -> PASS, 12 tests.

## Verification

The admin publish path now requires a read-back verifier bean and calls it with `siteKey`, `stage`, `releaseId`, `manifestHash`, and `rootDocumentId` before returning success. The real verifier fetches current, manifest, and root document from `showroom.release.public-website-origin` and fails on non-JSON, HTTP errors, or mismatched identifiers. The scoped current response now uses `Cache-Control: no-store`.

## Validation

The backend contract is validated by publish integration tests, current API cache-header tests, and verifier unit tests against a local HTTP server.

## Blockers

- None for backend targeted verification.
