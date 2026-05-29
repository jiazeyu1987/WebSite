# Execution Log

BDD: local preview runtime has an explicit release-cache policy -> Given local showroom releases now exceed the generic 1GB browser threshold for atomic upgrade installs / When the Website preview launcher starts the local runtime / Then it must set an explicit local cache ceiling and retention policy sized for the local preview use case.

BDD: local preview activates the newest release instead of staying on the old one after quota errors -> Given a new release is available and the old local release is still active / When the local Website runtime starts with the stable preview cache policy / Then it should be able to activate the newest release rather than failing with `SHOWROOM_RELEASE_QUOTA_EXCEEDED`.

RED: `npx vitest run tests/run-website-bat.test.js` -> FAIL, `run-website.bat` still lacked explicit local preview settings for `VITE_MAX_LOCAL_CACHE_BYTES` and `VITE_MAX_LOCAL_RELEASES`.

GREEN: `npx vitest run tests/run-website-bat.test.js` -> PASS.

GREEN: `cmd /c D:\ProjectPackage\Website\run-website.bat` -> PASS, local preview runtime restarted on `4173`.

GREEN: Playwright runtime state probe after restart -> PASS, after the initial staging window the local browser runtime reported:
- `loadState=ready`
- `activeReleaseId=20260529T144008Z-9968d48ea3c2`
- `syncFailure=null`
- only one installed release record, state `active`

GREEN: local browser runtime body text -> PASS, the page rendered the showroom shell instead of remaining stuck in a quota error state.
