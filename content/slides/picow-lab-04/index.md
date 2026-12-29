---
title: "Pico W Lab 4: OLED Display"
summary: "Classroom overview: serial interfaces, OLED graphics, joystick input, and a single-player Pong game."
date: 2026-12-29
type: slides
draft: false
slides:
  theme: white
---

# Lab 4 · OLED Display

## Laboratory overview

G. Sasaki · Raspberry Pi Pico W laboratories

From pixels and joystick input to a playable game.

---

## What will you build?

- Draw graphics on a 128 × 64 OLED display.
- Read and calibrate a joystick.
- Combine movement, collisions, and scoring in single-player Pong.

**Discuss:** What must the program remember between frames?

---

## Parts and first connections

- Pico W, OLED 1306 display, and joystick.
- Use I2C channel 1 for this lab’s display.
- SDA → GP2; SCL → GP3; connect power and common ground.
- Use Thonny to test each component before combining them.

**Check:** Distinguish GPIO numbers from physical pin numbers.

---

## Circuit ideas behind the hardware

- Logic gates turn input bits into output bits.
- Capacitors store charge and affect changing signals.
- Transistors act as electronically controlled switches.
- Serial interfaces move data between the Pico and peripherals.

**Predict:** Why does a display need both power and data connections?

---

## SPI and I2C: two serial interfaces

- SPI uses a clock, data lines, and chip-select signals.
- I2C shares SDA and SCL among addressed devices.
- The controller initiates a transfer; the selected device responds.
- This OLED uses I2C; its library handles the transfer details.

**Check:** Which wires carry data, and which provide power?

---

## Task 1 · Make the OLED work

![OLED display from the Lab 4 handout](../../docs/labs/picow/lab_04/images/figure-p24-01.png)

- Complete the getting-started, circle, and Lissajous tutorials.
- Learn how pixel coordinates map to the display.
- Optional: convert a picture into an OLED image.

---

## Task 1 · Initialize the display

Excerpt from the handout’s game setup:

```python
from machine import Pin, I2C
from ssd1306 import SSD1306_I2C

i2c=I2C(1,sda=Pin(2),scl=Pin(3),freq=400000)
dsp=SSD1306_I2C(128,64,i2c)
```

- Save the display driver on the Pico W.
- Match the channel and pins to your wiring.
- Confirm a simple drawing before adding game logic.

---

## Task 2 · Read the joystick

- Two potentiometers represent the x and y directions.
- ADC readings range from 0 to 65,535.
- Complete the joystick, calibration, and angular-position tutorials.
- Record the center and movement limits of your own joystick.

**Check:** Does the reading stay perfectly still at the center?

---

## Task 3.1 · Model the game

- The ball stores x/y position and x/y step size.
- Update its state and the display every 10 ms.
- The court tracks boundaries and the score.
- A downward hit on the paddle increases the score.

**Predict:** Which state changes when the ball hits a wall?

---

## Task 3.2 · Bounce without a paddle

![Ball overshoot and reflection at the right wall](../../docs/labs/picow/lab_04/images/figure-p27-01.png)

- Run the ball-and-court example before adding controls.
- Reverse direction and reflect any overshoot at a wall.
- Identify the parent `Court` class and child `Ball` class.

---

## Task 3.3 · Add a stationary paddle

- Center a paddle: 50 pixels wide, 1 pixel deep.
- Place it 10 pixels above the bottom.
- Bounce only when the ball crosses the paddle from above.
- Check the ball’s x-position at the crossing point.

**Test:** A ball approaching from below should pass through.

---

## Task 3.4 · Let the player move it

- Shorten the paddle to 30 pixels.
- Move left or right using the joystick.
- Greater joystick deflection should move the paddle faster.
- Keep the paddle’s movement within the court.

**Demonstrate:** Gentle movement, fast movement, and a scored hit.

---

## Build confidence one layer at a time

- Blank OLED? Check power, SDA/SCL, and the driver file.
- Drifting paddle? Revisit joystick calibration.
- Ball misses the paddle? Trace the crossing position.
- Wrong score? Check the downward-hit condition.

**Explain:** Show one bug and the observation that located it.

---

## Continue in the full handout

- [Full Lab 4 handout](../../docs/labs/picow/lab_04/): tutorials, wiring, tasks, and examples.
- [Original PDF](../../docs/labs/picow/lab_04/original.pdf): complete source figures and layout.
- Demonstrate the game and explain how input changes its state.

Overview based on G. Sasaki’s September 29, 2025 handout.
