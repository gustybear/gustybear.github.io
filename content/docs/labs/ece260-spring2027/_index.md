---
title: "ECE 260: Spring 2027 FPGA Laboratories"
subtitle: "Individual workbooks · Basys 3 · Open-source build flow"
summary: "Fifteen digital-design workbooks with public starter RTL, testbenches and ECE 161 connections."
date: 2026-12-29T00:00:00-10:00
weight: 2
sidebar:
  open: true
---

[Spring 2027 course page](../../../teaching/course_ece260_2027_spring/) · [Setup and bitstream build guide](setup/) · [Download all starter sources](../../../downloads/ece260-spring2027/ece260-all-starters.zip)

Each lab is an independent Markdown workbook and a self-contained student download. The ZIP includes unfinished RTL solution templates, the self-checking testbench, shared support modules, Basys 3 constraints, build/export scripts and a blank report template. Completed solutions and instructor answer keys are private and are not included in these downloads.

Start with the [setup guide](setup/): simulate with Icarus Verilog, complete the marked RTL, then use Apio/openXC7 to synthesize, place and route, generate the FPGA bitstream and program the board. The guide distinguishes functional checks from physical implementation and board validation. A passing simulation does not establish timing closure or successful hardware operation.

Labs 01–14 occupy one 165-minute meeting each; Lab 15 spans two meetings. Labs 12–14 keep simulation as their core architecture evidence and include an optional board demonstration. Every lab starts from a clean supplied project, so an unfinished earlier lab does not block the next one. Dates below are the proposed meeting sequence; follow the course page and instructor announcements for submission deadlines.

{{< scroll-table "ECE 260 laboratory workbooks and downloads" >}}

| Lab | Meeting | Individual workbook | ECE 161 connection | Starter ZIP |
| --- | --- | --- | --- | --- |
| 01 | Jan 12 | [First FPGA design](lab01/) | Introduction to Computers; Digital Circuits and Objects | [ZIP](../../../downloads/ece260-spring2027/ece260-lab01-starter.zip) |
| 02 | Jan 19 | [Bits and meaning](lab02/) | Introduction to Computers; OLED Display | [ZIP](../../../downloads/ece260-spring2027/ece260-lab02-starter.zip) |
| 03 | Jan 26 | [Digital decisions](lab03/) | Circuits; Digital Circuits and Objects | [ZIP](../../../downloads/ece260-spring2027/ece260-lab03-starter.zip) |
| 04 | Feb 2 | [Equivalent logic](lab04/) | Digital Circuits and Objects | [ZIP](../../../downloads/ece260-spring2027/ece260-lab04-starter.zip) |
| 05 | Feb 9 | [Hierarchical channel selector](lab05/) | Digital Circuits and Objects; OLED Display | [ZIP](../../../downloads/ece260-spring2027/ece260-lab05-starter.zip) |
| 06 | Feb 16 | [Eight-bit ALU and flags](lab06/) | Introduction to Computers; Digital Circuits and Objects | [ZIP](../../../downloads/ece260-spring2027/ece260-lab06-starter.zip) |
| 07 | Feb 23 | [State, reset and events](lab07/) | Digital Circuits and Objects; Multitasking | [ZIP](../../../downloads/ece260-spring2027/ece260-lab07-starter.zip) |
| 08 | Mar 2 | [Binary Simon FSM](lab08/) | Digital Circuits and Objects; Multitasking | [ZIP](../../../downloads/ece260-spring2027/ece260-lab08-starter.zip) |
| 09 | Mar 9 | [Digital night lamp and PWM](lab09/) | Circuits; Digital Circuits and Objects | [ZIP](../../../downloads/ece260-spring2027/ece260-lab09-starter.zip) |
| 10 | Mar 23 | [Shift-add engine](lab10/) | Introduction to Computers; Multitasking | [ZIP](../../../downloads/ece260-spring2027/ece260-lab10-starter.zip) |
| 11 | Mar 30 | [Reliable streams and timing](lab11/) | Client–Server Communication; Internet and Performance; Multitasking | [ZIP](../../../downloads/ece260-spring2027/ece260-lab11-starter.zip) |
| 12 | Apr 6 | [Instructions through a processor](lab12/) | Introduction to Computers; Digital Circuits and Objects | [ZIP](../../../downloads/ece260-spring2027/ece260-lab12-starter.zip) |
| 13 | Apr 13 | [Pipeline hazards and performance](lab13/) | Internet and Performance; Multitasking | [ZIP](../../../downloads/ece260-spring2027/ece260-lab13-starter.zip) |
| 14 | Apr 20 | [Cache lookup and locality](lab14/) | Internet and Performance; Multitasking | [ZIP](../../../downloads/ece260-spring2027/ece260-lab14-starter.zip) |
| 15 | Apr 27 and May 4 | [EdgeDot-4 serial and parallel accelerator](lab15/) | Introduction to Computers; Internet and Performance; Multitasking | [ZIP](../../../downloads/ece260-spring2027/ece260-lab15-starter.zip) |

{{< /scroll-table >}}

There is no laboratory meeting during spring recess on March 16. Lab 15's first meeting develops the serial and parallel engines; its second meeting demonstrates runtime inputs and compares implementation reports.

## A bridge from ECE 161

The proposed [ECE 161: Introduction to Computer Engineering Laboratories](../../../teaching/course_ece161_proposed/) uses the [Pico W lab sequence](../picow/) to introduce programming, circuits, displays, communication, performance and multitasking. ECE 260 revisits those applications by implementing the digital mechanisms in hardware: logic, state, arithmetic, control, interfaces and computing architectures. ECE 161 is helpful preparation, not a prerequisite. These FPGA labs do not require a Pico W, OLED, network service or external sensor.

Each workbook links directly to the relevant Pico W topics and includes a transfer checkpoint. Version control and evidence-based use of AI carry through every lab. Use private course submissions for completed solutions; the public downloads provide starter templates and tests.

## What to submit

Use the blank report template in your lab folder. Preserve your initial prediction, first meaningful test failure, final passing log, source revision and tool versions. Add the lab's required waveform, board observation or measured implementation report, plus an individual explanation. A testbench checks the specified cases; add the independent case or deliberate-fault experiment requested by the workbook.

Do not substitute screenshots for source files or claim board measurements from simulation. Keep generated build files separate from editable source. The [setup guide](setup/) explains the simulation command, project export, bitstream build, board programming and optional Vivado route.
