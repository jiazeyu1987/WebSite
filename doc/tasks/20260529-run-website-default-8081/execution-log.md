# Execution Log

BDD: Website launcher keeps default 4173 -> Given the local Website startup script is run without extra environment configuration, When the launcher computes its target URL, Then it should use `127.0.0.1:4173`.

BDD: Website launcher still supports explicit override -> Given a caller sets `WEBSITE_PORT`, When the launcher starts, Then it should use the provided port instead of a hard-coded default.

START: Created task record before editing `run-website.bat`.

CHECK: User clarified runtime split -> `IntRuoyi` uses `8081`, `Website` uses `4173`.

GREEN: `run-website.bat` default port restored to `4173` while retaining explicit `WEBSITE_PORT` override support.
