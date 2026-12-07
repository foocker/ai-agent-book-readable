"""Verify the five optional experiments and their retained source/evidence files offline."""
from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--hashes', action='store_true', help='Verify all imported files against their retained SHA-256 hashes')
    parser.add_argument('--experiment', help='Verify one experiment, such as 3-5')
    args = parser.parse_args()
    manifest = json.loads((ROOT / 'experiments.json').read_text(encoding='utf-8'))
    selected = [e for e in manifest['experiments'] if not args.experiment or e['number'] == args.experiment]
    if not selected:
        parser.error('Unknown experiment')
    errors = []
    for experiment in selected:
        for relative in [experiment['guide'], *experiment['sources']]:
            if not (ROOT / relative).exists():
                errors.append(f"{experiment['number']}: missing {relative}")
    book = '\n'.join((ROOT / f'chapter{i}.md').read_text(encoding='utf-8') for i in range(1, 11))
    retained = set(re.findall(r'^> \*\*实验 (\d+-\d+)', book, re.MULTILINE))
    indexed = {e['number'] for e in manifest['experiments']}
    if retained != indexed:
        errors.append(f'Book/experiment index mismatch: {sorted(retained ^ indexed)}')
    if args.hashes:
        imported = json.loads((ROOT / 'experiment-files.json').read_text(encoding='utf-8'))
        for item in imported['files']:
            path = ROOT / item['path']
            if not path.exists():
                errors.append(f"Missing imported file: {item['path']}")
                continue
            if hashlib.sha256(path.read_bytes()).hexdigest() != item['sha256']:
                errors.append(f"Changed imported file: {item['path']}")
        print(f"Checked {len(imported['files'])} imported source and evidence hashes.")
    if errors:
        print('\n'.join(errors))
        return 1
    print(f"Verified {len(selected)} experiments and their local guides and sources.")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
