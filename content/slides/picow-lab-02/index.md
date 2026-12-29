---
title: 'Pico W Lab 02: Circuits and Breadboard'
summary: 'Classroom overview of circuits, breadboards, ADC, PWM, and the eight Lab 2 tasks.'
date: 2026-12-29
type: slides
draft: false
slides:
  theme: white
---

# Lab 2: Circuits and Breadboard

**Raspberry Pi Pico W — laboratory overview**

Based on the lab handout by **G. Sasaki** · September 29, 2025

---

## Sense, compute, respond

- Build circuits that connect the Pico W to physical components.
- Read an analog input and interpret its digital value.
- Control LED brightness and color with PWM.

**Today’s question:** How can a lamp respond automatically to a darker room?

---

## Prepare the parts

- Pico W, micro USB connector, and breadboard.
- Four red LEDs, an RGB LED, and four 220 Ω resistors.
- Potentiometer and photoresistor.
- A 10 kΩ resistor for the light-sensing divider.

**Before wiring:** Identify the component leads and the breadboard connections.

---

## Circuit ideas you will use

- Voltage is a difference in electric potential.
- Current flows through a connected circuit.
- Ohm’s law relates the quantities: **V = I × R**.
- Power is **P = I × V**; avoid unintended short circuits.

**Predict:** At the same voltage, how does more resistance change current?

---

## A voltage divider turns resistance into a signal

![Voltage divider from the handout](../../docs/labs/picow/lab_02/images/page-08-figure-02.png)

- Two series resistors divide the applied voltage.
- Read the voltage at their junction.
- A variable resistor makes that voltage respond to a physical change.

---

## Tasks 1–2 · Wire and count

- **Task 1:** Follow the breadboard tutorial; build an LED circuit with a 220 Ω resistor.
- Check LED polarity, ground, and breadboard row connections.
- **Task 2:** Build the four-LED binary counter using GPIO 12–15.
- Reduce repetitive code with lists and loops.

**Checkpoint:** Identify which LED represents each binary bit.

---

## Tasks 3–4 · Read an analog input

- ADC converts an analog voltage into a digital value.
- **Task 3:** Read a potentiometer using the tutorial.
- **Task 4:** Watch the tutorial that controls three LEDs with a potentiometer.
- Connect changes in the input reading to changes in the output.

**Observe:** Record what happens as you turn the potentiometer.

---

## Task 5 · Control brightness with PWM

- Follow the “Getting Analog Output Using PWM” tutorial.
- Keep frequency and duty cycle conceptually separate.
- Change the fraction of each cycle spent on.
- Save this circuit configuration for Task 6.

**Checkpoint:** Demonstrate two visibly different brightness levels.

---

## Task 6 · Build a night lamp

![Photoresistor voltage divider from the handout](../../docs/labs/picow/lab_02/images/page-22-figure-01.png)

- Reuse the PWM LED circuit from Task 5.
- Connect the photoresistor divider to an analog input.
- Make the LED brighter as the room becomes darker.

---

## Task 6 · Calibrate the response

- **6.1–6.2:** Restore the LED circuit; build and measure the divider.
- **6.3:** Map darkest to 100% duty and brightest to 0%.
- **6.4:** Learn the dark and bright readings during the first five seconds.
- Cover, then uncover the sensor; blink the LED three times when calibration ends.

**Checkpoint:** Test the lamp at both endpoints and an intermediate light level.

---

## Task 7 · Mix red, green, and blue

![RGB LED from the handout](../../docs/labs/picow/lab_02/images/page-24-figure-01.png)

- Follow the RGB LED tutorial; use a resistor for each color.
- The handout maps red, green, blue to GPIO 13, 14, 15.
- Add a paper cover to help blend the light; keep the setup for Task 8.

---

## Task 8 · Enter a color as hexadecimal

```python
rgb = input("Enter RGB in hex: ")
rgb_val=int(rgb,16)
```

- Accept a color such as `FFA500` or `0xFFA500`.
- Separate the red, green, and blue byte values.
- Use those values to control the RGB LED.

**Decode:** Orange `FF A5 00` means `(255, 165, 0)`.

---

## Task 8.1 · Move between colors

- Ask for a start color and a final color.
- Transition between them over **one second**.
- Interpolate each channel from its start value to its final value.
- Optional extension: transition through the rainbow colors in the handout.

**Checkpoint:** Verify the two endpoints before adjusting the intermediate steps.

---

## Check the complete system

- Trace the path: sensor → ADC reading → program → PWM → LED.
- Check wiring and raw readings before changing the control logic.
- Demonstrate the calibrated night lamp and a chosen RGB transition.

[Full Lab 2 handout](../../docs/labs/picow/lab_02/) · [Original PDF](../../docs/labs/picow/lab_02/original.pdf)
