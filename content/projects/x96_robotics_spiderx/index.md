---
title: "Embedded Robotics and FPGA–SoC Design with Terasic SpiderX"
subtitle: "Proposed x396–x496 project course"
subtext: "ECE 396 / ECE 496 · Proposed project course"
summary: "Develop a six-legged robot through embedded Linux, FPGA design, sensing, and motion control. A proposed advanced companion to the x196–x296 Raspberry Pi Pico W project."
project_type: x96
date: 2026-12-18T08:00:00-10:00
authors:
  - Yao Zheng
tags:
  - x96 project
  - robotics
  - fpga
  - embedded-systems
  - hardware-software-codesign
  - ceng
  - active project
image:
  filename: featured.jpg
  focal_point: Smart
  preview_only: true
links:
  - name: Project Logistics
    url: "#logistics"
  - name: SpiderX Platform
    url: "https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334"
---

![Terasic SpiderX six-legged robot with the DE10-Nano controller and servo motor card.](featured.jpg)

*SpiderX platform photograph: [Terasic](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334).*

## Executive Summary

This proposed x396–x496 project course introduces **embedded robotics and FPGA–SoC hardware–software co-design** using the Terasic SpiderX. Students move from programming a microcontroller to designing a system in which Linux software and programmable logic cooperate to control a physical robot.

The course builds on the practical approach of [Introduction to Computer Engineering with R-Pi Pico W]({{< relref "/projects/x96_intro_ceng_pico" >}}). Teams begin with a working vendor example, then develop and evaluate a gait, sensor interface, or control-system extension. The emphasis is on understanding interfaces, measuring behavior, and producing a reproducible engineering demonstration.

**Status:** Proposed course. The outline below is a planning framework; the offering term, enrollment arrangements, and equipment allocation will be announced after coordination.

## Logistics {#logistics}

| Item | Details |
| --- | --- |
| Intended course levels | ECE 396 and ECE 496 (x396–x496) |
| Semester and CRNs | To be announced |
| Faculty contact | [Yao Zheng](mailto:yao.zheng@hawaii.edu?subject=SpiderX%20x396-x496%20Project) — use “[x396–x496 SpiderX]” in the subject line |
| Office hours | [Schedule a meeting](https://calendly.com/yaozheng-hawaii/30min) |
| Meeting time and location | To be announced |
| Recommended preparation | Digital logic and introductory Verilog; C/C++ programming; basic Linux command-line skills. ECE 260/361 experience is useful. |
| Planning workload | Approximately 6–8 hours per week, adjusted to the enrolled course and agreed project scope |

Recommended preparation and workload are planning guidance, not formal catalog prerequisites or a finalized syllabus.

## Learning Objectives

By completing the proposed project, students will be able to:

- Explain how an ARM processor, FPGA logic, sensors, and actuators cooperate in a robotic system.
- Design and simulate digital interfaces and timing circuits in Verilog/SystemVerilog.
- Connect embedded Linux software to FPGA peripherals through a documented register interface.
- Calibrate servo commands, model leg geometry, and implement conservative walking patterns.
- Integrate sensing and use measurements to improve motion or supervisory control.
- Compare implementations using latency, repeatability, resource use, and task performance.
- Maintain a collaborative repository with build instructions, test evidence, and individual contributions.

## Platform and Development Environment

### Hardware platform

SpiderX has six legs and 18 MG996R servos. Its DE10-Nano combines a **Cyclone V SoC FPGA (110K logic elements)** with a **dual-core ARM Cortex-A9 processor and 1 GB DDR3**. The FPGA generates servo PWM signals; Linux runs the robot application. A separate servo motor card distributes power and includes current/voltage monitoring and protective shutdown.

The board provides Ethernet, USB, microSD, an accelerometer, and expansion I/O. Terasic identifies one available 2×20 GPIO header for extensions. Bluetooth teleoperation uses a compatible USB Bluetooth adapter and the Linux Bluetooth stack. See the [official specifications](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=2#contents).

### Development tools

| Layer | Tools and workflow | Role in the project |
| --- | --- | --- |
| FPGA hardware | Quartus Prime with Cyclone V support; Platform Designer (called Qsys in the guide); Verilog/SystemVerilog | Build the processor interfaces and deterministic servo timing logic |
| Embedded application | ARM Linux C/C++, GNU toolchain, and Make | Implement robot commands, gait coordination, and sensor processing |
| Vendor application baseline | **[Intel SoC EDS 18.1](https://www.altera.com/downloads/embedded-tools/soc-fpga-embedded-development-suite-soc-eds-standard-edition-software-version-18-1-windows)** and the supplied `spider_linux_app_18.1` project | Reproduce the documented application build before extending it |
| Target system | Vendor Linux microSD image, serial console, and Ethernet file transfer | Boot, inspect, deploy, and test on the DE10-Nano |
| Verification | RTL simulation, timing analysis, logic analyzer or oscilloscope, and experiment logs | Check correctness in simulation and measure physical behavior |
| Collaboration | Git/GitHub and a code editor; optional host-side Python analysis | Track changes, review work, and plot experimental results |

The [Spider Programming Guide](https://www.terasic.com.tw/cgi-bin/page/archive_download.pl?Language=English&No=1334&FID=df828d3309665f13eb1da625a1eb4d2a) documents the software build in the SoC EDS command shell using `make`. The FPGA design contains 18 PWM controllers connected to the HPS through Qsys; the supplied boot flow uses `soc_system.rbf` on microSD. The course should preserve a working image and matching hardware/software versions before changes.

**Host computer:** Plan for an x86-64 Windows or Linux workstation with the OS supported by the selected tool release. Quartus has no native macOS release; Mac users should use a compatible lab workstation or remote host. Compiler and simulator OS support differ; validate both, along with USB/JTAG and serial access, before the first lab.

**Licensing and versions:** Quartus Prime Lite requires no license file, and the published Lite 25.1 package includes Cyclone V support. Questa Altera FPGA Starter is free but requires a zero-cost license. These facts do **not** establish that the complete legacy SpiderX project works unchanged with newer tools. Confirm the supplied Quartus project version and IP, reproduce its baseline, and validate any migration separately. The make-based application workflow does not require adopting the optional DS-5 IDE. See [device support and download](https://www.altera.com/downloads/fpga-development-tools/quartus-prime-lite-edition-design-software-version-25-1-linux), [OS support](https://www.altera.com/developers/software/os-support), and [licensing](https://docs.altera.com/r/docs/683472/26.1/altera-fpga-software-installation-and-licensing/licensing-altera-fpga-software).

### First working milestone

1. Obtain the SpiderX manuals, source package, and matching Linux image from the [Terasic resources page](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=4#contents).
2. Record the board revision, tool versions, image checksum, and original configuration.
3. Boot the supplied image, establish a serial console, and reproduce the reference demonstration with the robot supported on a stand.
4. Build and deploy the unchanged Linux application; then rebuild and verify the matching FPGA project.
5. Make a small, bounded change and compare its behavior with the recorded baseline.

The resource page currently lists CD-ROM 1.0.1 and Linux Image 1.0. The guide contains some legacy board/folder names, so use the actual SpiderX package and DE10-Nano pin assignments when building.

### Practical scope

This platform is well suited to motion control, embedded systems, and hardware timing experiments. The initial course scope uses the supplied Linux system and reference design; ROS integration, a replacement boot image, vision, and machine learning are optional extensions.

A commanded servo angle is not a measured joint angle. Likewise, completion of a PWM update does not prove that a physical joint has reached its target. Students must distinguish electrical timing measurements from mechanical performance and add sensing when feedback is required. Accelerometer-based tilt estimates are most useful in stationary or slow-motion tests; walking acceleration can distort them.

### AI-Assisted Development

An optional AI coding assistant in VS Code can help students explain and revise C++/RTL, draft testbenches, and interpret build errors. Quartus provides command-line and Tcl interfaces, allowing a supervised assistant to run the validated build flow and examine actual reports. See [VS Code agent tools](https://code.visualstudio.com/docs/agents/concepts/tools) and [Quartus scripting](https://www.altera.com/developers/software/sof-qts-scripting).

The proposed lab workflow is: define a requirement, inspect an AI-assisted change, run simulation and compilation, examine timing/results, and then validate on the robot. Students remain responsible for explaining their code and checking pin assignments, clock constraints, pulse bounds, and measured behavior before actuating hardware. AI service subscriptions or API usage are separate from the free FPGA tools.

Altera also offers [QuartusIQ](https://www.altera.com/products/software-tools/quartusiq), an AI companion for Quartus Prime Pro with VS Code and MCP integration. Compatibility with the SpiderX Lite/legacy baseline has not been established, so it is not a course dependency.

## Course Structure

The proposed course combines **nine guided labs** with a team project. Every team establishes a working baseline, documents its interfaces, and demonstrates an extension with measurable results.

| Level | Proposed project expectation |
| --- | --- |
| x396 | Implement a focused subsystem or integrated feature using the reference architecture; demonstrate correctness and repeatability. |
| x496 | Justify a substantive hardware–software extension or architectural comparison; evaluate it against a baseline and explain tradeoffs and failure cases. |

Teams maintain a shared repository throughout the semester. Each student documents their own technical contribution.

## Lab Schedule

*Proposed 15-week sequence; pacing will be adjusted after platform bring-up.*

| Lab | Time Range | Focus and Demonstrable Result |
| --- | --- | --- |
| **1. Platform and Toolchain Bring-up** | Week 1 | Boot the reference system; establish console access and Git; reproduce the example build. |
| **2. Servo Calibration and Joint Control** | Week 2 | Record neutral positions, joint limits, and bounded single-joint commands. |
| **3. FPGA Timing and PWM** | Week 3 | Simulate a configurable PWM channel and verify pulse timing before enabling multiple joints. |
| **4. Linux–FPGA Integration** | Weeks 4–5 | Trace the register interface; control coordinated channels from Linux; log commands and status. |
| **5. Leg Geometry and Kinematics** | Week 6 | Model a leg and compare commanded configurations with measured foot positions. |
| **6. Gait Generation** | Weeks 7–8 | Implement and compare two conservative walking patterns on a controlled surface. |
| **7. Sensing and Feedback** | Week 9 | Use body-tilt measurements or an approved distance sensor for a simple motion response. |
| **8. Teleoperation and Timing** | Week 10 | Add command handling, telemetry, and timeout behavior; measure response latency. |
| **9. AI-Assisted Design and Validation** | Week 11 | Review an AI-assisted change; verify it with software/RTL tests; document limitations and reproducible build instructions. |
| **Final Project: Integrated Robotic System** | Weeks 12–15 | Complete a proposal, prototype review, quantitative evaluation, demonstration, and report. |

## Final Project Directions

Choose a focused question that can be answered through a working implementation and repeatable measurements.

| Direction | Example Evaluation |
| --- | --- |
| Gait comparison | Traversal time, successful trials, and body-tilt variation for two walking patterns |
| Sensor-assisted motion | Obstacle response accuracy and stopping distance using an added distance sensor |
| Tilt-aware control | Body-tilt variation before and after a conservative posture adjustment |
| FPGA command buffering or watchdog | Update timing, command-loss response, and FPGA resource cost |
| Teleoperation and telemetry | Command-to-PWM latency and behavior during communication interruptions |
| Hardware–software partitioning | Compare software scheduling with FPGA timing under processor load |

Each project delivers source code, a system/interface diagram, calibration records, test evidence, quantitative results, a final demonstration, and an individual contribution statement. Measurements of energy or joint position require suitable instrumentation.

## Required Lab Components

Equipment allocation will be confirmed before enrollment. The planned shared setup includes:

- A Terasic SpiderX with DE10-Nano and servo motor card.
- Manufacturer-specified power supply or battery arrangement, microSD card, and card reader.
- Appropriate programming/serial USB cables and an Ethernet connection.
- A compatible USB Bluetooth adapter for the supplied remote-control demonstration.
- A supported development workstation and access to a logic analyzer or oscilloscope.
- A stable support stand and clear test area for calibration.
- Optional sensors selected to match the available GPIO interface and power requirements.

Initial tests use bounded joint commands with the robot supported and a reachable power disconnect. Preserve the servo card's current and battery protections, and check interface voltage before attaching external sensors.

## Resources

- [Terasic SpiderX overview](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334)
- [SpiderX specifications](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=2#contents)
- [Manuals, programming guide, source package, and Linux image](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=4#contents)
- [DE10-Nano platform](https://de10-nano.terasic.com)
- [Companion x196–x296 Pico W project]({{< relref "/projects/x96_intro_ceng_pico" >}})

*Documentation reviewed December 18, 2026. Hardware bring-up and toolchain compatibility remain to be validated before the course offering.*
