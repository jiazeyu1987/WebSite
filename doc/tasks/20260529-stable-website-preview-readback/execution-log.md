# Execution Log

BDD: local Website launcher uses a stable preview runtime -> Given manual showroom publish must verify Website public readback on `4173` / When the local Website launcher starts the public site runtime / Then it must use a production-like preview server instead of the Vite dev server event loop.

BDD: local backend restart waits for Website readback readiness -> Given local runtime-control starts the Website component for publish verification / When startup completes / Then the launcher must not report success until the Website preview runtime responds on the canonical scoped release path.

RED: `npx vitest run tests/run-website-bat.test.js` -> FAIL, `run-website.bat` still launched `npm run dev` and had no stable preview startup contract.

GREEN: `npx vitest run tests/run-website-bat.test.js` -> PASS.

GREEN: `powershell -ExecutionPolicy Bypass -File D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\script\deploy\restart-int-ruoyi-local.ps1 -Component website` -> PASS, runtime-control restarted Website and the listener on `4173` now runs `npm run preview` / `vite.js preview`.

GREEN: repeated `Invoke-WebRequest http://127.0.0.1:4173/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> PASS, 5/5 requests returned `200` in `64ms`, `24ms`, `23ms`, `23ms`, and `23ms`.

GREEN: `Invoke-WebRequest http://127.0.0.1:4173/showroom` -> PASS, `200 text/html`.
