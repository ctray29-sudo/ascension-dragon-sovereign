"""Check or explicitly refresh an offline development handoff. No network or shell."""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / 'docs' / 'checkpoint.json'
# Keep user data, local environment settings and unrelated repositories out of snapshots.
FILES = ('AGENTS.md', 'phaser-lab.html', 'docs/ENGINE.md', 'docs/NOVA-2.md',
         'docs/RESUME.md', 'docs/STATUS.md', 'docs/PROGRESS.md', 'docs/SCOUT.md', 'docs/SKILLS.md',
         'docs/SKILL-SECURITY.md', 'tests/game.mjs', 'tests/smoke.py', 'tests/capabilities.mjs',
         'tools/checkpoint.py', 'tests/checkpoint_test.py', 'docs/VALE-CHAPTER.md',
         'docs/REGION-DIRECTION.md', 'valley/ashfang.mjs', 'valley/glassfire.mjs', 'valley/impact.mjs', 'valley/crucible.mjs', 'valley/appearance.mjs', 'valley/mantle.mjs', 'valley/duelist.mjs', 'valley/warden-raiment.mjs', 'valley/field-kits.mjs', 'valley/rig-batches.mjs', 'tests/rig-batches.mjs', 'tests/rig_render_measure.py', 'tests/field-kits.mjs', 'tests/warden-raiment.mjs', 'tests/duelist.mjs', 'tests/mantle.mjs', 'tests/appearance.mjs', 'tests/crucible.mjs', 'tests/impact.mjs', 'tests/glassfire.mjs', 'valley/combat.html', 'valley/combat.js', 'valley/chapter.mjs', 'valley/dragonbound.js',
         'portraits/female.bin', 'portraits/young_lightskinned_female_diffuse.webp',
         'portraits/bluegreen_eye.webp', 'portraits/eyebrow003.webp', 'portraits/eyelashes01.webp',
         'portraits/ponytail01_diffuse.webp', 'portraits/male.bin', 'portraits/short02_diffuse.webp',
         'portraits/young_lightskinned_male_diffuse.webp', 'portraits/PROVENANCE.md', 'portraits/LICENSE.ASSETS.md',
         'tests/chapter.mjs', 'tests/vale_chains.mjs', 'valley/chains.mjs', 'tests/vale_chapter_smoke.py', 'tools/vale_gate.py', 'docs/VALE-OPERATIONS.md')
TYPES = {'assets': {'.webp', '.png', '.md'}, 'nova': {'.html', '.mjs', '.css'}}


def snapshot(root):
    paths = [root / name for name in FILES]
    for folder, suffixes in TYPES.items():
        base = root / folder
        if base.is_symlink() or not base.is_dir():
            raise ValueError('Expected project folder ' + folder)
        paths.extend(p for p in base.iterdir() if p.suffix in suffixes)
    hashes = {}
    for p in paths:
        if p.is_symlink() or p.parent.is_symlink() or not p.is_file():
            raise ValueError('Missing or unsafe project file ' + str(p.relative_to(root)))
        hashes[p.relative_to(root).as_posix()] = hashlib.sha256(p.read_bytes()).hexdigest()
    return hashes


def changes(before, after):
    return sorted(k for k in before.keys() | after.keys() if before.get(k) != after.get(k))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--refresh', action='store_true', help='record reviewed files')
    args = parser.parse_args()
    if MANIFEST.is_symlink() or MANIFEST.parent.is_symlink():
        raise SystemExit('Unsafe manifest path')
    current = snapshot(ROOT)
    if args.refresh:
        MANIFEST.write_text(json.dumps(current, indent=2, sort_keys=True) + '\n')
    diff = changes(json.loads(MANIFEST.read_text()), current)
    if diff:
        raise SystemExit('Review changed paths before resuming: ' + ', '.join(diff))
    print(len(current), 'handoff files match. Review git status and rerun tests separately.')
