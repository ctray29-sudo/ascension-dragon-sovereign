import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
from checkpoint import FILES, TYPES, changes, snapshot


class Handoff(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        for name in FILES:
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text('baseline')
        for name in TYPES:
            (self.root / name).mkdir()

    def test_detect_changes(self):
        before = snapshot(self.root)
        (self.root / 'nova/example.mjs').write_text('export default 1')
        (self.root / 'AGENTS.md').write_text('changed')
        (self.root / 'nova/.env').write_text('ignore')
        self.assertEqual(changes(before, snapshot(self.root)), ['AGENTS.md', 'nova/example.mjs'])

    def test_missing_required_file(self):
        (self.root / 'tests/game.mjs').unlink()
        with self.assertRaises(ValueError):
            snapshot(self.root)

    def test_no_symlinks(self):
        (self.root / 'assets/link.png').symlink_to(self.root / 'AGENTS.md')
        with self.assertRaises(ValueError):
            snapshot(self.root)


if __name__ == '__main__':
    unittest.main()
