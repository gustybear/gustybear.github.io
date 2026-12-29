---
title: 'Pico W Lab 03: Digital Circuits'
summary: 'Classroom overview of state, timing, buttons, the DHT11, and all five Lab 3 tasks including Binary Simon.'
date: 2026-12-29
type: slides
draft: false
slides:
  theme: white
---

# Lab 3: Digital Circuits

**Raspberry Pi Pico W — laboratory overview**

Based on the lab handout by **G. Sasaki** · September 29, 2025

---

## Build a system that remembers

- Connect functions and objects to digital-circuit behavior.
- Use the Pico W setup, two red LEDs, and two 220 Ω resistors.
- Add two push buttons; use the DHT11 for the sensor task.
- A passive buzzer supports the optional sound extension.

**Today’s question:** When does an output depend on the past?

---

## Combinational or sequential?

```python
def stateless(x):
    result=x*x
    return result
```

- A combinational circuit depends on the current input.
- A sequential circuit also has stored state.
- State can change after each interaction.

**Predict:** Must the same input always produce the same output?

---

## Tasks 1–2 · Review objects and state

- **Task 1:** View the MicroPython objects review tutorial.
- **Task 2:** Complete the follow-up objects tutorial.
- Trace the handout’s `stateless` function and `stateful_obj` together.
- Input `1` produces `1` at time 0 and `49` at time 3, after intervening inputs.

**Explain:** What changed between those two calls?

---

## Clock edges coordinate data transfer

![Clock and data timing from the handout](../../docs/labs/picow/lab_03/images/page-06-figure-01.png)

- The receiver captures data at a positive clock edge.
- Data must be stable when it is captured.
- A timing diagram shows which value is read at each edge.

**Trace:** Read the receiver’s sequence from left to right.

---

## Transfer a word one bit at a time

- Parallel transfer uses several data connections at once.
- Serial transfer sends the bits in sequence.
- The example uses data, start, and clock signals.
- Sender and receiver shift their stored values as bits move.

**Checkpoint:** Explain how the receiver knows a transfer is beginning.

---

## Task 3 · Reliable button input

<img src="../../docs/labs/picow/lab_03/images/page-12-figure-01.png" alt="Switch bounce from the handout" style="max-height: 270px; width: auto;">

- Follow the pull-up resistor and push-button tutorials.
- In the game’s pull-up setup, a pressed button reads `0`.
- Debounce so one press is treated consistently.

**Discuss:** Why can one press create several transitions?

---

## Task 4 · Read the DHT11

![DHT11 communication start from the handout](../../docs/labs/picow/lab_03/images/page-18-figure-01.png)

- Follow the DHT11 temperature and humidity tutorial.
- The MCU starts the exchange on the shared Data line.
- Short and long pulses encode bits; there is no separate clock line.

---

## Check the sensor’s communication

- Identify power, ground, and Data before testing.
- Follow the pulse sequence and the returned data bytes.
- Use the checksum to detect a transfer error.
- The handout’s Appendix A is a deliberately nonworking example to analyze.

**Explain:** Why is sampling a pin once different from measuring a pulse length?

---

## Task 5 · Binary Simon

- Build a memory game with left and right buttons and LEDs.
- Reveal an eight-bit pattern progressively; the player repeats it.
- A win blinks the LEDs alternately; a loss blinks them together.
- Build and test one stage at a time.

**Plan:** What is the smallest version you can test first?

---

## Task 5 · Establish the inputs and outputs

- **5.1:** Blink the LEDs alternately.
- **5.2:** Blink the LEDs simultaneously.
- **5.3:** Extract and test an individual bit.
- **5.4:** Attach and test both push buttons.

```python
def bit_value(value,bit):
    return (value>>bit)&1
```

---

## Task 5 · Complete a one-bit game

- **5.5:** Obtain a random value.
- **5.6:** Display its selected bit on an LED.
- **5.7:** Wait for a button press and record left or right.
- **5.8:** Display whether the player won or lost.

**Checkpoint:** Demonstrate both outcomes before extending the sequence.

---

## Task 5 · Extend a working game

- **5.9:** Extend the game to two random bits.
- **5.10:** Extend it to eight random bits.
- **Optional 5.11:** Add sound with the passive buzzer.
- Retest the earlier behavior after each addition.

**Discuss:** Which state must the program remember as the sequence grows?

---

## Demonstrate and explain

- Trace one state change and one bit transfer.
- Show reliable button input and explain the DHT11 timing.
- Demonstrate Binary Simon with both win and loss feedback.

[Full Lab 3 handout](../../docs/labs/picow/lab_03/) · [Original PDF](../../docs/labs/picow/lab_03/original.pdf)
