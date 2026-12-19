# SpiderX Semester Curriculum

Proposed ECE x396 / x496 project sequence, University of Hawaii at Manoa

Planning release: December 18, 2026. Eight labs across 15 teaching weeks. Enrollment is capped at 10 students, with a target of 8, using four SpiderX kits. Course credit, meeting times, and registration details remain to be announced. The workbooks are teaching materials; their procedures have not yet been tested on the local robot. An instructor must complete the hardware profile and commission the matched reference system before student actuation.

## Course purpose

Build a walking robot while learning how embedded software and FPGA logic cooperate. Begin with the supplied working system, progress through single-joint control and verified digital timing, and finish with a measured improvement to the integrated robot. Each lab produces an artifact used by the next lab, so students build one coherent system over the semester.

The intended students have introductory C/C++, digital logic, and basic Verilog preparation. ECE 260 and ECE 361 experience is useful. Basic Linux commands and Git are introduced during the first lab. This is an advanced companion to the Pico W project; the early labs provide a controlled entry point to the more complex platform.

## Hardware basis and scope

The [Terasic SpiderX overview](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334) describes a six-legged robot with 18 servo motors, a DE10-Nano controller, and FPGA-generated PWM. The [official specifications](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=2#contents) identify MG996R servos, an I2C accelerometer, and a servo card with voltage/current protection. Linux runs the robot application; programmable logic provides actuator timing.

The required sequence uses the existing robot, accelerometer, serial console or Ethernet, and reference source. It does not depend on an added camera, distance sensor, ROS installation, new boot image, or an AI subscription. A compatible Bluetooth dongle can be used for an optional communications extension. Rulers, a protractor or inclinometer, a support stand, and a shared oscilloscope or logic analyzer supply external measurements.

Students must distinguish commanded joint angle from measured joint angle. The stock servo command connection does not establish external joint-position feedback. Accelerometer-derived tilt is useful when stationary or moving slowly, but walking acceleration can distort it. The presence of motor-card protection does not establish that Linux can log current or voltage; verify an interface before claiming such measurements.

## Semester map

| Lab | Weeks | Student task | Evidence carried forward |
| --- | --- | --- | --- |
| 1. Bring-up and reproducibility | 1 | Boot the reference image, use the console, and rebuild the unchanged Linux application. | Hardware inventory, version record, boot/build logs, recovery procedure. |
| 2. Servo calibration | 2 | Map channels to physical joints and characterize bounded, slow single-joint commands. | Approved 18-joint mapping, calibration table, direction and conservative limits. |
| 3. FPGA PWM | 3-4 | Design and simulate a bounded PWM channel, then measure an isolated output. | Testbench, timing evidence, pin/clock review, enable and reset behavior. |
| 4. Linux-FPGA integration | 5-6 | Trace the real register interface and implement validated software commands. | Interface contract, mock tests, measured command behavior and coordinated updates. |
| 5. Kinematics and gaits | 7-8 | Model a leg, check a foot trajectory, and compare conservative gait settings. | Geometry model, supported trajectory checks, repeated traversal results. |
| 6. Sensing and supervision | 9-10 | Calibrate accelerometer interpretation and add a bounded tilt-aware response. | Static-pose validation, filtering comparison, threshold and failure tests. |
| 7. Teleoperation and timeouts | 11-12 | Add command handling, telemetry, explicit arming, and communication-loss handling. | State-machine tests, delay measurements, documented failure coverage. |
| 8. Integrated capstone | 13-15 | Propose, implement, and evaluate one focused system improvement. | Reproducible release, baseline comparison, demonstration, report and contributions. |

The schedule contains 15 teaching weeks, with Lab 8 serving as the final project. Holidays and exam periods are mapped to the actual course calendar when the offering is scheduled. No calendar dates are implied by these week numbers.

## Enrollment and equipment capacity

The course has four SpiderX kits. Set a maximum enrollment of 10 students and a target enrollment of 8. Organize four teams of two or three students, assigning one robot to each team throughout the semester so that calibration records and hardware configurations remain consistent.

| Enrollment | Team arrangement | Kit allocation |
| --- | --- | --- |
| 8 students, target | Four teams of two | One kit per team |
| 9 students | Three teams of two and one team of three | One kit per team |
| 10 students, maximum | Two teams of two and two teams of three | One kit per team |

Rotate operator, test observer, and recorder roles within each team; combine observer and recorder for a two-person team. Each student must perform hands-on work and explain their individual contribution.

## Weekly rhythm and scaffolding

Plan approximately 6-8 hours per student per week, including a suggested two-hour supervised session, two to three hours of implementation and analysis, and two to three hours of preparation, testing, and documentation. These are planning estimates, not approved credit-hour requirements. Use the four-team allocation above and rotate responsibilities within each team.

For each two-week lab, use the first week for models, software tests, and simulation, and the second for supervised hardware measurement and analysis. Each team shares its assigned kit internally. Schedule supervised robot access and shared measurement instruments before each lab begins; other team members can work with mocks and saved data while awaiting a hardware turn. Demonstration time is not a substitute for individual understanding.

| Stage | Instructor scaffolding | Student responsibility |
| --- | --- | --- |
| Labs 1-2 | Working image, application, verified wiring, safe initial pose and limits. | Reproduce, map, measure, and explain the supplied system. |
| Labs 3-4 | Known clocks/pins, baseline HDL/headers, integration example and rollback image. | Design one timing block, trace interfaces, write tests and bounded commands. |
| Labs 5-7 | Baseline gait, measurement area, approved sensor access and stop policy. | Select parameters, compare alternatives, integrate supervision and communications. |
| Lab 8 | Scope review, scheduled checkpoint and demonstration area. | Define a question, justify a change, evaluate it, and produce a reproducible release. |

An electrical or software checkoff is required before enabling an experimental actuator output. Demonstrating walking early does not waive the interface, calibration, or measurement work.

## Learning outcomes and assessment

| Outcome | Primary evidence |
| --- | --- |
| Explain the processor, FPGA, sensor, and actuator roles. | Labs 1 and 4 system/interface diagrams. |
| Design and verify deterministic digital timing. | Lab 3 tests, waveforms, pin/clock constraints and measured PWM. |
| Implement robust hardware-software interfaces. | Lab 4 software validation, register trace and invalid-command tests. |
| Relate geometry and joint commands to observed motion. | Labs 2 and 5 calibration and trajectory measurements. |
| Use sensing while stating measurement limitations. | Lab 6 static-pose errors and supervised response evaluation. |
| Analyze timing and fault behavior across layers. | Lab 7 command-loss and latency evidence. |
| Evaluate a design against a reproducible baseline. | Lab 8 repeated trials, results and individual contribution review. |

Each workbook includes a 100-point rubric for that lab. The following proposed weights turn those scores into a semester total; final adoption belongs in the approved course syllabus.

| Lab | Semester weight |
| --- | --- |
| 1 | 8% |
| 2 | 8% |
| 3 | 12% |
| 4 | 12% |
| 5 | 15% |
| 6 | 12% |
| 7 | 13% |
| 8 | 20% |
| Total | 100% |

Semester score = sum of each lab score out of 100 multiplied by its fractional weight. Pair each team submission with a short individual explanation and contribution record. Apply the rubric to the submitted evidence; an undocumented claim of successful operation does not earn measurement credit. An unsafe or unverified hardware setup pauses actuation until corrected, while simulation and analysis can continue.

Students in x396 complete the core sequence and a focused final improvement. Students in x496 complete the same core and an instructor-approved extension that compares implementations or adds a substantive hardware-software feature. Select an extension with the instructor; students are not required to complete every extension listed in the workbooks. The extension should replace an equivalent portion of the capstone scope, rather than silently doubling the workload. Advanced extensions may include inverse kinematics, an independent FPGA watchdog, or command buffering with a measured timing comparison.

## Common workbook and submission format

Every workbook contains a goal, prerequisites, prelab questions, procedures, data tables, acceptance checks, analysis prompts, deliverables, troubleshooting, and a rubric. Students should answer in the editable workbook or in a clearly cross-referenced report. Save raw measurements, including unsuccessful trials; add columns or rows when the experiment requires them. Workbook blanks are for local configuration or student observations, never fabricated example results.

A suggested team repository has directories named `docs`, `src`, `rtl`, `sim`, `calibration`, `data`, and `results`. Use a tag or commit identifier for each submission. Keep proprietary or licensed vendor files according to their supplied terms; link to the official download and record the local version rather than automatically republishing the vendor package.

Each submission includes the lab identifier; students and roles; code revision; hardware/software versions; approved configuration; test procedure; raw data; a concise interpretation; deviations; and individual contributions. For logs, label timestamps with their clock domain and units. For plots, include axes, units, trial counts, and the tested configuration. Report electrical timing separately from mechanical response.

## AI-assisted work

An AI coding assistant is optional throughout the sequence. It can help explain source, suggest a test, or draft a small change. Each student remains responsible for the code and must be able to explain it. Record meaningful AI assistance, inspect the resulting changes, and provide tests that would expose an incorrect answer. Do not submit generated waveforms, invented measurements, or untested code as experimental evidence. A student choosing not to use AI completes the same technical objectives.

## Instructor commissioning before release

Obtain the source, manuals, and matching image from [Terasic resources](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=4#contents). The existing project page identifies the `spider_linux_app_18.1` application and SoC EDS 18.1 baseline. Verify these against the actual package and its [Programming Guide](https://www.terasic.com.tw/cgi-bin/page/archive_download.pl?Language=English&No=1334&FID=df828d3309665f13eb1da625a1eb4d2a). Preserve a recoverable image and unchanged FPGA configuration before modifying either layer. Legacy names in documentation must not determine the DE10-Nano pin assignments.

1. Record the kit revision, source release, boot image identifier, application compiler and FPGA tool versions. Confirm the actual lab workstation can compile the baseline and access the serial and JTAG interfaces. Mac users need access to the validated development host.
2. Inspect assembly, cabling, power connectors, strain relief, body support, and the reachable disconnect. Follow the manufacturer's power routing; adapter voltage labels do not specify a safe voltage for every board or motor rail.
3. Reproduce reference operation, then establish a conservative supported pose, per-joint software bounds, and a limited floor-test area. Do not locate limits by deliberately stalling a motor.
4. Verify the actual FPGA clock, counter semantics, pin assignments, register address units, and software mappings. Provide source locations and values in the profile below; do not make students guess them from a generic servo tutorial.
5. Confirm an accelerometer access path on the supplied image and its axis orientation, range, scale, and update behavior. Define a sample-logging method and approve static/slow-motion tests.
6. Define hold, disarm, emergency disconnect, and recovery behavior. Removing servo drive may let the body collapse. A software timeout cannot protect against every failure of its own process; document the independent protection actually present.
7. Pilot the eight lab procedures on the local configuration, adjust time estimates and thresholds, and retain representative reference results privately for TA preparation. Record the date and approver. Publish a revision when commissioning changes a procedure.

## Local hardware profile

Complete one profile per robot before Lab 1 and update it after approved configuration changes. The instructor supplies initial limits for Lab 2; students then refine the documented calibration within those bounds. Detailed 18-channel measurements belong in Lab 2.

| Required field | Approved value or source location | Verified by / date |
| --- | --- | --- |
| Kit ID, DE10-Nano and servo-card revisions | ____________________ | ____________________ |
| Vendor package and image identifier | ____________________ | ____________________ |
| Baseline application and FPGA build revisions | ____________________ | ____________________ |
| Host OS, compiler, Quartus and simulator versions | ____________________ | ____________________ |
| Console settings and target-access instructions | ____________________ | ____________________ |
| Power connections and startup/shutdown order | ____________________ | ____________________ |
| Reference pose and initial joint bounds | ____________________ | ____________________ |
| Joint/channel/pin-map file | ____________________ | ____________________ |
| PWM clock, frame period, counter convention | ____________________ | ____________________ |
| Initial pulse bounds and maximum step/rate | ____________________ | ____________________ |
| Register/header source, address units and span | ____________________ | ____________________ |
| Reset, output inhibit and hold behavior | ____________________ | ____________________ |
| Accelerometer interface, axes, scale and range | ____________________ | ____________________ |
| Timeout and maximum safe-stop delay | ____________________ | ____________________ |
| Sensor stale-data and tilt-response thresholds | ____________________ | ____________________ |
| Approved floor area and permitted gait/stride | ____________________ | ____________________ |
| Recovery image, procedure and verification | ____________________ | ____________________ |
| Commissioning completion and release revision | ____________________ | ____________________ |

## Capstone directions

Choose one question that can be answered with the available hardware and a controlled comparison. Examples include changing a gait parameter to reduce lateral drift; reducing PWM-update jitter with a documented buffer; improving tilt-trigger behavior while measuring false triggers; or comparing command handling under host load. Extra sensors are optional only after their availability, interface voltage, and time cost are approved.

Use at least five trials per configuration in the final comparison, report all attempts, and state the limited generality of a small experiment. Lab 8 supplies the proposal, prototype, final evaluation and demonstration worksheets. A successful capstone explains why the change helped, failed, or made a tradeoff, with enough evidence for another team to reproduce the conclusion.
