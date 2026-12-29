#!/usr/bin/env python3
"""Rebuild public ECE 260 downloads from a strict student-source allowlist."""
from pathlib import Path
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'static/downloads/ece260-spring2027'
STUDENT = DEST / 'student'
SUFFIXES = {'.sv', '.v', '.md', '.json', '.hex', '.mem', '.csv', '.xdc', '.py'}


def sources(labs):
    paths = [STUDENT / name for name in ('README.md', 'START_HERE.md', '.gitignore')]
    for folder in [STUDENT / 'common', STUDENT / 'scripts', *[STUDENT / 'labs' / lab for lab in labs]]:
        for path in sorted(folder.rglob('*')):
            if not path.is_file() or '__pycache__' in path.parts:
                continue
            if path.suffix not in SUFFIXES:
                raise ValueError(f'Unexpected source type: {path}')
            if any(word in path.name.lower() for word in ('solution', 'instructor', 'answer_key')):
                raise ValueError(f'Private-looking filename rejected: {path}')
            paths.append(path)
    for lab in labs:
        meta = json.loads((STUDENT / 'labs' / lab / 'manifest.json').read_text())
        for name in meta['student_edit_files']:
            if 'TODO' not in (STUDENT / 'labs' / lab / name).read_text():
                raise ValueError(f'Student TODO missing: {lab}/{name}')
    return sorted(set(paths))


def archive(name, labs):
    paths = sources(labs)
    manifest = {str(p.relative_to(STUDENT)): hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}
    with zipfile.ZipFile(DEST / name, 'w', compression=zipfile.ZIP_DEFLATED) as out:
        for path in paths:
            info = zipfile.ZipInfo('student/' + path.relative_to(STUDENT).as_posix(), (2026, 12, 29, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            out.writestr(info, path.read_bytes())
        info = zipfile.ZipInfo('student/SOURCES.json', (2026, 12, 29, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        out.writestr(info, json.dumps(manifest, indent=2) + '\n')
    return len(paths)


def main():
    labs = [f'lab{n:02d}' for n in range(1, 16)]
    for lab in labs:
        count = archive(f'ece260-{lab}-starter.zip', [lab])
        print(f'{lab}: {count} student files')
    print(f'All labs: {archive("ece260-all-starters.zip", labs)} student files')


if __name__ == '__main__':
    main()
