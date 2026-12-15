# Engine migration
Use pinned Phaser 3.90.0 for this isolated lab; official docs: https://phaser.io/oss/docs/ and https://phaser.io/download/release/v3.90.0. Consult version-specific APIs, not Phaser 4 examples. Use scenes, texture atlases, tweens and responsive FIT scaling. Keep combat state independent of rendering. Do not modify ascension2 storage until migration tests pass. Require iPad Safari smoke tests, CDN failure handling, asset license review and save regression before merging.
## Current lab
The development lab loads original character and citadel illustrations. Procedural fallbacks remain for failed requests. Phaser 3.90.0 is integrity-pinned. Serve the repository root over a local static server and open phaser-lab.html. Use disposable browser storage.

Run node tests/game.mjs and node nova/mock.test.mjs. With Python Playwright and system Chromium, run python tests/smoke.py /path/to/phaser.min.js using the same CDN artifact referenced in the HTML. The test intercepts browser requests and checks both local pages. A real Safari device remains required for release.
