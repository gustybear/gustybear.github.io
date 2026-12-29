#!/usr/bin/env python3
"""Portable Icarus test runner. Run from any directory; no third-party Python modules."""
from pathlib import Path
import argparse, json, os, shutil, subprocess, sys

BASE=Path(__file__).resolve().parents[1]
def files_for(lab):
    sources=sorted((BASE/'common/rtl').glob('*.sv'))
    for src in sorted((lab/'rtl').glob('*')):
        if src.suffix not in ('.v','.sv'): continue
        sources.append(src)
    return sources

def run_one(n,args):
    name=f'lab{n:02d}';lab=BASE/'labs'/name
    meta=json.loads((lab/'manifest.json').read_text())
    out=BASE/'build'/name/'student'
    out.mkdir(parents=True,exist_ok=True)
    if args.board and not meta['board']:
        print(f'SKIP {name}: simulation-only architecture lab');return True
    top=meta['board_top'] if args.board else meta['sim_top']
    sources=files_for(lab)
    if not args.board:sources += sorted((lab/'sim').glob('*.sv'))
    compiler=os.environ.get('IVERILOG','iverilog'); runtime=os.environ.get('VVP','vvp')
    prefix=['apio','raw','--'] if args.apio else []
    command=prefix+[compiler,'-g2012','-Wall','-s',top,'-o',str(out/'sim.vvp')]
    if args.waves and not args.board:
        wave=out/'wave_dump.sv'
        wave.write_text(f'`timescale 1ns/1ps\nmodule wave_dump; initial begin '
                        f'$dumpfile("wave.vcd");$dumpvars(0,{top});end endmodule\n')
        sources.append(wave);command+=['-s','wave_dump']
    command += [str(p) for p in sources]
    # Auxiliary trace files remain relative to the lab directory.
    compiled=subprocess.run(command,cwd=lab,text=True,capture_output=True,timeout=120)
    (out/'compile.log').write_text(compiled.stdout+compiled.stderr)
    if compiled.returncode:
        print(f'COMPILE FAIL {name}\n{compiled.stdout}{compiled.stderr}');return False
    if args.compile_only or args.board:
        print(f'COMPILE PASS {name} {top}');return True
    executed=subprocess.run(prefix+[runtime,str(out/'sim.vvp')],cwd=lab,text=True,capture_output=True,timeout=120)
    log=executed.stdout+executed.stderr;(out/'test.log').write_text(log)
    ok=executed.returncode==0 and f'PASS {name}' in log
    print(log.strip())
    if args.waves and (lab/'wave.vcd').exists():shutil.move(str(lab/'wave.vcd'),str(out/'wave.vcd'))
    if not ok:print(f'TEST FAIL {name}; see {out}')
    return ok

def main():
    p=argparse.ArgumentParser(description=__doc__)
    g=p.add_mutually_exclusive_group(required=True);g.add_argument('--lab',type=int,choices=range(1,16));g.add_argument('--all',action='store_true')
    p.add_argument('--compile-only',action='store_true');p.add_argument('--board',action='store_true',help='Elaborate board top; no simulation or FPGA build')
    p.add_argument('--waves',action='store_true');p.add_argument('--apio',action='store_true',help='Find Icarus through apio raw')
    args=p.parse_args();results=[]
    available = sorted(int(p.name[3:]) for p in (BASE/'labs').glob('lab[0-9][0-9]')
                       if (p/'manifest.json').is_file())
    for n in (available if args.all else [args.lab]):
        try:results.append(run_one(n,args))
        except (OSError,RuntimeError,subprocess.TimeoutExpired) as e:
            print(f'Lab {n}: {e}',file=sys.stderr);results.append(False)
    return 0 if all(results) else 1
if __name__=='__main__':sys.exit(main())
