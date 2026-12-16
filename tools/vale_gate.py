"""Run existing offline Vale checks; optionally verify the exact staged Site bytes."""
import argparse
import subprocess
import time
from pathlib import Path

root = Path(__file__).resolve().parents[1]
p = argparse.ArgumentParser()
p.add_argument("--site", type=Path, help="staged static output (does not deploy)")
args = p.parse_args()
checks = [
    ("combat and save regressions", ["node", "--test", "tests/chapter.mjs", "tests/game.mjs", "tests/vale_chains.mjs", "tests/glassfire.mjs", "tests/impact.mjs", "tests/crucible.mjs", "tests/appearance.mjs", "tests/mantle.mjs", "tests/duelist.mjs", "tests/warden-raiment.mjs", "tests/field-kits.mjs", "tests/rig-batches.mjs"]),
    ("checkpoint integrity", ["python3", "-B", "tools/checkpoint.py"]),
    ("checkpoint regressions", ["python3", "-B", "tests/checkpoint_test.py"]),
    ("patch whitespace", ["git", "diff", "--check"]),
    ("touch, bosses, rematch, roll, assets", ["python3", "-B", "tests/vale_chapter_smoke.py"]),
]
start = time.monotonic()
if args.site:
    mapping = {"valley/combat.html": "index.html"}
    for name in ("combat.js", "ashfang.mjs", "glassfire.mjs", "impact.mjs", "crucible.mjs", "appearance.mjs", "mantle.mjs", "duelist.mjs", "warden-raiment.mjs", "field-kits.mjs", "rig-batches.mjs", "chapter.mjs", "chains.mjs", "dragonbound.js", "three.js", "THREE-LICENSE.txt",
                 "aerial_grass_rock.webp", "rocky_trail.webp", "dusk.webp"):
        mapping["valley/" + name] = name
    for name in ("female.bin", "young_lightskinned_female_diffuse.webp", "bluegreen_eye.webp",
                 "eyebrow003.webp", "eyelashes01.webp", "ponytail01_diffuse.webp",
                 "LICENSE.ASSETS.md", "PROVENANCE.md", "male.bin", "young_lightskinned_male_diffuse.webp", "short02_diffuse.webp"):
        mapping["portraits/" + name] = "portraits/" + name
    for source, output in mapping.items():
        if (root / source).read_bytes() != (args.site / output).read_bytes():
            raise SystemExit("Staged file differs from tested checkout: " + output)
    print(f"PASS: {len(mapping)} staged files match the tested checkout", flush=True)
for label, cmd in checks:
    t = time.monotonic()
    subprocess.run(cmd, cwd=root, check=True, timeout=120)
    print(f"PASS: {label} ({time.monotonic()-t:.1f}s)", flush=True)
print(f"PASS: complete gate in {time.monotonic()-start:.1f}s; no physical iPad performance claim")
