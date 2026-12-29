---
title: 'Pico W Lab 01: Introduction to Computers'
summary: 'Classroom overview of computer organization, MicroPython, number representations, and the three Lab 1 tasks.'
date: 2026-12-29
type: slides
draft: false
slides:
  theme: white
---

# Lab 1: Introduction to Computers

**Raspberry Pi Pico W — laboratory overview**

Based on the lab handout by **G. Sasaki** · September 29, 2025

---

## From Python to physical behavior

- Identify the CPU, memory, and input/output in a computer.
- Use MicroPython to control the Pico W.
- Connect binary data and timing to visible LED behavior.

**Today’s question:** How does a number in a program change the outside world?

---

## Start with the board

![Pico pinout from the lab handout](../../docs/labs/picow/lab_01/images/page-06-figure-01.png)

- Bring the Pico W and a micro USB connector.
- Distinguish a GPIO name from its physical pin number.
- On the Pico W, use `'LED'` for the onboard LED.

---

## Task 1 · Establish the workflow

- Follow the introductory video in the handout.
- Hold **BOOTSEL** while connecting the Pico W to the computer.
- Install Thonny and the Pico W MicroPython firmware.
- Type and run the handout’s LED test program.

**Checkpoint:** Can you explain each step from editing code to seeing the LED change?

---

## A first output

```python
from machine import Pin
myLED=Pin('LED',Pin.OUT)
myLED.value(1)
myLED.value(0)
```

- The pin object controls the onboard LED.
- `1` turns it on; `0` turns it off.
- The handout adds delays so the changes become visible.

**Predict:** What would you observe without a delay?

---

## One value, several representations

- Decimal uses base 10; binary uses base 2.
- Hexadecimal uses base 16 and digits `0–9`, `A–F`.
- Four binary bits correspond to one hexadecimal digit.
- Signed values require an agreed representation, such as twos complement.

**Try it:** Explain why decimal `13`, binary `1101`, and hexadecimal `0xD` agree.

---

## Data lives in memory

![CPU and memory buses from the handout](../../docs/labs/picow/lab_01/images/page-18-diagram-from-table.png)

- An address selects a memory location.
- Data buses carry values between the CPU and memory.
- Several adjacent bytes can represent one larger value.

**Trace:** What changes when the CPU reads rather than writes?

---

## Work with individual bits

- AND can select bits; OR can set bits.
- XOR compares bit values; NOT complements them.
- Shifts move bit positions left or right.
- Addition can produce a carry into the next position.

**Predict first:** Write the bits before evaluating a bitwise expression.

---

## Task 2 · Build a hexadecimal representation

- Adapt the handout’s binary-conversion program to base 16.
- Use division and remainders to extract digits.
- Convert digit values `10–15` to hexadecimal letters.
- Construct the result yourself; the task excludes `hex(x)`.

**Checkpoint:** Trace the digits for a small integer before testing larger values.

---

## Brightness through timing

![PWM timing diagram from the handout](../../docs/labs/picow/lab_01/images/page-09-figure-01.png)

- The period is the duration of one complete cycle.
- Duty cycle is the fraction of that cycle spent on.
- PWM changes the on-time to control apparent LED brightness.

**Predict:** What changes between 30% and 50% duty cycle?

---

## Task 3 · A repeating brightness sweep

- Use the handout’s **30 ms** cycle.
- Increase duty cycle by **10% every 500 ms**.
- After reaching 100%, repeat from 0%.
- Refactor the inner loop into a `cycle` function.

**Checkpoint:** Explain what belongs inside the function and what controls repetition.

---

## Debug with a specific observation

- Verify the Pico W connection and the selected MicroPython environment.
- Check straight quotes, indentation, timing units, and integer loop bounds.
- Test one output or one conversion step at a time.
- Compare the observed behavior with your prediction.

**Discuss:** Is the mismatch in the data, the program, or the timing?

---

## Take the overview to the bench

- Demonstrate the LED setup and brightness sweep.
- Explain your base-16 conversion without reading the code aloud.
- Use the full handout for instructions, source notes, code, and task answers.

[Full Lab 1 handout](../../docs/labs/picow/lab_01/) · [Original PDF](../../docs/labs/picow/lab_01/original.pdf)
