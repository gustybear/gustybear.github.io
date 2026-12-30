---
title: "Embedded Robotics and FPGA–SoC Design with Terasic SpiderX"
subtitle: "Proposed x396–x496 project course"
subtext: "ECE 396 / ECE 496 · Proposed project course"
summary: "Build a six-legged robot through FPGA–SoC co-design, embedded Linux, sensing, motion control, and human–AI collaboration."
project_type: x96
date: 2026-12-18T08:00:00-10:00
authors:
  - Yao Zheng
  - cho-hao-yu
tags:
  - x96 project
  - robotics
  - fpga
  - embedded-systems
  - hardware-software-codesign
  - ceng
  - active project
image:
  filename: featured.png
  filename_top: featured.png
  focal_point: Center
links:
  - name: Lab Workbooks
    url: "#workbooks"
  - name: Project Logistics
    url: "#logistics"
  - name: SpiderX Platform
    url: "https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334"

# CRN access note (source only): Spring 2027 passcode is Invent27.
# To add a semester, copy the list entry below, change semester/passcode and its
# course CRNs. Each entry has its own passcode; remove obsolete semesters.
# These settings are public in GitHub; the prompt is a casual reveal gate.
crn_semesters:
  - semester: "Spring 2027"
    passcode: "Invent27"
    courses:
      - course: "ECE 196"
        crn: "56466"
      - course: "ECE 296"
        crn: "56494"
      - course: "ECE 396"
        crn: "56530"
      - course: "ECE 496"
        crn: "56561"
---

# Executive Summary

Build a walking robot with the Terasic SpiderX while learning **embedded robotics and FPGA–SoC hardware–software co-design**. In this advanced companion to the [Pico W project]({{< relref "/projects/x96_intro_ceng_pico" >}}), teams extend a working reference design, measure its behavior, and demonstrate a reproducible improvement.

Students can collaborate with AI throughout the design cycle: explore ideas, develop code and tests, critique results, and refine the system. Students make engineering decisions and validate them on real hardware.

**Status:** Proposed x396–x496 project with eight lab workbooks, four kits, and a maximum of 10 students (target: 8). Spring 2027 registration CRNs are available below; the instructor must commission the hardware and toolchain before student actuation.

# Logistics {#logistics}

| Item | Details |
| --- | --- |
| Intended course levels | ECE 396 and ECE 496 (x396–x496) |
| Semester and CRNs | Spring 2027 — enter the semester passcode below |
| Enrollment limit | Maximum 10 students; target enrollment of 8 |
| Hardware and teams | Four SpiderX kits; four teams of 2-3 students, with one kit per team |
| Faculty contact | Yao Zheng |
| Office hours | [Schedule office hours](https://calendly.com/yaozheng-hawaii/30min) |
| Meeting time and location | To be announced |
| Recommended preparation | Digital logic and introductory Verilog; C/C++ programming; basic Linux command-line skills. ECE 260/361 experience is useful. |
| Planning workload | Approximately 6–8 hours per week, adjusted to the enrolled course and agreed project scope |

Contact: [Email advisor](#email-bWFpbHRvOnlhby56aGVuZ0BoYXdhaWkuZWR1P3N1YmplY3Q9JTVCeDM5NiVFMiU4MCU5M3g0OTYlMjBTcGlkZXJYJTVE) — use “[x396–x496 SpiderX]” in the subject line.

Recommended preparation and workload are planning guidance, not formal catalog prerequisites or a finalized syllabus.

## CRN

{{< crn-access >}}

# Learning Objectives

By completing the proposed project, students will be able to:

- Explain how an ARM processor, FPGA logic, sensors, and actuators cooperate in a robotic system.
- Design and simulate digital interfaces and timing circuits in Verilog/SystemVerilog.
- Connect embedded Linux software to FPGA peripherals through a documented register interface.
- Calibrate servo commands, model leg geometry, and implement conservative walking patterns.
- Integrate sensing and use measurements to improve motion or supervisory control.
- Compare implementations using latency, repeatability, resource use, and task performance.
- Collaborate with peers and AI, critically review proposed designs, and maintain reproducible code and test evidence.

# Platform and Development Environment

## Hardware platform

![Terasic SpiderX six-legged robot with the DE10-Nano controller and servo motor card.](spiderx-platform.jpg)

*SpiderX platform photograph: [Terasic](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334).*

SpiderX has six legs and 18 MG996R servos. Its DE10-Nano combines a **Cyclone V SoC FPGA (110K logic elements)** with a **dual-core ARM Cortex-A9 and 1 GB DDR3**. Linux runs the robot application; the FPGA generates servo PWM. The servo motor card provides power monitoring and protection.

Interfaces include Ethernet, USB, microSD, an accelerometer, and one available 2×20 GPIO expansion header. Bluetooth requires a compatible USB adapter. See the [official specifications](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=2#contents).

## Development tools

| Layer | Tools and workflow | Role in the project |
| --- | --- | --- |
| FPGA hardware | Quartus Prime with Cyclone V support; Platform Designer (called Qsys in the guide); Verilog/SystemVerilog | Build the processor interfaces and deterministic servo timing logic |
| Embedded application | ARM Linux C/C++, GNU toolchain, and Make | Implement robot commands, gait coordination, and sensor processing |
| Vendor application baseline | **[Intel SoC EDS 18.1](https://www.altera.com/downloads/embedded-tools/soc-fpga-embedded-development-suite-soc-eds-standard-edition-software-version-18-1-windows)** and the supplied `spider_linux_app_18.1` project | Reproduce the documented application build before extending it |
| Target system | Vendor Linux microSD image, serial console, and Ethernet file transfer | Boot, inspect, deploy, and test on the DE10-Nano |
| Verification | RTL simulation, timing analysis, logic analyzer or oscilloscope, and experiment logs | Check correctness in simulation and measure physical behavior |
| Collaboration | Git/GitHub and a code editor; optional host-side Python analysis | Track changes, review work, and plot experimental results |

The [Spider Programming Guide](https://www.terasic.com.tw/cgi-bin/page/archive_download.pl?Language=English&No=1334&FID=df828d3309665f13eb1da625a1eb4d2a) documents the SoC EDS `make` build, 18 PWM controllers, Qsys interfaces, and microSD boot flow. Preserve the matching source and a working image.

**Host:** Use a supported x86-64 Windows or Linux workstation; Mac users can access a compatible lab host remotely. Verify compiler, simulator, USB/JTAG and serial support.

**Tool compatibility:** Quartus Prime Lite supports Cyclone V without a license file; Questa Altera FPGA Starter requires a free license. Legacy SpiderX compatibility with newer releases is unverified: reproduce the original build before migrating. See [downloads](https://www.altera.com/downloads/fpga-development-tools/quartus-prime-lite-edition-design-software-version-25-1-linux), [OS support](https://www.altera.com/developers/software/os-support), and [licensing](https://docs.altera.com/r/docs/683472/26.1/altera-fpga-software-installation-and-licensing/licensing-altera-fpga-software).

## First working milestone

1. Obtain the SpiderX manuals, source package, and matching Linux image from the [Terasic resources page](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=4#contents).
2. Record the board revision, tool versions, image checksum, and original configuration.
3. Boot the supplied image, establish a serial console, and reproduce the reference demonstration with the robot supported on a stand.
4. Build and deploy the unchanged Linux application; then rebuild and verify the matching FPGA project.
5. Make a small, bounded change and compare its behavior with the recorded baseline.

The resource page currently lists CD-ROM 1.0.1 and Linux Image 1.0. The guide contains some legacy board/folder names, so use the actual SpiderX package and DE10-Nano pin assignments when building.

## Practical scope

Start with the stock robot and reference design; ROS, vision, machine learning, and replacement boot images are optional extensions. A servo command is not a measured joint angle, and a PWM update is not proof of physical motion. Validate motion with measurements; accelerometer tilt is most reliable during static or slow motion.

## Human–AI Collaboration

AI is a **collaborative engineering partner**, not merely a coding tool. Students can work with AI to discuss architectures, co-develop C++/RTL, create testbenches, analyze Quartus reports, and challenge design assumptions.

**Workflow:** define requirements together → explore alternatives → implement and simulate → inspect timing and results → validate on the robot → iterate. Students must explain the design, verify pin assignments, clock constraints and pulse bounds, and approve changes before actuation.

Optional [VS Code agents](https://code.visualstudio.com/docs/agents/concepts/tools) can use validated [Quartus scripts](https://www.altera.com/developers/software/sof-qts-scripting). [QuartusIQ](https://www.altera.com/products/software-tools/quartusiq) targets Quartus Pro; compatibility with SpiderX's Lite/legacy baseline is unverified. AI subscriptions are separate from free FPGA tools and are not required.

# Course Structure

**Eight labs over 15 teaching weeks**, from guided bring-up to the integrated capstone (Lab 8). Human–AI collaboration is encouraged throughout, subject to available tools and independent verification.

Four kits support four teams of 2–3 students (8–10 total). Rotate operating, testing, and documentation roles. Plan **6–8 hours per student per week**; two-week labs split modeling/simulation and supervised measurement/analysis.

| Level | Proposed project expectation |
| --- | --- |
| x396 | Complete the core sequence and implement a focused, measured system improvement. |
| x496 | Complete the same core and an instructor-approved architectural comparison or substantive hardware-software extension. Select an extension; completing every workbook extension is not required. |

Teams maintain source, calibration, tests, raw data, and reproduction instructions; each student explains their contribution. See the [curriculum guide](../../courses/spiderx/SpiderX_Curriculum.html) for pacing, assessment, equipment, and commissioning.

# Lab Schedule

*Proposed 15-week sequence. Week numbers represent teaching weeks; the actual calendar will be announced with the course offering.*

| Lab | Weeks | Demonstrable result |
| --- | --- | --- |
| [1. Bring-up and reproducibility](../../courses/spiderx/SpiderX_Lab_01_Bringup.html) | 1 | Boot the reference system, build the unchanged Linux application, and record a recoverable baseline. |
| [2. Servo calibration](../../courses/spiderx/SpiderX_Lab_02_Servo_Calibration.html) | 2 | Map all 18 joints, measure conservative motion ranges, and reject invalid commands. |
| [3. FPGA PWM design](../../courses/spiderx/SpiderX_Lab_03_FPGA_PWM.html) | 3-4 | Simulate bounded PWM logic and measure an isolated output before connecting experimental actuation. |
| [4. Linux-FPGA integration](../../courses/spiderx/SpiderX_Lab_04_Linux_FPGA.html) | 5-6 | Trace the actual register interface, validate software commands, and measure interface behavior. |
| [5. Leg geometry and gaits](../../courses/spiderx/SpiderX_Lab_05_Kinematics_Gaits.html) | 7-8 | Check a forward model, coordinate a conservative gait, and compare stride settings. |
| [6. Sensing and supervision](../../courses/spiderx/SpiderX_Lab_06_Sensing.html) | 9-10 | Validate accelerometer tilt in static tests and implement a bounded supervisory response. |
| [7. Teleoperation and timeouts](../../courses/spiderx/SpiderX_Lab_07_Teleoperation.html) | 11-12 | Implement explicit arming, command validation, communication-loss handling, and timing measurements. |
| [8. Integrated capstone](../../courses/spiderx/SpiderX_Lab_08_Capstone.html) | 13-15 | Propose, prototype, and evaluate a focused improvement against a repeatable baseline. |

# Lab Workbooks {#workbooks}

Each workbook includes objectives, procedures, measurements, acceptance tests, checkoffs, submissions, and a 100-point rubric. Read online, print the PDF, or edit the Word version.

**Start here:** [Curriculum and instructor setup guide](../../courses/spiderx/SpiderX_Curriculum.html) · [Curriculum PDF](../../courses/spiderx/SpiderX_Curriculum.pdf) · [Editable curriculum](../../courses/spiderx/SpiderX_Curriculum.docx).

| Workbook | Read online | Printable PDF | Editable Word |
| --- | --- | --- | --- |
| 1. Bring-up and reproducibility | [Open](../../courses/spiderx/SpiderX_Lab_01_Bringup.html) | [PDF](../../courses/spiderx/SpiderX_Lab_01_Bringup.pdf) | [Word](../../courses/spiderx/SpiderX_Lab_01_Bringup.docx) |
| 2. Servo calibration | [Open](../../courses/spiderx/SpiderX_Lab_02_Servo_Calibration.html) | [PDF](../../courses/spiderx/SpiderX_Lab_02_Servo_Calibration.pdf) | [Word](../../courses/spiderx/SpiderX_Lab_02_Servo_Calibration.docx) |
| 3. FPGA PWM design | [Open](../../courses/spiderx/SpiderX_Lab_03_FPGA_PWM.html) | [PDF](../../courses/spiderx/SpiderX_Lab_03_FPGA_PWM.pdf) | [Word](../../courses/spiderx/SpiderX_Lab_03_FPGA_PWM.docx) |
| 4. Linux-FPGA integration | [Open](../../courses/spiderx/SpiderX_Lab_04_Linux_FPGA.html) | [PDF](../../courses/spiderx/SpiderX_Lab_04_Linux_FPGA.pdf) | [Word](../../courses/spiderx/SpiderX_Lab_04_Linux_FPGA.docx) |
| 5. Leg geometry and gaits | [Open](../../courses/spiderx/SpiderX_Lab_05_Kinematics_Gaits.html) | [PDF](../../courses/spiderx/SpiderX_Lab_05_Kinematics_Gaits.pdf) | [Word](../../courses/spiderx/SpiderX_Lab_05_Kinematics_Gaits.docx) |
| 6. Sensing and supervision | [Open](../../courses/spiderx/SpiderX_Lab_06_Sensing.html) | [PDF](../../courses/spiderx/SpiderX_Lab_06_Sensing.pdf) | [Word](../../courses/spiderx/SpiderX_Lab_06_Sensing.docx) |
| 7. Teleoperation and timeouts | [Open](../../courses/spiderx/SpiderX_Lab_07_Teleoperation.html) | [PDF](../../courses/spiderx/SpiderX_Lab_07_Teleoperation.pdf) | [Word](../../courses/spiderx/SpiderX_Lab_07_Teleoperation.docx) |
| 8. Integrated capstone | [Open](../../courses/spiderx/SpiderX_Lab_08_Capstone.html) | [PDF](../../courses/spiderx/SpiderX_Lab_08_Capstone.pdf) | [Word](../../courses/spiderx/SpiderX_Lab_08_Capstone.docx) |

**Complete collection:** [Download all eight workbooks and the curriculum guide](../../courses/spiderx/SpiderX_Workbooks.zip), including PDF, Word, offline HTML, and Markdown sources.

Proposed semester weights for Labs 1-8 are **8%, 8%, 12%, 12%, 15%, 12%, 13%, and 20%**, respectively. These planning weights and the workload estimates require adoption in the course syllabus.

**Hardware preparation:** The workbooks have not been tested on the local robot. The instructor must verify hardware, pulse limits, pins, register addresses, power connections, and procedures before student use.

# Final Project Directions

Choose a focused question that can be answered through a working implementation and repeatable measurements.

| Direction | Example Evaluation |
| --- | --- |
| Gait comparison | Traversal time, successful trials, and body-tilt variation for two walking patterns |
| Sensor-assisted motion | Obstacle response accuracy and stopping distance using an added distance sensor |
| Tilt-aware control | Body-tilt variation before and after a conservative posture adjustment |
| FPGA command buffering or watchdog | Update timing, command-loss response, and FPGA resource cost |
| Teleoperation and telemetry | Command-to-PWM latency and behavior during communication interruptions |
| Hardware–software partitioning | Compare software scheduling with FPGA timing under processor load |

Deliver source code, interface diagram, calibration, test evidence, quantitative results, a demonstration, and individual contributions. Energy and joint-position measurements require suitable instrumentation.

# Required Lab Components

Each team uses one SpiderX kit and shared laboratory equipment:

- A Terasic SpiderX with DE10-Nano and servo motor card.
- Manufacturer-specified power supply or battery arrangement, microSD card, and card reader.
- Appropriate programming/serial USB cables and an Ethernet connection.
- A compatible USB Bluetooth adapter for the supplied remote-control demonstration.
- A supported development workstation and access to a logic analyzer or oscilloscope.
- A stable support stand and clear test area for calibration.
- Optional sensors selected to match the available GPIO interface and power requirements.

Initial tests use bounded joint commands with the robot supported and a reachable power disconnect. Preserve the servo card's current and battery protections, and check interface voltage before attaching external sensors.

# Resources

- [Terasic SpiderX overview](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334)
- [SpiderX specifications](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=2#contents)
- [Manuals, programming guide, source package, and Linux image](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=4#contents)
- [DE10-Nano platform](https://de10-nano.terasic.com)
- [Companion x196–x296 Pico W project]({{< relref "/projects/x96_intro_ceng_pico" >}})

*Curriculum and workbook planning release: December 18, 2026. Hardware bring-up, workbook procedures, and toolchain compatibility must be validated before the course offering.*

