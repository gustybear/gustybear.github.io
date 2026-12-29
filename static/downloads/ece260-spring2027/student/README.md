# ECE 260 Spring 2027 student source package

Begin with [START_HERE.md](START_HERE.md). Each `labs/labNN` directory contains an individual Markdown workbook, unfinished RTL solution templates, self-checking testbenches, a blank report template and a file manifest. The package also includes all shared RTL, Basys 3 constraints and build/export scripts needed by its labs. Lab 15 spans two meetings. Labs 12–14 require simulation evidence and offer optional board demonstrations.

From the `student` directory:

```text
python scripts/run_lab.py --lab 1 --apio
python scripts/run_lab.py --lab 1 --apio --waves
python scripts/export_project.py --lab 1
cd projects/lab01
apio test
apio build
apio report
apio upload
```

Replace 1 with the downloaded lab number. Use `python3` on macOS/Linux if needed. Omit `--apio` for standalone Icarus. Untouched starters compile but fail a functional test until you complete their marked TODOs. Edit `labs/labNN/rtl`, then re-export after changes. Build output is `_build/default/hardware.bit` in the exported project.

`SOURCES.json` in each ZIP records the SHA-256 of each packaged source. Completed solutions are not included. Submit completed work privately. Functional simulation and top elaboration do not establish physical timing closure or board operation; see the setup guide for the separate hardware checks.

[Online workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/) · [Spring 2027 course](https://gustybear.github.io/teaching/course_ece260_2027_spring/)
