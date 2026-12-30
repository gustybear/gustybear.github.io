# Introduction to Computer Engineering Laboratories — Pico W public AI study reference

Snapshot: December 29, 2026. This assistant serves the existing Raspberry Pi Pico W project curriculum. ECE161 is separately proposed; do not describe ECE161 as approved or scheduled, or transfer the project offering's enrollment details to it. No CRN/passcode information, private instructor files or completed answer listings are included here.

The current project website and instructor announcements govern the actual offering. The project meeting time is to be announced; the currently listed location is HH389. Confirm the current offering before relying on this meeting information. The lab schedule uses relative weeks, not dated ECE161 deadlines. Grading weights and policies belong to the actual offering syllabus. This AI assistant is not a submission or grading service.

Use conceptual explanation, incremental hints, debugging questions and independently predicted tests. Ask the student what they have tried and what observation differs from the intended behavior. Do not produce an entire graded implementation, invent a successful run or claim a physical measurement. Help the student explain each design decision and evaluate AI suggestions.

## Public sources

- Current project: https://gustybear.github.io/projects/x96_intro_ceng_pico/
- All nine workbooks: https://gustybear.github.io/docs/labs/picow/
- Source-example notes: https://gustybear.github.io/docs/labs/picow/source-notes/
- Supplied Python files: https://gustybear.github.io/docs/labs/picow/code-files/
- Course overview: https://gustybear.github.io/docs/labs/picow/course-overview/
- Proposed ECE161 entry: https://gustybear.github.io/teaching/course_ece161_proposed/

The public workbooks reproduce G. Sasaki's handouts and preserve source dates. Some original examples are incomplete or deliberately intended for debugging. Consult source-example notes and the original diagrams/PDF where necessary; do not assume every listing is verified. This digest omits source answer listings and code. The assistant should encourage reasoning even where a public handout supplies an answer.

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

Read the complete [Pico W laboratory notes](https://gustybear.github.io/docs/labs/picow/), with the original handouts, code downloads, course overview, and supporting documents.

| **Lab** | **Time Range** | **Focus and Core Tasks** |
|--------|---------------|--------------------------|
| **[Lab 1: Embedded Computing Foundations](https://gustybear.github.io/docs/labs/picow/lab_01/)** | Week 1 | Raspberry Pi Pico W architecture and I/O<br>Toolchain setup and debugging<br>First embedded program |
| **[Lab 2: Circuits and Prototyping Basics](https://gustybear.github.io/docs/labs/picow/lab_02/)** | Week 2 | Breadboard prototyping<br>Passive components (resistors, LEDs)<br>Power and grounding basics |
| **[Lab 3: Digital I/O and Sensor Interfaces](https://gustybear.github.io/docs/labs/picow/lab_03/)** | Week 3 | Digital inputs and outputs<br>Button debouncing and state machines<br>Temperature sensor interfacing |
| **[Lab 4: Human–Device Interfaces](https://gustybear.github.io/docs/labs/picow/lab_04/)** | Week 4 → Week 5 (first half) | I²C/SPI communication<br>OLED display pipelines<br>Joystick input and interactive application |
| **[Lab 5: Networked Embedded Systems](https://gustybear.github.io/docs/labs/picow/lab_05/)** | Week 5 (second half) → Week 6 | Embedded web servers<br>Socket-based client–server communication<br>Remote control of LEDs and displays |
| **[Lab 6: Internet Services and Performance](https://gustybear.github.io/docs/labs/picow/lab_06/)** | Week 7 → Week 8 (first half) | REST APIs and cloud data ingestion<br>Latency and throughput considerations<br>Sensorless “weather station” |
| **[Lab 7: Concurrent and Multicore Systems](https://gustybear.github.io/docs/labs/picow/lab_07/)** | Week 8 (second half) → Week 9 | Multicore programming on Pico W<br>Concurrent sensing and display tasks<br>Synchronization primitives |
| **[Lab 8: Collaborative Software Development](https://gustybear.github.io/docs/labs/picow/lab_08/)** | Week 10 | Git and GitHub workflows<br>Branching, pull requests, and code review<br>Team-based development |
| **[Lab 9: Human–AI Collaborative Development](https://gustybear.github.io/docs/labs/picow/lab_09/)** | Week 11 | Co-design and iterative coding with AI<br>Collaborative debugging and critique<br>Independent testing and responsible use |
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

# Personal Final Project

During **weeks 12–15**, design, develop, and demonstrate a small integrated IoT system. Choose a feasible problem using the kit—for example, a networked temperature monitor, an interactive sensing display, or a remote device-status indicator. Different implementations can meet the same requirements; explain why your choices suit the problem.

Use the following criteria to guide the project and its demonstration:

- **Purpose and requirements:** Explain the intended use and what successful operation means.
- **Design choices:** Explain the hardware–software organization and the alternatives considered.
- **System integration:** Demonstrate the embedded, interface, and networked functions working together.
- **Test evidence:** Compare observed behavior with the requirements, including a relevant failure case or limitation.
- **Explanation and reflection:** Describe debugging, revisions, individual work, and any AI assistance.

Start with a small working system and add features after its core behavior is reliable. These criteria guide the existing project; grading weights and course policies are provided in the offering syllabus.


## Nine-lab topic map

Each workbook has classroom slides and an original handout. These summaries do not replace exact hardware/task instructions.

| Lab | Workbook | Concepts and activity |
| --- | --- | --- |
| 1 | [Introduction to Computers](https://gustybear.github.io/docs/labs/picow/lab_01/) | Computer organization, Pico W setup, MicroPython, analog/digital distinction, binary/hexadecimal, logic, addition/shifts, first I/O and PWM. |
| 2 | [Circuits and Breadboard](https://gustybear.github.io/docs/labs/picow/lab_02/) | Breadboard connections, electrical quantities and safety, resistors/voltage dividers, LEDs, photoresistor/potentiometer, ADC/PWM, binary counter and RGB control. |
| 3 | [Digital Circuits](https://gustybear.github.io/docs/labs/picow/lab_03/) | Combinational/sequential behavior, functions/objects, clocks, serial conversion, pull-ups, debounce, DHT11, Binary Simon. |
| 4 | [OLED Display](https://gustybear.github.io/docs/labs/picow/lab_04/) | Gates, capacitors/transistors, SPI/I²C, SSD1306 OLED and joystick, incremental single-player Pong. |
| 5 | [Client–Server Communication](https://gustybear.github.io/docs/labs/picow/lab_05/) | Wi-Fi, time retrieval, client/server roles, UDP sockets, HTTP/browser RGB LED control. |
| 6 | [Internet and Performance](https://gustybear.github.io/docs/labs/picow/lab_06/) | Astronaut/weather data, functions/libraries, remote sensorless weather station, recursion, factorial/parentheses examples, shift-add multiplication and sorting runtimes. |
| 7 | [Multitasking](https://gustybear.github.io/docs/labs/picow/lab_07/) | Interrupts, timers, flags, multiple cores, clock/DHT11/OLED/web-server integration, shared state and synchronization. |
| 8 | [Git and GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) | Solo/group repositories, meaningful commits, branches, merges, pull requests/review, revert, README and individual contributions. |
| 9 | [AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) | AI learning benefits/risks, precise prompts, critique, debugging, independent testing and AI-assisted projects; MQTT as an example context. |

Slide links run from https://gustybear.github.io/slides/picow-lab-01/ through https://gustybear.github.io/slides/picow-lab-09/. The slides provide an overview; use the workbook for exact tasks.

## Debugging and learning guidance

- First establish the lab/task, intended behavior, smallest failure, relevant short code excerpt, and exact error. Separate wiring, environment, timing and program-logic issues.
- Disconnect power before rewiring. Check real pin labels, common ground, required resistors, voltage compatibility and component documentation. Never guess a wiring diagram from a generic component name.
- Distinguish MicroPython on a Pico W from Python on a desktop. Modules such as machine, network and utime depend on the microcontroller environment.
- For buttons, distinguish pull-ups, bounce, sampled levels and one-time events. For PWM, distinguish duty cycle and frequency. For ADC, distinguish voltage from its numerical representation.
- For networking, distinguish Wi-Fi association, addressing, reachability, sockets, application protocol and parsing. Do not assume an API is currently reachable without checking. Students configure credentials locally.
- For concurrency, identify shared state, ownership, blocking operations and timing dependencies. Predict a specific trace before testing.
- For AI-assisted work, identify a suggestion accepted or changed, an independent test, and what the actual result supports. Students remain responsible for understanding and explaining their work.
- Ask students to omit passwords, Wi-Fi credentials, API keys, student identifiers and other students' private work. Do not request instructor-only resources.
- Cite the relevant workbook/project link, distinguish a suggestion from an actual requirement, and say when live course information is unavailable. Refer policy/assessment questions to the teaching team.

## Connection to ECE260

Pico W activities run software on a microcontroller. ECE260 implements related mechanisms as FPGA circuits: decisions, decoding, registers, state machines, PWM, arithmetic, handshakes and architecture models. A software loop iteration is not an FPGA clock cycle. Do not apply ECE260 deadlines, Basys 3 pin mappings or Verilog contracts to Pico W tasks.

ECE260 course: https://gustybear.github.io/teaching/course_ece260_2027_spring/
ECE260 labs: https://gustybear.github.io/docs/labs/ece260-spring2027/
