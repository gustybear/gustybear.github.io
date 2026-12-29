#!/usr/bin/env python3
"""Synthesize public starter board tops; this is not a functional solution check."""
from pathlib import Path
import json
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
STUDENT = ROOT / 'static/downloads/ece260-spring2027/student'


def main():
    with tempfile.TemporaryDirectory(prefix='ece260-synth-') as directory:
        for lab in sorted((STUDENT / 'labs').iterdir()):
            meta = json.loads((lab / 'manifest.json').read_text())
            files = sorted((STUDENT / 'common/rtl').glob('*.sv')) + sorted((lab / 'rtl').glob('*.sv'))
            inputs = ' '.join('"' + str(p) + '"' for p in files)
            script = f'read_verilog -sv {inputs}; synth_xilinx -family xc7 -top {meta["board_top"]}; check -assert'
            result = subprocess.run(['yosys', '-Q', '-T', '-p', script], cwd=directory, text=True, capture_output=True, timeout=300)
            if result.returncode:
                print(result.stdout + result.stderr)
                raise SystemExit(f'{lab.name}: synthesis failed')
            print(f'{lab.name}: public starter synthesized for xc7 (not place-and-route)', flush=True)


if __name__ == '__main__':
    main()
