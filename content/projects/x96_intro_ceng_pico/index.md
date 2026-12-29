---
title: "Introduction to Computer Engineering Laboratories"
subtitle: "Raspberry Pi Pico W project course, Spring 2026–present"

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

# Executive Summary

Build and test computer engineering systems with the **Raspberry Pi Pico W**. Nine laboratories connect Python programming, circuits, sensors, device interfaces, networking, and concurrent computing. A personal integrated IoT project brings these skills together through design, implementation, testing, and explanation of engineering choices.

Students from other engineering majors can explore physical computing through applications such as environmental monitoring, instrumentation, and automation. Discuss preparation with the teaching team and degree credit with your program advisor. The skills developed here support later IoT, robotics, VIP, and capstone work.

# Logistics {#logistics}

## CRN

{{< crn-access >}}


- **Personnel**
| Advisor                                                                                                                          | Office Hours                |
| ----                                                                                                                             | ---                         |
| {{< spoiler text="Yao Zheng">}} Email yao.zheng@hawaii.edu with ''[x96 R-Pi Pico W]'' in the subject line.{{< /spoiler >}}  | [See here](https://calendly.com/yaozheng-hawaii/30min) |
| Galen Sasaki                        | N/A |

- **Meeting**:
| Time                 | Location    |
| ----                 | ---         |
| R 12:00pm - 13:00pm  | HH389       |


# Preparation and Support

Basic familiarity with Python variables, conditionals, loops, functions, and reading simple programs is helpful. Students with limited programming experience should discuss preparation with the teaching team before enrolling. The early laboratories introduce the board, development tools, prototyping, and debugging; later laboratories build on those skills.

Use documentation and worked examples, ask for help early, and choose a final-project scope that can be built and tested with the available kit and semester time. Networking and multicore work begin with guided implementations and an explanation of their observable behavior.

# Optional Reading {#optional-reading}

These books are optional companions to the project. Choose a book or selected sections that match your interests; no book purchase or additional hardware is required for the course.

## Short Guides to Engineering Practice

For concise advice in the spirit of *The Elements of Style*, start with **The Unwritten Laws of Engineering** for professional habits or **The Elements of Programming Style** for clear code. **Debugging** is especially useful while building and testing the Pico W labs.

| Book and author | Edition / year | How it supports this project |
| --- | --- | --- |
| [*The Unwritten Laws of Engineering*](https://www.asme.org/publications-submissions/books/find-book/unwritten-laws-engineering-second-edition) — W. J. King; revised by James G. Skakoon | 2nd edition, 2019; original 1944 | A compact guide to professional conduct, communication, responsibility, and working with others. Useful for teamwork and project discussions. |
| [*The Elements of Programming Style*](https://www.cs.princeton.edu/~bwk/bwkbib.html) — Brian W. Kernighan and P. J. Plauger | 2nd edition, 1978; original 1974 | The direct programming counterpart to Strunk and White: clarity and simplicity taught through examples and revisions. Apply the principles to Python and code review; the examples use older languages. The link is the author's bibliography. |
| [*Debugging: The 9 Indispensable Rules for Finding Even the Most Elusive Software and Hardware Problems*](https://debuggingrules.com/about-the-book/) — David J. Agans | 2002 classic | A short, practical guide to investigating failures in both hardware and software. Useful throughout the labs for systematic experiments, fault isolation, and recording test results. |
| [*101 Things I Learned in Engineering School*](https://www.penguinrandomhouse.com/books/558357/101-things-i-learned-in-engineering-school-by-john-kuprenas-with-matthew-frederick/9781524761967/) — John Kuprenas with Matthew Frederick | 2018 edition | Brief lessons and real-world examples that develop engineering intuition. Broadens the project beyond computing, with many examples drawn from civil and mechanical engineering. |

## Recent Practical Books (2025–2026)

| Book and author | Edition / year | How to use it |
| --- | --- | --- |
| [*Introduction to Electrical Engineering: Building Intelligent Hardware*](https://khan.usc.edu/introduction-to-electrical-engineering/) — Yasser Khan | 1st edition, 2026 | **Boris Murmann's recommendation**, with his foreword. The author's site provides the textbook PDF. Read Chapters 0–3 for circuits and sensors, and Chapters 4 and 6 for machine learning and project ideas. Hardware examples use an Arduino-based board. |
| [*Programming the Raspberry Pi Pico/W in MicroPython*](https://www.iopress.info/index.php/books/pico/programming-the-raspberry-pi-pico-w-in-micropython-second-edition) — Harry Fairhead and Mike James | 3rd edition, 2025 | A detailed technical reference for GPIO, sensors, I²C/SPI, networking, asynchronous tasks, and multicore programming. Covers the original Pico W as well as Pico 2 W; best used alongside the relevant lab. |
| [*Python Projects for Raspberry Pi*](https://magazine.raspberrypi.com/books/python-projects-raspberry-pi-buy-now) — Ben Everard | 2026 | Further project ideas after the introductory labs: sensors, displays, web interfaces, and connected devices. Written for intermediate users and mixes Pico and Raspberry Pi computer projects; some examples require Pico 2 or a Linux Raspberry Pi. |

Follow the **[Pico W laboratory notes](../../docs/labs/picow/)** for this project's wiring, pin assignments, and code. When exploring a book's example, check that its board and components match your kit.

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

| **Lab** | **Time Range** | **Focus and Core Tasks** |
|--------|---------------|--------------------------|
| **[Lab 1: Embedded Computing Foundations](../../docs/labs/picow/lab_01/)** | Week 1 | Raspberry Pi Pico W architecture and I/O<br>Toolchain setup and debugging<br>First embedded program |
| **[Lab 2: Circuits and Prototyping Basics](../../docs/labs/picow/lab_02/)** | Week 2 | Breadboard prototyping<br>Passive components (resistors, LEDs)<br>Power and grounding basics |
| **[Lab 3: Digital I/O and Sensor Interfaces](../../docs/labs/picow/lab_03/)** | Week 3 | Digital inputs and outputs<br>Button debouncing and state machines<br>Temperature sensor interfacing |
| **[Lab 4: Human–Device Interfaces](../../docs/labs/picow/lab_04/)** | Week 4 → Week 5 (first half) | I²C/SPI communication<br>OLED display pipelines<br>Joystick input and interactive application |
| **[Lab 5: Networked Embedded Systems](../../docs/labs/picow/lab_05/)** | Week 5 (second half) → Week 6 | Embedded web servers<br>Socket-based client–server communication<br>Remote control of LEDs and displays |
| **[Lab 6: Internet Services and Performance](../../docs/labs/picow/lab_06/)** | Week 7 → Week 8 (first half) | REST APIs and cloud data ingestion<br>Latency and throughput considerations<br>Sensorless “weather station” |
| **[Lab 7: Concurrent and Multicore Systems](../../docs/labs/picow/lab_07/)** | Week 8 (second half) → Week 9 | Multicore programming on Pico W<br>Concurrent sensing and display tasks<br>Synchronization primitives |
| **[Lab 8: Collaborative Software Development](../../docs/labs/picow/lab_08/)** | Week 10 | Git and GitHub workflows<br>Branching, pull requests, and code review<br>Team-based development |
| **[Lab 9: Human–AI Collaborative Development](../../docs/labs/picow/lab_09/)** | Week 11 | Co-design and iterative coding with AI<br>Collaborative debugging and critique<br>Independent testing and responsible use |
| **Final Project: Integrated IoT System** | Weeks 12–15 | End-to-end embedded and networked system<br> |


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

# Required Lab Components

![Raspberry Pi Pico W board](./images/raspi-pico.png)

Components will be provided.
* [SunFounder Raspberry Pi Pico W kit](https://www.amazon.com/SunFounder-Raspberry-Kit-MicroPython-Compatible/dp/B0BDFVL6FX)
* [OLED display](https://www.amazon.com/gp/product/B072Q2X2LL)


![Picture of two OLED screens, one of a surprised pikachu, another of a cat.](./images/oled-pika-cat.png)
