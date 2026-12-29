---
title: "Pico W Lab 7: Multitasking"
summary: "Classroom overview of interrupts, timers, two cores, and the super clock project."
date: 2026-12-29
type: slides
draft: false
slides:
  theme: white
---

# Multitasking

Pico W · Lab 7 · Laboratory overview

From a sequential program to a connected **super clock**.

Based on Galen Sasaki's laboratory handout.

---

## What are we building?

- Keep and display 24-hour time.
- Read temperature and humidity with the DHT11.
- Show readings on an OLED and serve them over the network.
- Make the finished system portable and battery powered.

**Opening question:** What happens to the clock while a network request waits?

---

## Four ways to coordinate work

| Mechanism | What it does |
| --- | --- |
| Interrupt | Responds to an event, then returns to the interrupted work |
| Timer | Triggers work at a scheduled interval |
| Second core | Runs another thread alongside the main thread |
| Mutex | Coordinates access to shared data |

---

## Start with a working baseline

**Task 1**

- Use the Pico W, breadboard, DHT11, and SSD1306 OLED.
- Run the supplied `multitask.py` before changing it.
- Observe the initial time, sensor readings, and server output.
- Allow time for the TimeAPI request to return.

[Supplied Python code](../../docs/labs/picow/code-files/)

---

## Make the clock correct

**Task 2: improve `MyClock.inc_sec()`**

- Increment seconds, then carry into minutes and hours.
- Test ordinary increments and every rollover boundary.
- Check that `23:59:59` becomes `00:00:00`.

**Predict before running:** What should follow `12:59:59`?

---

## Interrupts respond to events

- An interrupt temporarily redirects execution to a handler.
- The button example uses a pull-up input and a falling edge.
- Mechanical switches may bounce: one press can produce several edges.
- Compare the physical event with the events the program records.

**Discuss:** Why is a button press different from polling once per second?

---

## Schedule updates explicitly

**Task 3: periodic timers and global flags**

| Activity | Requested interval |
| --- | --- |
| Increment the clock | 1 second |
| Update temperature | 7.5 seconds |

Let callbacks signal pending work; let the main loop handle it.

The handout suggests a short main-loop delay, such as `0.05` seconds.

---

## Separate sensing from display

**Task 4**

- Replace the internal ADC temperature with DHT11 readings.
- Acquire both temperature and humidity.
- Test the sensor independently before integrating it.
- Check that the configured GPIO matches the actual wiring.

The source's DHT11 example has a pin/comment mismatch; check the [source notes](../../docs/labs/picow/source-notes/).

---

## Put the server on the other core

**Task 5**

- Run the server on the Pico W's second core.
- Keep time and sensor updates available to both threads.
- Compare the server's readings with the Thonny output.
- Check whether serving a request delays the other work.

**Key idea:** Separate execution still uses shared data.

---

## Finish the super clock

**Tasks 6–7**

- Task 6: replace the main core's Thonny display with the OLED.
- Keep the web server running on the other core.
- Task 7: make the clock portable and battery powered.
- Demonstrate matching time and readings on the OLED and browser.

---

## Shared memory can race

Two threads write a two-character buffer:

| Writer A | Writer B | Possible mixed result |
| --- | --- | --- |
| `ab` | `yz` | `yb` or `az` |

The final result depends on the order of individual writes.

**Discuss:** Which operations must stay together?

---

## Optional Task 8: mutual exclusion

- Protect clock updates with a mutual exclusion lock.
- Identify the critical section before adding the lock.
- Allow only one updater inside that section at a time.
- Check that the lock is released after the update.

The handout's appendix is a classroom sketch; use the [source notes](../../docs/labs/picow/source-notes/) when reviewing it.

---

## Demonstrate and explain

- Show a correct midnight rollover.
- Show the requested 1-second and 7.5-second updates.
- Read the same values from the OLED and web server.
- Explain one blocking operation and one shared-data risk.

**Exit question:** Which improvement required concurrency, and which required correctness?

---

## Continue with the full lab

[Lab 7 instructions](../../docs/labs/picow/lab_07/) · [Original PDF](../../docs/labs/picow/lab_07/original.pdf)

[Python downloads](../../docs/labs/picow/code-files/) · [Source example notes](../../docs/labs/picow/source-notes/)

Complete instructions, code, wiring details, and appendices remain in the handout.
