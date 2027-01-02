---
title: "Introduction to Computer Engineering Laboratories"
subtitle: "Raspberry Pi Pico W project course, Spring 2026–present"
project_type: x96
subtext: "x96 project"

summary: "Build, test, and explain embedded systems through nine Pico W laboratories, human–AI collaboration, and a personal IoT project."

image:
  filename: featured.png
  filename_top: featured.png
  focal_point: Center

date: 2025-10-29T04:14:54-08:00

authors:
  - Yao Zheng
  - cho-hao-yu
  - Galen Sasaki

tags:
  - x96 project
  - pico
  - embedded-systems
  - cyber-physical-systems
  - ceng
  - wireless
  - sensor
  - prototyping
  - iot
  - robotics
  - automation
  - microcontroller
  - hands-on-learning
  - hardware-design
  - software-integration
  - edge-computing
  - system-design
  - rapid-prototyping
  - engineering-education
  - undergraduate-research
  - active project
links:
  - name: CRN
    url: /projects/x96_intro_ceng_pico/#logistics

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

{{< course-workspace >}}

# Executive Summary

Build and test computer engineering systems with the **Raspberry Pi Pico W**. Nine laboratories connect Python programming, circuits, sensors, device interfaces, networking, and concurrent computing. A personal integrated IoT project brings these skills together through design, implementation, testing, and explanation of engineering choices.

Students from other engineering majors can explore physical computing through applications such as environmental monitoring, instrumentation, and automation. Discuss preparation with the teaching team and degree credit with your program advisor. The skills developed here support later IoT, robotics, VIP, and capstone work.

{{< course-ai title="Ask about course materials" scope="materials" course="Pico W lab" url="https://gemini.google.com/gem/1IqUrA9ifk1ichwtoFy3ZSSrhTJwAC6Rv" >}}
**Course sources:** [Nine lab workbooks](../../docs/labs/picow/) · [Source-example notes](../../docs/labs/picow/source-notes/)

This tutor explains the current x96 project's course materials. Assignment-specific support is planned for CampusTutor. Until the course workspace is ready, follow the teaching team's current submission instructions.
{{< /course-ai >}}

# Virtual Pico W Lab {#virtual-pico-lab}

Try four exercises from the lab sequence before working with the board: a light-controlled lamp and digital input, an OLED paddle game, HTTP and MQTT messages, and a clock that shares work with a web server. Move the controls, predict what will happen, and compare the results with the linked workbooks.

{{< picow-lab >}}

These browser models illustrate program behavior. They do not emulate MicroPython or verify wiring, electrical safety, sensor accuracy, or Wi-Fi connectivity. Use the physical kit and workbook procedures to test the real system.

# Logistics {#logistics}

## CRN

{{< crn-access >}}


- **Personnel**

| Role / Personnel | Office Hours / Notes |
| --- | --- |
| Advisor: Yao Zheng ([Email](#email-bWFpbHRvOnlhby56aGVuZ0BoYXdhaWkuZWR1P3N1YmplY3Q9JTVCWDE5Ni0yOTYlMjBQaWNvJTIwVyU1RA==)) | [Schedule office hours](https://calendly.com/yaozheng-hawaii/30min) |
| Advisor: Galen Sasaki | N/A |
| TA: Cho-Hao Yu ([Email](#email-bWFpbHRvOmNoeXVAaGF3YWlpLmVkdT9zdWJqZWN0PSU1QlgxOTYtMjk2JTIwUGljbyUyMFclNUQ=)) | Mondays, 12:00–2:00 p.m. HST, Holmes Hall 451 (HOLM 451) |

- **Meeting**:
| Time                 | Location    |
| ----                 | ---         |
| To be announced      | HH389       |


# Preparation and Support

Basic familiarity with Python variables, conditionals, loops, functions, and reading simple programs is helpful. Students with limited programming experience should discuss preparation with the teaching team before enrolling. The early laboratories introduce the board, development tools, prototyping, and debugging; later laboratories build on those skills.

Use documentation and worked examples, ask for help early, and choose a final-project scope that can be built and tested with the available kit and semester time. Networking and multicore work begin with guided implementations and an explanation of their observable behavior.

# Learning Objectives

By the end of the project course, students should be able to:

- Develop and test Python programs for practical microcontroller applications.
- Assemble and debug circuits, sensors, digital I/O, and device interfaces.
- Integrate and evaluate networked and concurrent functions in an embedded system.
- Use version control and collaborative development practices, and explain individual contributions.
- Critically evaluate AI-assisted work through independent tests and explanation of engineering decisions.
- Design and demonstrate a personal integrated system, justify design choices, and explain test results and limitations.

# Course Structure
* Nine hands-on labs with related homework.
* Personal final project in weeks 12–15: design, build, test, and demonstrate an integrated IoT system.
* Collaboration within the laboratories, with each student able to explain their work and engineering decisions.
* Average commitment: **5–6 hours per week**. Plan time for the weekly meeting, laboratory work, homework, and project development.


## Human–AI Collaboration

Students learn to work with AI as a **collaborative engineering partner**: brainstorm designs, co-develop Python code, troubleshoot, and refine prototypes based on real measurements. In lab explanations and project demonstrations, identify significant AI contributions, explain which suggestions were accepted or changed, and show how the result was independently tested. Students remain responsible for understanding their code, circuits, and design decisions.

Lab 9 brings this practice together through co-design, critique, iterative debugging, and independent verification.

# Lab Schedule

Read the complete [Pico W laboratory notes](../../docs/labs/picow/), with the original handouts, code downloads, course overview, and supporting documents.

The **CampusTutor assignment** column will link to the corresponding lab or project assignment when the course workspace is ready.

| **Lab guide** | **Time range** | **Focus and core tasks** | **CampusTutor assignment** |
|--------|---------------|--------------------------| --- |
| **[Lab 1: Embedded Computing Foundations](../../docs/labs/picow/lab_01/)** | Week 1 | Raspberry Pi Pico W architecture and I/O<br>Toolchain setup and debugging<br>First embedded program | Coming soon |
| **[Lab 2: Circuits and Prototyping Basics](../../docs/labs/picow/lab_02/)** | Week 2 | Breadboard prototyping<br>Passive components (resistors, LEDs)<br>Power and grounding basics | Coming soon |
| **[Lab 3: Digital I/O and Sensor Interfaces](../../docs/labs/picow/lab_03/)** | Week 3 | Digital inputs and outputs<br>Button debouncing and state machines<br>Temperature sensor interfacing | Coming soon |
| **[Lab 4: Human–Device Interfaces](../../docs/labs/picow/lab_04/)** | Week 4 → Week 5 (first half) | I²C/SPI communication<br>OLED display pipelines<br>Joystick input and interactive application | Coming soon |
| **[Lab 5: Networked Embedded Systems](../../docs/labs/picow/lab_05/)** | Week 5 (second half) → Week 6 | Embedded web servers<br>Socket-based client–server communication<br>Remote control of LEDs and displays | Coming soon |
| **[Lab 6: Internet Services and Performance](../../docs/labs/picow/lab_06/)** | Week 7 → Week 8 (first half) | REST APIs and cloud data ingestion<br>Latency and throughput considerations<br>Sensorless “weather station” | Coming soon |
| **[Lab 7: Concurrent and Multicore Systems](../../docs/labs/picow/lab_07/)** | Week 8 (second half) → Week 9 | Multicore programming on Pico W<br>Concurrent sensing and display tasks<br>Synchronization primitives | Coming soon |
| **[Lab 8: Collaborative Software Development](../../docs/labs/picow/lab_08/)** | Week 10 | Git and GitHub workflows<br>Branching, pull requests, and code review<br>Team-based development | Coming soon |
| **[Lab 9: Human–AI Collaborative Development](../../docs/labs/picow/lab_09/)** | Week 11 | Co-design and iterative coding with AI<br>Collaborative debugging and critique<br>Independent testing and responsible use | Coming soon |
| **Final Project: Integrated IoT System** | Weeks 12–15 | End-to-end embedded and networked system<br> | Coming soon |


# Demonstrating What You Learn

Use the existing laboratory work, homework, code, and demonstrations to show both a working result and an explanation of its behavior.

| Laboratory group | Evidence to discuss or demonstrate |
| --- | --- |
| Labs 1–3: Computing, circuits, and sensing | A working program and circuit; explanation of I/O behavior; a fault identified and corrected. |
| Labs 4–5: Interfaces and networking | A responsive device interface and a functioning networked application; explanation of the path from input to output. |
| Labs 6–7: Performance and concurrency | Observations of latency, throughput, and concurrent-task behavior; explanation of a tradeoff or limitation. |
| Lab 8: Collaborative development | Version history, a reviewed change, and an explanation of individual contributions. |
| Lab 9: Human–AI collaboration | A significant AI suggestion, the student’s evaluation, and independent test evidence. |
| Final project | Requirements, design choices, an integrated demonstration, test results, and limitations. |

# Personal Final Project {#final-project}

During **weeks 12–15**, design, develop, and demonstrate a small integrated IoT system. Choose a feasible problem using the kit—for example, a networked temperature monitor, an interactive sensing display, or a remote device-status indicator. Different implementations can meet the same requirements; explain why your choices suit the problem.

Use the following criteria to guide the project and its demonstration:

- **Purpose and requirements:** Explain the intended use and what successful operation means.
- **Design choices:** Explain the hardware–software organization and the alternatives considered.
- **System integration:** Demonstrate the embedded, interface, and networked functions working together.
- **Test evidence:** Compare observed behavior with the requirements, including a relevant failure case or limitation.
- **Explanation and reflection:** Describe debugging, revisions, individual work, and any AI assistance.

Start with a small working system and add features after its core behavior is reliable. These criteria guide the existing project; grading weights and course policies are provided in the offering syllabus.

Individual scores, feedback and class records are planned for private access in CampusTutor when the course workspace is ready.

# Required Lab Components

![Raspberry Pi Pico W board](./images/raspi-pico.png)

Components will be provided.
* [SunFounder Raspberry Pi Pico W kit](https://www.digikey.com/en/products/detail/sunfounder/CN0412D/24765277)
* [OLED display](https://www.amazon.com/gp/product/B072Q2X2LL)


![Picture of two OLED screens, one of a surprised pikachu, another of a cat.](./images/oled-pika-cat.png)

# Optional Reading: Engineering Practice and Physical Computing {#optional-reading}

These optional books connect the labs to good engineering habits, clear programming, and practical system design. The selection combines recent books from 2025–2026 with enduring guides in the spirit of *The Elements of Style*. Choose the entries that interest you; no book purchase or additional hardware is required for the course. Technical work continues to use the [Pico W laboratory notes](../../docs/labs/picow/).

## Introduction to Electrical Engineering — Yasser Khan (2026)

[*Introduction to Electrical Engineering: Building Intelligent Hardware*](https://khan.usc.edu/introduction-to-electrical-engineering/), first edition, is **Boris Murmann's recommendation**, with his foreword. The author's site provides the textbook PDF. Pair Chapters 0–3 with **Labs 1–3's electronic systems, circuits, and sensors**, and explore Chapters 4 and 6 for machine learning and final-project ideas. The examples use an Arduino-based board; follow our Pico W notes for wiring, pin assignments, and code.

## The Unwritten Laws of Engineering — W. J. King and James G. Skakoon (2019 edition)

[*The Unwritten Laws of Engineering*](https://www.asme.org/publications-submissions/books/find-book/unwritten-laws-engineering-second-edition), originally published in 1944 and revised by James G. Skakoon for this second edition, is a compact guide to professional conduct, communication, responsibility, and working with others. Start here for broader engineering habits alongside **Lab 8's teamwork** and **the final project's design explanations**.

## The Elements of Programming Style — Brian W. Kernighan and P. J. Plauger (1978 edition)

[*The Elements of Programming Style*](https://www.cs.princeton.edu/~bwk/bwkbib.html), second edition (originally published in 1974), is the direct programming counterpart to Strunk and White. It develops clarity and simplicity through examples and revisions. Apply the principles to **readable Python throughout the labs** and **Lab 8's code review**; its examples use older languages. The link is the author's bibliography, rather than a full-text download.

## Debugging — David J. Agans (2002)

[*Debugging: The 9 Indispensable Rules for Finding Even the Most Elusive Software and Hardware Problems*](https://debuggingrules.com/about-the-book/) is a short, practical guide to investigating failures in hardware and software. Use it throughout **Labs 1–7** for systematic experiments, fault isolation, and recording test results, and during **Lab 9** when independently checking AI-generated suggestions. This is the most directly useful short handbook for troubleshooting the Pico W projects.

## 101 Things I Learned in Engineering School — John Kuprenas with Matthew Frederick (2018)

[*101 Things I Learned in Engineering School*](https://www.penguinrandomhouse.com/books/558357/101-things-i-learned-in-engineering-school-by-john-kuprenas-with-matthew-frederick/9781524761967/) offers brief lessons and real-world examples that develop engineering intuition. Many examples draw on civil and mechanical engineering, making it useful broader reading for **students from different engineering majors** and for thinking through **final-project design choices**.

## Programming the Raspberry Pi Pico/W in MicroPython — Harry Fairhead and Mike James (2025)

[*Programming the Raspberry Pi Pico/W in MicroPython*](https://www.iopress.info/index.php/books/pico/programming-the-raspberry-pi-pico-w-in-micropython-second-edition), third edition, is a detailed technical companion covering the original Pico W as well as Pico 2 W. Consult selected sections alongside **Labs 2–4's GPIO, sensors, and I²C/SPI**, **Labs 5–6's networking**, and **Lab 7's asynchronous and multicore work**. This is a reference to use as needed after learning basic Python.

## Python Projects for Raspberry Pi — Ben Everard (2026)

[*Python Projects for Raspberry Pi*](https://magazine.raspberrypi.com/books/python-projects-raspberry-pi-buy-now) offers further ideas using sensors, displays, web interfaces, and connected devices. Read selected projects after the introductory labs for **the personal final project**. It targets intermediate users and mixes Pico microcontrollers with Linux Raspberry Pi computers; some examples require Pico 2 or additional components, so check compatibility with the course kit.

