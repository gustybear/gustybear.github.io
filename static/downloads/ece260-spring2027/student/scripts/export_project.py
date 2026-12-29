#!/usr/bin/env python3
"""Make a standalone Apio project and optional Vivado Tcl from a lab's current sources."""
from pathlib import Path
import argparse, json, re, shutil
from run_lab import BASE,files_for

def export(n,top_override=None):
    name=f'lab{n:02d}';lab=BASE/'labs'/name;meta=json.loads((lab/'manifest.json').read_text())
    if not meta['board']:raise ValueError('This lab has no board top; use run_lab.py.')
    top=top_override or meta['board_top']
    if not re.fullmatch(r'[A-Za-z_][A-Za-z0-9_]*',top):raise ValueError('Invalid top-module name')
    sources=files_for(lab)
    if not any(re.search(r'\bmodule\s+'+re.escape(top)+r'\b',src.read_text()) for src in sources):
        raise ValueError(f'Board top {top} is not declared in this lab')
    if len({src.name for src in sources}) != len(sources):
        raise ValueError('Duplicate source filenames would overwrite a generated file')
    dest=BASE/'projects'/(name+('_'+top if top_override else ''))
    dest.mkdir(parents=True,exist_ok=True)
    # Regeneration overwrites generated copies only. Edit source in labs/labNN/rtl.
    for folder in ['rtl','sim']:
        if (dest/folder).exists():shutil.rmtree(dest/folder)
        (dest/folder).mkdir()
    for source in sources:shutil.copy2(source,dest/'rtl'/source.name)
    for source in (lab/'sim').glob('*.sv'):
        # Apio recognizes testbenches by the _tb.sv filename suffix.
        text=source.read_text()
        if '$dumpfile' in text:
            raise ValueError(f'{source}: Apio testbenches must not contain $dumpfile')
        shutil.copy2(source,dest/'sim'/(source.stem+'_tb.sv'))
    # Preserve auxiliary data in the working directory used by apio test.
    # Explicit file types keep this export limited to public assignment inputs.
    for pattern in ('*.hex','*.mem','*.csv'):
        for source in lab.glob(pattern):shutil.copy2(source,dest/source.name)
    shutil.copy2(BASE/'common/constraints/basys3.xdc',dest/'basys3.xdc')
    (dest/'apio.ini').write_text('[env:default]\nboard = basys3\n'
        f'top-module = {top}\nconstraint-file = basys3.xdc\n'
        f'default-testbench = sim/tb_{name}_tb.sv\n')
    tcl='''# Run: vivado -mode batch -source create_vivado.tcl
set here [file dirname [file normalize [info script]]]
create_project -force ece260 [file join $here vivado] -part xc7a35tcpg236-1
add_files [glob [file join $here rtl *.sv]]
add_files -fileset sim_1 [glob [file join $here sim *.sv]]
add_files -fileset constrs_1 [file join $here basys3.xdc]
set_property top BOARD_TOP [get_filesets sources_1]
set_property top SIM_TOP [get_filesets sim_1]
set_property target_language Verilog [current_project]
set_property simulator_language Mixed [current_project]
update_compile_order -fileset sources_1
update_compile_order -fileset sim_1
puts "Project created. Open vivado/ece260.xpr; run behavioral simulation first."
'''.replace('BOARD_TOP',top).replace('SIM_TOP',meta['sim_top'])
    (dest/'create_vivado.tcl').write_text(tcl)
    (dest/'README.txt').write_text('Generated snapshot: edit original lab RTL then export again.\n'
       'Apio: apio test; apio build; apio report; apio upload.\n'
       'Bitstream output: _build/default/hardware.bit (SRAM load by default).\n'
       'Vivado alternative: vivado -mode batch -source create_vivado.tcl\n'
       'Neither this export nor Icarus elaboration establishes physical timing closure.\n')
    print(dest)
    return dest
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--lab',type=int,choices=range(1,16),required=True)
    p.add_argument('--top',help='Optional supplied alternative board top for a controlled comparison')
    args=p.parse_args();export(args.lab,args.top)
