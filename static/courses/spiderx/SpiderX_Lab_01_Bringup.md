# Lab 1: Bring Up the SpiderX Reference System

**ECE x396/x496 | Week 1 | Planned effort: 6–8 hours**

Make a reproducible starting point for the semester: boot the supplied system, explain its hardware/software boundary, build the unchanged Linux application, and demonstrate an instructor-approved reference action. Your deliverable is a documented baseline that another team could restore.

**Planning release:** The instructor must validate the kit, source package, image, workstation, and operating procedure before this workbook is used with powered hardware. No measurements in this workbook represent completed SpiderX testing.

Team: ____________________  Members: ____________________  Date: __________

## 1. What you will learn

By the end of this lab, you should be able to:

- Identify the processor, programmable logic, servo motor card, power connections, and communication paths.
- Explain why Linux application code and an FPGA configuration must agree on their interface.
- Cross-compile a supplied C/C++ application and distinguish the host executable format from the target format.
- Record enough versions and observations to reproduce a working system.

SpiderX uses a DE10-Nano with an ARM processor running Linux and FPGA logic that produces servo control signals. Its six legs contain 18 servos. The vendor programming guide describes the `spider_linux_app_18.1` application and a SoC EDS 18.1 build flow. The instructor supplies a matching FPGA baseline in this lab; rebuilding or replacing that FPGA design comes later.

## 2. Before the session

Read the vendor resources and programming guide linked at the end. Locate the sections on the Linux application, FPGA project, and boot files. Then answer:

1. Which computer runs the compiler, and which processor runs the resulting application?
2. What could happen if software uses a register layout from a different FPGA build?
3. Which interface is used for console access, and which is used for file transfer in your assigned setup?
4. Does a servo command prove that a joint reached the requested position? Explain.

**Bring:** Assigned SpiderX, approved power equipment, supported workstation, instructor-supplied image and source package, microSD reader, verified serial/programming cables, Ethernet connection when used, support stand, and access to a Git repository. Bluetooth is unnecessary for this lab unless the instructor selects the vendor Bluetooth demonstration.

**Instructor preparation:** Provide the approved startup/shutdown sequence, reference image, original boot files, validated toolchain instructions, source version, known-good FPGA configuration, and a reference action whose startup behavior has been checked. Provide a spare or recoverable image. Students must not guess credentials, boot switches, connector polarity, or power arrangements.

## 3. Record the baseline

Spend approximately one hour on preparation, three hours on supervised bring-up, and two to four hours on documentation and recovery checks.

| Item | Assigned value or location | Evidence recorded |
| --- | --- | --- |
| Robot and board revision |  |  |
| Servo card revision |  |  |
| Source package/version |  |  |
| Linux image/version |  |  |
| FPGA configuration/version |  |  |
| Host OS and compiler |  |  |
| Target OS and architecture |  |  |
| Reference procedure |  |  |

For each file that defines the baseline, record its filename and checksum using the instructor's standard file-integrity command. Checksums identify files; they do not establish that a configuration is electrically or mechanically safe.

## 4. Procedure

### A. Inspect without power

1. Photograph or sketch the assigned configuration. Identify the DE10-Nano, servo motor card, six legs, power paths, console cable, and network connection. Label what you can verify from the actual kit and documentation.
2. Put the robot on the approved support stand so that a permitted reference action cannot cause it to walk off a table. Check cable slack and keep hands outside joint travel.
3. With the instructor, identify the physical power disconnect and the normal stop procedure. Confirm that the motor card's protective functions remain intact. Record who operates the disconnect during testing.
4. Check that the microSD card contains the assigned baseline. Preserve the original files before making changes. Do not overwrite a working image merely to obtain a newer Linux release.

**Checkoff A:** The instructor approves the physical setup and identifies the allowed reference action. Initials/date: ____________________

### B. Boot and inspect Linux

5. Connect and configure the serial console using the assigned port settings. Follow the approved power sequence, capture the boot log, and mark any warnings. If startup unexpectedly actuates a joint, use the instructor's stop procedure before investigating.
6. After login, record the target architecture, kernel, available storage, and running application or service responsible for robot control. Commands such as `uname -a`, `pwd`, and `df -h` may help; use only commands appropriate to the supplied image. Never start a second controller while a reference controller owns the actuators.
7. Establish the assigned file-transfer route. Transfer a harmless text file first, read it on the target, and record the method. Do not infer network configuration from another team's robot.
8. Draw the command path: host build, transferred Linux application, processor-to-FPGA interface, PWM output, servo motor card, physical joint. Identify where each observation in this lab is made.

### C. Build the unchanged application

9. Preserve an untouched source copy. Create your own working copy and Git repository, or use the instructor-provided repository. Keep passwords, personal keys, and proprietary vendor downloads out of public commits.
10. Open the validated development environment. Record the compiler version and build command. The vendor guide uses the SoC EDS command shell and `make`; use the course's verified instructions for your workstation.
11. Build the unchanged application and save the complete build log. Confirm that the output targets the assigned ARM Linux system. A successful host build alone does not establish target compatibility.
12. Inspect the application's entry point and startup code with your partner. Identify initialization, command handling, actuator calls, and shutdown behavior. Record whether the application moves joints immediately when launched. Do not invent a dry-run flag; use one only if the supplied program actually implements it.
13. Transfer the new executable under a distinct filename. Preserve the known-good executable. Compare the transferred file with the build output using the approved integrity check and record its permissions.

**Checkoff B:** Build log, target format, startup behavior, and backup have been reviewed. Initials/date: ____________________

### D. Reproduce and recover

14. With the robot supported and the instructor present, run only the approved reference action. Observe whether it starts, accepts the intended command, stops, and exits as documented. If the reference application has no harmless mode, the instructor controls the first powered demonstration.
15. Record the application's output and observable behavior. Separate software success messages from physical observations: “command accepted” and “joint moved” are different pieces of evidence.
16. Perform a normal shutdown and a second approved boot. Reproduce the same action without changing the image or configuration. Do not conduct abrupt power-failure tests in this lab.
17. Have a teammate follow your README from a clean working copy. Rebuild and transfer again. Resolve missing steps until the teammate can repeat the process without verbal hints.

## 5. Evidence and acceptance tests

| Test | Required evidence | Result |
| --- | --- | --- |
| Two normal boots | Two dated logs; same intended image/configuration |  |
| Unchanged source builds | Build command, compiler version, complete log |  |
| Transfer integrity | Matching build and target file identifiers |  |
| Reference behavior | Two trials; start, approved action, normal stop |  |
| Teammate reproduction | Completed README walkthrough and corrections |  |

Record any difference between the two trials, even if both appear successful. If repeated builds differ because the build embeds timestamps or paths, identify and document the cause rather than claiming bit-for-bit reproducibility.

**Final hardware checkoff:** The robot is left in the instructor-approved safe state; original files remain recoverable. Initials/date: ____________________

## 6. Explain your results

1. Which evidence proves that the application was cross-compiled correctly? Which evidence proves that it actually ran?
2. Which parts of the system can change independently, and which must be versioned together?
3. Identify one failure that would be invisible in a Linux success message but visible on the robot.
4. What exact steps restore your baseline after an unsuccessful application change?

Answer here or in your submitted report: __________________________________________

## 7. Troubleshooting

| Symptom | First check |
| --- | --- |
| No console text | Assigned serial port/settings, cable type, approved power sequence |
| Executable will not run | Target architecture, permissions, linked runtime dependencies |
| Build fails immediately | Validated shell, compiler path, original package structure |
| Commands appear ineffective | Correct controller process and matching FPGA baseline |
| Unexpected motion or protective shutdown | Stop; preserve logs; ask the instructor to inspect the setup |

Do not bypass protection, substitute unverified power equipment, or repeatedly restart a faulting robot.

## 8. Submit and demonstrate

Submit a README, system diagram, baseline inventory, two boot logs, build log, transfer check, brief reference-action record, answers, and an individual contribution statement. Include the source changes, if any were necessary, as a small reviewable diff. Do not redistribute vendor files unless their license permits it.

| Assessment | Points |
| --- | ---: |
| Setup, baseline inventory, and safe procedure | 20 |
| Successful documented build and deployment | 25 |
| Repeatable reference demonstration | 20 |
| Reproduction README and recovery procedure | 20 |
| Analysis and individual explanation | 15 |
| **Total** | **100** |

**x496 extension:** Compare two clean builds or two deployment methods. Quantify build or deployment time for three trials, explain variation, and recommend a reproducibility improvement without changing the robot's baseline architecture.

**Optional AI use:** You may ask an assistant to explain build messages or improve documentation. Record the tool, purpose, suggestions accepted, and evidence used to verify them. Each student must explain the startup path and recovery procedure without relying on an assistant.

## References

- [Terasic SpiderX resources: manuals, source, and Linux image](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=4#contents).
- [Terasic Spider Programming Guide](https://www.terasic.com.tw/cgi-bin/page/archive_download.pl?Language=English&No=1334&FID=df828d3309665f13eb1da625a1eb4d2a).
