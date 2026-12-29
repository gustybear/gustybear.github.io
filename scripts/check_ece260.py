#!/usr/bin/env python3
"""Check public archive isolation, starter failures and board-top elaboration."""
from pathlib import Path
import hashlib
import json
import os
import subprocess
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DOWNLOADS = ROOT / 'static/downloads/ece260-spring2027'


def run(args, cwd):
    return subprocess.run(args, cwd=cwd, text=True, capture_output=True, timeout=120)


def check_archive(path, wanted):
    with zipfile.ZipFile(path) as archive, tempfile.TemporaryDirectory(prefix='ece260-check-') as directory:
        for name in archive.namelist():
            parts = Path(name).parts
            assert parts[0] == 'student' and '..' not in parts and not Path(name).is_absolute(), name
            assert not any(w in name.lower() for w in ('instructor', '_solution', 'answer_key')), name
            assert not any(p in parts for p in ('build', 'projects', '__pycache__', '.git')), name
        manifest = json.loads(archive.read('student/SOURCES.json'))
        assert set(archive.namelist()) == {'student/' + n for n in manifest} | {'student/SOURCES.json'}
        for name, digest in manifest.items():
            data = archive.read('student/' + name)
            assert hashlib.sha256(data).hexdigest() == digest, name
            assert data == (DOWNLOADS / 'student' / name).read_bytes(), name
        archive.extractall(directory)
        base = Path(directory) / 'student'
        assert {p.name for p in (base / 'labs').iterdir()} == set(wanted)
        for lab in wanted:
            meta = json.loads((base / 'labs' / lab / 'manifest.json').read_text())
            for edit in meta['student_edit_files']:
                assert 'TODO' in (base / 'labs' / lab / edit).read_text()
        if len(wanted) != 1:
            return
        lab = wanted[0]
        n = str(int(lab[3:]))
        command = [sys.executable, str(base / 'scripts/run_lab.py')]
        test = run(command + ['--all'], base)
        assert test.returncode != 0 and 'FATAL:' in test.stdout and 'COMPILE FAIL' not in test.stdout, test.stdout + test.stderr
        assert test.stdout.count('TEST FAIL') == 1, test.stdout
        board = run(command + ['--lab', n, '--board'], base)
        assert board.returncode == 0 and 'COMPILE PASS' in board.stdout, board.stdout + board.stderr
        exported = run([sys.executable, str(base / 'scripts/export_project.py'), '--lab', n], base)
        assert exported.returncode == 0, exported.stdout + exported.stderr
        project = base / 'projects' / lab
        assert 'board = basys3' in (project / 'apio.ini').read_text()
        assert (project / 'basys3.xdc').is_file()
        # Match the Apio synthesis-front-end preprocessor define, using Icarus elaboration here.
        compiler = os.environ.get('IVERILOG', 'iverilog')
        compiled = run([compiler, '-g2012', '-DSYNTHESIS', '-s', meta['board_top'], '-o', str(base / 'board.vvp'), *map(str, sorted((project / 'rtl').glob('*.sv')))], project)
        assert compiled.returncode == 0, compiled.stdout + compiled.stderr
        print(f'{lab}: isolated ZIP, expected TODO failure, board elaboration and export passed', flush=True)


def main():
    for n in range(1, 16):
        lab = f'lab{n:02d}'
        check_archive(DOWNLOADS / f'ece260-{lab}-starter.zip', [lab])
    check_archive(DOWNLOADS / 'ece260-all-starters.zip', [f'lab{n:02d}' for n in range(1, 16)])
    print('All 16 public downloads verified. This does not test FPGA place-and-route or physical hardware.')


if __name__ == '__main__':
    main()
