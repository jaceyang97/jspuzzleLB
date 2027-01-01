# Retired puzzle updater

The daily GitHub Actions job was disabled in January 2027. Its definition is kept here as `update-puzzles.yml.disabled`. The website uses the saved files under `public/data/`. No scheduled job fetches new puzzles, sends solver notifications, commits data or calls the deployment hook.

The last [Shadowboxing roster](https://www.janestreet.com/puzzles/2026-12-01-shadowboxing-leaderboard.json) used for this archive was dated January 1, 2027. It contained 909 entries and 903 distinct solver names under the existing normalization rules. The final 62 entries followed the original 847 in the same order. Timestamps record when this project first observed a name.

The Python sources preserve the ranking calculations and historical scraper. The old CLI can overwrite data and send email. For offline verification, run `python -m unittest discover -s scraper/tests -v` from this directory with the dependencies in `requirements.txt`. The tests use local fixtures and mocks.

The [full December snapshot](https://github.com/jaceyang97/jspuzzleLB/tree/4a1632c997167eef5265172149da57750c87da74/public/data) preserves the original first-seen timestamps and rank changes. The same commit retains the [daily activity UI](https://github.com/jaceyang97/jspuzzleLB/tree/4a1632c997167eef5265172149da57750c87da74/src/features/leaderboard) and former client-side ranking code.

The published `stats.json` contains the final rankings, all puzzle counts and twelve months of new and returning solver totals. Individual solve histories come from `data.json` when a visitor opens a profile. The archive test checks the rendered data against the ranking rules without network access.
