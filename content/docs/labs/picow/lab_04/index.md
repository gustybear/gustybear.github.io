---
draft: false
title: 'Lab 04: OLED Display'
subtitle: 'Raspberry Pi Pico W laboratories'
date: 2026-12-29
type: book
commentable: false
summary: 'Pico W Lab 4: OLED Display.'
tags:
  - teaching
  - picow
  - labs
weight: 4
---

[All Pico W laboratories](../) · [Original handout (PDF)](original.pdf)

This transcription preserves the handout's explanations, tasks, examples, and answers. Code quotation marks are normalized to straight quotes; source examples and pseudocode retain their original behavior. Source-page images retain the original layout of diagrams and equations.

[Markdown source](https://github.com/gustybear/gustybear.github.io/blob/main/content/docs/labs/picow/lab_04/index.md)

<!-- Source page 1 -->

## Lab 4  OLED Display

Galen Sasaki September 29, 2025

### Contents

- Introduction (very short)

- Circuit Components

  - Logic gates

  - Capacitors

- Debouncing with RC circuits

  - Transistors

- Standard Communication Interfaces

  - SPI

  - I2C

- Simple Ping Pong Game

  - I2C Device: OLED 1306 Display

  - Joystick

- Youtube tutorials

  - The Game

### Components

- Raspberry Pi Pico W

- OLED 1306 display

- Joystick

### Tasks

- Task 1. Youtube videos about the OLED display.

- Task 2. Youtube videos about the joystick

- Task 3. Make a single player pong game using the OLED display and joystick
  [Example implementation: https://youtube.com/shorts/DajLnRMYhuw?feature=share](https://youtube.com/shorts/DajLnRMYhuw?feature=share)

## 1 Introduction

This lab is a continuation of the Lab 3.

## 2 Circuit Components

### 2.1 Logic gates

To continue our exploration of combinational circuits, we’ll examine two practical design challenges that
illustrate the use of logic gates:

Example 1: Motion-Activated Light System

{{< spoiler text="Original PDF page 1" >}}

[![Original Lab 4, page 1, including all figures and original layout](source-pages/page-01.webp)](source-pages/page-01.webp)

{{< /spoiler >}}

<!-- Source page 2 -->

![Diagram from Lab 4, source page 2](images/figure-p02-01.png)

Design a lighting system for a smart home or lab workspace that turns on when motion is detected under
specific conditions

Example 2: Medical Alert System

![Diagram from Lab 4, source page 2](images/figure-p02-02.png)

Design a hospital bed monitoring system that triggers an alert if a patient is moving.

These examples set the stage for understanding how logic gates—the building blocks of digital decision-
making—can be used to implement real-world control systems.

In Lab 1, we introduced four fundamental logic operators: AND, OR, XOR (Exclusive-OR) and NOT (Complement),
which have the following truth tables:

AND:

| Input |  | Output |
| --- | --- | --- |
| A | B | Y = A AND B |
| 0 | 0 | 0 |
| 0 | 1 | 0 |
| 1 | 0 | 0 |
| 1 | 1 | 1 |

![Equation and notation from Lab 4, source page 2](images/equation-p02-01.png)

OR:

| Input |  | Output |
| --- | --- | --- |
| A | B | Y = A OR B |
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |

{{< spoiler text="Original PDF page 2" >}}

[![Original Lab 4, page 2, including all figures and original layout](source-pages/page-02.webp)](source-pages/page-02.webp)

{{< /spoiler >}}

<!-- Source page 3 -->

OR truth table, continued:

| A | B | Y = A OR B |
| --- | --- | --- |
| 1 | 1 | 1 |

![Equation and notation from Lab 4, source page 3](images/equation-p03-01.png)

XOR:

| Input |  | Output |
| --- | --- | --- |
| A | B | Y = A XOR B |
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 1 |

![Equation and notation from Lab 4, source page 3](images/equation-p03-02.png)

XOR:

| Input | Output |
| --- | --- |
| A | Y = NOT A |
| 0 | 1 |
| 1 | 0 |

![Equation and notation from Lab 4, source page 3](images/equation-p03-03.png)

Recall that AND, OR, and Exclusive-OR (XOR) are binary operators—they operate on two inputs. In contrast, NOT
is a unary operator, acting on a single input.

Using these logic operators, we can write Boolean expressions—mathematical formulas that describe how
digital systems make decisions. Parentheses are used to group operations and clarify the order in which they
are evaluated.

Let’s revisit our two practical examples:

Example 1 – continued: Motion-Activated Light System.

Design a motion-activated lighting system for a smart home or lab workspace. The system turns on a light only
when:

- Motion is detected (M = 1)

- Ambient light is low (L = 0)

- Override switch is not engaged (S = 0)

![Equation and notation from Lab 4, source page 3](images/equation-p03-04.png)

{{< spoiler text="Original PDF page 3" >}}

[![Original Lab 4, page 3, including all figures and original layout](source-pages/page-03.webp)](source-pages/page-03.webp)

{{< /spoiler >}}

<!-- Source page 4 -->

where:

- M = motion sensor output (1 if motion detected)

- L = light sensor output (1 if bright, 0 if dark)

- S = override switch (1 if override is active)

Example 2 – continued: Medical Alert System.

Design a hospital bed monitoring system that triggers an alert if

- The patient is not in bed (B = 0)

- or the bedside pressure sensor detects movement (P = 1)

A nurse can turn off the alert by an override switch (N = 0)

![Equation and notation from Lab 4, source page 4](images/equation-p04-01.png)

To simplify the expressions (i.e., reduce parentheses), we use the following precedence: NOT has precedence
over AND, which has precedence over OR. Then

![Equation and notation from Lab 4, source page 4](images/equation-p04-02.png)

and

![Equation and notation from Lab 4, source page 4](images/equation-p04-03.png)

Logic operations can be realized by physical circuits called logic gates, which are shown in Figure 1.

![Diagram from Lab 4, source page 4](images/figure-p04-01.png)

Figure 1. Logic gates.

We can use logic gates to design digital circuit solutions for the problems in Examples 1 and 2 as shown in
Figure 2.

{{< spoiler text="Original PDF page 4" >}}

[![Original Lab 4, page 4, including all figures and original layout](source-pages/page-04.webp)](source-pages/page-04.webp)

{{< /spoiler >}}

<!-- Source page 5 -->

![Diagram from Lab 4, source page 5](images/figure-p05-01.png)

![Diagram from Lab 4, source page 5](images/figure-p05-02.png)

Figure 2. Digital circuits realizing Boolean expressions.

### 2.2 Capacitors

A capacitor is a passive electronic component that stores electrical energy in the form of an electric field. It’s
made of two conductive plates separated by an insulating material called a dielectric—think of it as a tiny energy
reservoir that charges and discharges as needed.

Here’s how it works:

- When a voltage is applied across the plates, positive charge accumulates on one plate and negative
  charge on the other.

- The dielectric prevents direct current from flowing between the plates, but allows the electric field to
  build up.

- The amount of charge stored across the plates will create a voltage difference.

- This stored energy can be released later, making capacitors ideal for timing, filtering, and energy
  smoothing.

Key Formula

- Q = C x V

where:

- Q = charge stored (in coulombs)

- C = capacitance (in farads)

- V = voltage across the plates

Note that the voltage across the capacitor is proportional to the charge that it stores.

The RC circuit (resistor-capacitor circuit) is an analog circuit that uses the capacitor as shown in Figure 3.

{{< spoiler text="Original PDF page 5" >}}

[![Original Lab 4, page 5, including all figures and original layout](source-pages/page-05.webp)](source-pages/page-05.webp)

{{< /spoiler >}}

<!-- Source page 6 -->

![Diagram from Lab 4, source page 6](images/figure-p06-01.png)

Figure 3. An RC circuit.

Figure 4 shows how the circuit behaves over time as the input voltage V_in starts at 0v and then jumps to 3.3v:
the input voltage V_in is shown in blue, while the output voltage V_out is shown in brown.

![Diagram from Lab 4, source page 6](images/figure-p06-02.png)

Figure 4. Behavior of an RC circuit.

It assumed that the capacitor starts with no initial charge, which means there is no voltage drop across the
capacitor, i.e., V_out = 0v.

When V_in suddenly rises to 3.3v, current flows through the resistor. Since the current is the rate at which
charge flows, the capacitor starts accumulating charge.

- V_out increases as the capacity charges.

- The rate of increase in V_out is proportional to the current I

  - By definition, I is the rate of charge flowing into the capacitor.

  - Voltage V_out across the capacitor is proportional to the amount of stored charge.

- As current V_out increases, current I decreases.

  - The current I itself is governed by Ohm’s law:  I = (V_in – V_out)/R.

Therefore, V_out will increase but the rate of increase will slow over time because the current I will decrease
over time. As a result, V_out continues to rise, but more slowly over time, producing a smooth curve rather
than a sharp step. This gradual response is a hallmark of RC circuits.

This smoothing effect makes RC circuits ideal for debouncing—filtering out rapid, noisy transitions in digital
signals. Figure 5 shows how the RC circuit can be used to clean up a bouncy input signal.

{{< spoiler text="Original PDF page 6" >}}

[![Original Lab 4, page 6, including all figures and original layout](source-pages/page-06.webp)](source-pages/page-06.webp)

{{< /spoiler >}}

<!-- Source page 7 -->

![Diagram from Lab 4, source page 7](images/figure-p07-01.png)

Figure 5. An RC circuit as a debouncing circuit.

In your SunFounder Kepler kit, there are two types of capacitors, see Figure 6:

- Ceramic: The dielectric is ceramic.

  - As single components, they are relatively cheap.

- Electrolytic: The dielectric is liquid electrolyte.

  - They have larger capacitance than ceramic capacitors

  - They are polarized, which means that there are two sides: plus (+) and minus (-). The plus side
  should have higher voltage than the minus side, otherwise, the capacitor can cause physical
  damage and even explode.

![Diagram from Lab 4, source page 7](images/figure-p07-02.png)

Figure 6. Ceramic and electrolytic capacitors and their electronic symbols.

### 2.3 Transistors

A transistor is an electronic component that acts as both a switch and amplifier.

- As a switch: It can turn current on or off, enabling binary logic (0s and 1s) in digital circuits.

- As an amplifier: It takes a small input current and produce a larger output current—essential in audio
  devices, radios, and sensors.

It’s made from semiconductor material (usually silicon) and has three terminals. It’s one of the foundational
building blocks of modern electronics—found in everything from hearing aids to supercomputers.

There are two types of transistors:

{{< spoiler text="Original PDF page 7" >}}

[![Original Lab 4, page 7, including all figures and original layout](source-pages/page-07.webp)](source-pages/page-07.webp)

{{< /spoiler >}}

<!-- Source page 8 -->

- Field-Effect Transistor (FET): It is widely used in computer circuits as an electronic switch. The terminals
  of an FET are source, drain, and gate. As discussed in Lab 3, it is used in open drain outputs.

- Bipolar Junction Transistor (BJT): It is used in analog circuits as amplifiers. It can be used as an electronic
  switch too, though FETs are used in practice because they are better suited. The terminals of a BJT are
  emitter, collector, and base.

Figure 7 show BJT transistors and their circuit symbols. The PNP and NPN transistors are both BJTs but they are
manufactured differently. We won’t discuss this since this is beyond the scope of the lab.

![Diagram from Lab 4, source page 8](images/figure-p08-01.png)

Figure 7. Bipolar junction transistors.

![Equation and notation from Lab 4, source page 8](images/equation-p08-01.png)

300, depending on the transistor type, manufacturer, and operating conditions.

![Diagram from Lab 4, source page 8](images/figure-p08-02.png)

![Equation and notation from Lab 4, source page 8](images/equation-p08-02.png)

Sunfounder, the company of your kit, has a small project that uses an NPN BJT (S8050) as amplifier for an
audio buzzer:
[3.1 Beep — SunFounder Kepler Kit for Raspberry Pi Pico W 1.0 documentation](https://docs.sunfounder.com/projects/kepler-kit/en/latest/pyproject/py_ac_buz.html)
This boosts the sound of the buzzer. Figure 9, on the left, shows the circuit configuration. You can also drive
the buzzer without a transistor, as shown on the right of the figure; but the power from the Pico W is limited,
so the buzzer’s volume will be reduced.

{{< spoiler text="Original PDF page 8" >}}

[![Original Lab 4, page 8, including all figures and original layout](source-pages/page-08.webp)](source-pages/page-08.webp)

{{< /spoiler >}}

<!-- Source page 9 -->

![Diagram from Lab 4, source page 9](images/figure-p09-01.png)

Figure 9. Amplified buzzer circuit using an NPN BJT S8050.

Your SunFounder kit has two BJTs: NPN BJT S8050 and PNP BJT S8550:
[Transistor — SunFounder Kepler Kit for Raspberry Pi Pico W 1.0 documentation](https://docs.sunfounder.com/projects/kepler-kit/en/latest/component/component_transistor.html)

## 3 Standard Communication Interfaces

The Pico W can connect to a wide range of external devices, including keyboards, LCDs, light sensors, servos,
fans, and more. These connections rely on communication interfaces, which define how data is exchanged
between the Pico W and peripheral components.

For example, in Lab 3, the DHT11 humidity/temperature sensor used a custom protocol: bits were transmitted
using short and long pulses on a single data line. This illustrates a device-specific interface, tailored to the timing
and signaling requirements of the DHT11.

In contrast, many devices use standardized interfaces, which simplify integration and promote compatibility
across platforms. Standardization allows manufacturers to design components that work with widely adopted
protocols, eliminating the need to develop proprietary communication schemes.

The Pico W supports at least three standard interfaces:

- Serial Peripheral Interface (SPI)

![Equation and notation from Lab 4, source page 9](images/equation-p09-01.png)

- Universal Asynchronous Receiver-Transmitter (UART)

Figure 10 shows how these interfaces are mapped to the Pico’s GPIO pins:

- UART pins are shown in purple

- I2C pins in blue

- SPI pins in magenta

For instance:

{{< spoiler text="Original PDF page 9" >}}

[![Original Lab 4, page 9, including all figures and original layout](source-pages/page-09.webp)](source-pages/page-09.webp)

{{< /spoiler >}}

<!-- Source page 10 -->

- GPIO 0 (physical pin 1) can be configured for UART, I2C, or SPI

- GPIO 6 (physical pin 9) supports I2C or SPI

In the following section, we will focus on SPI and I2C, exploring how these protocols operate and how they can
be used to connect sensors, displays, and other peripherals to the Pico W.

![Diagram from Lab 4, source page 10](images/figure-p10-01.png)

![Diagram from Lab 4, source page 10](images/figure-p10-02.png)

Figure 10. Pins of a Raspberry Pi Pico.

### 3.1 SPI

The Serial Peripheral Interface (SPI) is a high-speed, synchronous communication interface used to connect
microcomputers (like the Pico W) to peripheral devices such as sensors, displays, memory chips, and more. It’s
fast, simple, and ideal for short-distance communication in embedded systems.

It uses a master-slave architecture, where one master device (usually the microcomputer) controls one or more
slave devices. Communication is full-duplex—data can be sent and received simultaneously.

SPI signal lines:

| Signal line | Name | Direction of signal | Purpose |
| --- | --- | --- | --- |
| SCLK | Serial Clock | Master --&gt; Slave(s) | Master provides a clock signal to the<br>slave(s) |

{{< spoiler text="Original PDF page 10" >}}

[![Original Lab 4, page 10, including all figures and original layout](source-pages/page-10.webp)](source-pages/page-10.webp)

{{< /spoiler >}}

<!-- Source page 11 -->

| Signal line | Name | Direction of signal | Purpose |
| --- | --- | --- | --- |
| MOSI | Master Out, Slave In | Master --&gt; Slave | Sends data from master to slave |
| MISO | Master In, Slave Out | Slave --&gt; Master | Sends data from slave to master |
| SS (or CS) | Slave Select (or Chip Select) | Master --&gt; Slave | Activates a particular slave device. In<br>other words, it selects the slave or chip<br>to be activated. |

Figure 11 has a master with a single slave, and it shows the direction of the signals. We will focus on this
configuration for now.

![Diagram from Lab 4, source page 11](images/figure-p11-01.png)

Figure 11.  SPI configuration with one slave device.

The SCLK provides the clock signal by the master. Data is transferred from the master to slave on the MOSI

![Equation and notation from Lab 4, source page 11](images/equation-p11-01.png)

deactivate.

Figure 12 shows how data is transferred. Data is transferred a byte at a time as follows. The master and slave
each have 8-bit registers, which are memory cells. A data bit is transferred between registers by having the
registers shift to the left, where the most significant bit of a register is shifted into the least significant bit of the
other register. When this is done 8 times, a data byte is transferred between the registers.

![SPI register diagram from Lab 4, source page 11](images/figure-p11-spi-registers.png)

Figure 12. SPI Master connected to a single Slave.

Table 1 is an example of transfer of single bytes between the master and slave:

- The master transfers a data byte 10010011 to the slave

- The slave transfers a data byte 01110001 to the master

![Equation and notation from Lab 4, source page 11](images/equation-p11-02.png)

{{< spoiler text="Original PDF page 11" >}}

[![Original Lab 4, page 11, including all figures and original layout](source-pages/page-11.webp)](source-pages/page-11.webp)

{{< /spoiler >}}

<!-- Source page 12 -->

Table 1. SPI Example.

| SS̅ | SCLK | Master<br>Register | Slave<br>Register | MOSI | MISO | Comment |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 |  |  |  |  |  |
| 1 | 0 | 10010011 | 01110001 |  |  | Load data in local registers |
| 1 | 1 | 10010011 | 01110001 |  |  |  |
| 1 | 0 | 10010011 | 01110001 |  |  |  |
| 0 | 1 | 10010011 | 01110001 | 0 | 0 | Activate Slave;<br>Transfer Data |
| 0 | 0 | 00100110 | 11100011 | 0 | 0 |  |
| 0 | 1 | 00100110 | 11100011 | 0 | 1 |  |
| 0 | 0 | 01001101 | 11000110 | 0 | 1 |  |
| 0 | 1 | 01001101 | 11000110 | 0 | 1 |  |
| 0 | 0 | 10011011 | 10001100 | 0 | 1 |  |
| 0 | 1 | 10011011 | 10001100 | 1 | 1 |  |
| 0 | 0 | 00110111 | 00011001 | 1 | 1 |  |
| 0 | 1 | 00110111 | 00011001 | 0 | 0 |  |
| 0 | 0 | 01101110 | 00110010 | 0 | 0 |  |
| 0 | 1 | 01101110 | 00110010 | 0 | 0 |  |
| 0 | 0 | 11011100 | 01100100 | 0 | 0 |  |
| 0 | 1 | 11011100 | 01100100 | 1 | 1 |  |
| 0 | 0 | 10111000 | 11001001 | 1 | 1 |  |
| 0 | 1 | 10111000 | 11001001 | 1 | 1 |  |
| 0 | 0 | 01110001 | 10010011 | 1 | 1 |  |
| 1 | 1 | 01110001 | 10010011 | 0 | 0 | Deactivate Slave |
| 1 | 0 | 01110001 | 10010011 | 0 | 0 |  |

Since data is transferred in both directions simultaneously, this is known as full duplex.

The following is a sketch of an algorithm for the Master for a byte transfer to the Slave:

```python
SCLK = 0      # Initialization
value = 137   # 8-bit value to transfer
```

![Equation and notation from Lab 4, source page 12](images/equation-p12-01.png)

```python
Master_Reg = value&255  # Load 8-bit data; note 255 = 11111111 is a mask
for i in range(8):
    # Shift MISO bit in on upward clock transition
    Master_Reg = ((Master_Reg<<1)&254) | (MISO & 1)
        # The register is shifted to the left
        # and masked with 254 (= 11111110)
        # The MISO bit is loaded into bit 0 of the register.
    SCLK = 1   # Upward clock transition
    delay_half_period()    # Delay half a clock period

    # Shift MOSI bit out on downward clock transition
    MOSI = (Master_Reg>>7)&1   # MOSI = bit 7 of Master_Reg
```

{{< spoiler text="Original PDF page 12" >}}

[![Original Lab 4, page 12, including all figures and original layout](source-pages/page-12.webp)](source-pages/page-12.webp)

{{< /spoiler >}}

<!-- Source page 13 -->

```python
    SCLK = 0   # Downward clock transition
    delay_half_period()    # Delay half a clock period
```

![Equation and notation from Lab 4, source page 13](images/equation-p13-01.png)

The following is a sketch of an algorithm for the Slave for a byte transfer to the Master:

```python
value = 142   # Data to be transferred to Master
```

![Equation and notation from Lab 4, source page 13](images/equation-p13-02.png)

```python
    pass
Slave_Reg = value

for i in range(8):
    while SCLK = 0:  # Wait for upward clock transition
        pass
    Slave_Reg = ((Slave_Reg<<1)&254) | (MOSI & 1)

    while SCLK = 1:  # Wait for downward clock transition
        pass
    MISO = (Slave_Reg>>7)&1  # MISO = bit 7 of Slave_Reg
```

In these discussions, we made assumptions on how the clock signal is interpreted. But there are four clock
modes, which are based on two parameters:

- Clock polarity (CPOL): This indicates the idle level of the signal and when there is a pulse.

  - CPOL = 0:  Then clock = 0 means idle, while clock = 1 means a pulse.

  - CPOL = 1: This is just the opposite of CPOL = 0. Clock = 1 means idle, while clock = 0 is a pulse.

- Clock phase (CPHA): This indicates how the registers and the MOSI and MISO outputs are synchronized
  with the clock.

  - CPHA = 0:

    - The registers are synchronized when the clock signal transitions from idle.

    - The MOSI and MISO outputs are synchronized when the clock signal transitions to idle.

  - CPHA = 1:

    - The registers are synchronized when the clock signal transitions to idle.

    - The MOSI and MISO outputs are synchronized when the clock signal transitions from idle.

Table 2 summarizes the four clock synchronization modes. The example in Table 1 is mode 0.

Table 2. Clock synchronization modes for SPI.

| SPI<br>Mode | CPOL | CPHA | Registers left shift in bits from<br>MOSI and MISO inputs. | Output to MOSI and MISO. |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | Rising SCLK | Falling SCLK and when SS activates |
| 1 | 0 | 1 | Falling SCLK | Rising SCLK |
| 2 | 1 | 0 | Falling SCLK | Rising SCLK and when SS activates |
| 3 | 1 | 1 | Rising SCLK | Falling SCLK |

An engineer that designs an SPI device will chose which mode that the device will operate.

{{< spoiler text="Original PDF page 13" >}}

[![Original Lab 4, page 13, including all figures and original layout](source-pages/page-13.webp)](source-pages/page-13.webp)

{{< /spoiler >}}

<!-- Source page 14 -->

Figure 13 is a timing diagram of the four modes.

![Diagram from Lab 4, source page 14](images/figure-p14-01.png)

Figure 13. Timing diagram of the four SPI modes.

![Equation and notation from Lab 4, source page 14](images/equation-p14-01.png)

slaves. When it wants to transfer data with a slave, it activates the appropriate slave select.

![Diagram from Lab 4, source page 14](images/figure-p14-02.png)

Figure 14. A master connected to three slave devices.

The Raspberry Pi Pico and Pico W have two SPI channels: SPI0 (Channel 0) and SPI1 (Channel 1). Each channel
can connect one or multiple devices. We will focus our attention on SPI0, and note that SPI1 is similar.

The pins for SPI0 are shown in Table 3.

{{< spoiler text="Original PDF page 14" >}}

[![Original Lab 4, page 14, including all figures and original layout](source-pages/page-14.webp)](source-pages/page-14.webp)

{{< /spoiler >}}

<!-- Source page 15 -->

Table 3. SPI channels.

| SPI Channel | Wire Type | GPIO Pins |  |
| --- | --- | --- | --- |
|  |  | Default | Alternate |
| SPI0<br>Channel 0 | SCLK (SCK) | GP2 | GP6, GP10, GP14 |
|  | MOSI (Tx) | GP3 | GP7, GP11, GP15 |
|  | MISO (Rx) | GP4 | GP8, GP12, GP16 |
|  | SS (CS) | Unused Pin |  |
| SPI1<br>Channel 1 | SCLK (SCK) | GP10 | GP14, GP18, GP22 |
|  | MOSI (Tx) | GP11 | GP15, GP19, GP23 |
|  | MISO (Rx) | GP12 | GP16, GP20, GP24 |
|  | SS (CS) | Unused Pin |  |

The following is example code that connects the Pico W with a device:

```python
from machine import Pin, SPI
import time

# Initialize SPI0 with default pins
spi0 = SPI(0,
           baudrate=1_000_000,
           polarity=0,
           phase=0,
           bits=8,
           firstbit=SPI.MSB,
           sck=Pin(2),    # SCK
           mosi=Pin(3),   # MOSI
           miso=Pin(4))   # MISO

# Define chip select (SS) pin
cs = Pin(5, Pin.OUT)
cs.value(1)  # Deselect device initially

# Function to communicate with the SPI device
def talk_to_device(data):
    cs.value(0)            # Select device
    spi0.write(data)       # Send data
    response = spi0.read(len(data))  # Read response
    cs.value(1)            # Deselect device
    return response

# Example loop
while True:
    result = talk_to_device(b'\xA5')  # Send a byte
    print("Device response:", result)
    time.sleep(1)
```

{{< spoiler text="Original PDF page 15" >}}

[![Original Lab 4, page 15, including all figures and original layout](source-pages/page-15.webp)](source-pages/page-15.webp)

{{< /spoiler >}}

<!-- Source page 16 -->

In this case, the pins are

- SCLK (`sck`)= GP2

- MOSI = GP3

- MISO = GP4

- SS (`cs`) = GP5

Table 3 shows alternate GPIO pins that can be used for SCLK, MOSI, and MISO.  This provides flexibility when
laying out a circuit with the RP2040.

Here are the other parameters when SPI Channel 0 is initialized:

- `baudrate=1_000_000` — The baud rate at which data is sent per second.
  - It can also be written as `baudrate=1000000`.
  - The underscores help readability.

- `polarity=0  # Default.  Clock synchronization mode.`

- `phase=0     # Default.  Clock synchronization mode.`

- `bits=8      # Default.  Number of bits to transfer.  Alternative is 16.`

- `firstbit=SPI.MSB # Default.  MSB is sent first.  Alternative is LSB.`

The following is an example using the default pins and parameters, which simplifies initialization.

```python
from machine import Pin, SPI
import time

# Use default SPI0 configuration (GP2, GP3, GP4)
spi0 = SPI(0, baudrate=1_000_000)

# Manually assign chip select (SS) to any GPIO, e.g., GP5
cs = Pin(5, Pin.OUT)
cs.value(1)  # Deselect device initially

def talk_to_device(data):
    cs.value(0)              # Select device.  Signal is active low.
    spi0.write(data)         # Send data
    response = spi0.read(len(data))  # Read response
    cs.value(1)              # Deselect device
    return response

# Example loop
while True:
    result = talk_to_device(b'\xA5')
    print("Device response:", result)
    time.sleep(1)
```

The following is an example that connects the Pico W to two SPI devices:

{{< spoiler text="Original PDF page 16" >}}

[![Original Lab 4, page 16, including all figures and original layout](source-pages/page-16.webp)](source-pages/page-16.webp)

{{< /spoiler >}}

<!-- Source page 17 -->

```python
from machine import Pin, SPI
import time

# Initialize SPI0 with default pins (GP2=SCK, GP3=MOSI, GP4=MISO)
spi0 = SPI(0, baudrate=1_000_000)

# Define chip select pins for two devices
cs1 = Pin(5, Pin.OUT)   # Device 1 SS
cs2 = Pin(6, Pin.OUT)   # Device 2 SS

# Deselect both devices initially
cs1.value(1)
cs2.value(1)

# Function to talk to a device
def talk_to_device(cs_pin, data):
    cs_pin.value(0)               # Select device
    spi0.write(data)              # Send data
    response = spi0.read(len(data))  # Read response
    cs_pin.value(1)               # Deselect device
    return response

# Example loop
while True:
    result1 = talk_to_device(cs1, b'\xA5')  # Communicate with Device 1
    print("Device 1 response:", result1)

    result2 = talk_to_device(cs2, b'\x5A')  # Communicate with Device 2
    print("Device 2 response:", result2)

    time.sleep(1)
```

From the code, we can conclude that the devices are connected to the Pico W as follows:

| GPIO Pins at Pico W | Device 0: SPI Pins | Device 1: SPI Pins |
| --- | --- | --- |
| GP2: SCLK (SCK) | SCLK | SCLK |
| GP3: MOSI (Tx) | MOSI | MOSI |
| GP4: MISO (Rx) | MISO | MISO |
| GP5: SS (CS) | SS (CS) |  |
| GP6: SS (CS) |  | SS (CS) |

### 3.2 I2C

The I2C interface (Inter-Integrated Circuit) is a two-wire connection used to connect two or more devices.
Developed by Philips Semiconductors in the 1980s, it typically involves a computer, like the Pico, and peripheral
devices, such as the OLED 1306 SSD Display. I2C is often referred to as a "bus" because it transfers data between
computer components and devices. There are various versions of I2C, but we’ll focus on the standard mode,

{{< spoiler text="Original PDF page 17" >}}

[![Original Lab 4, page 17, including all figures and original layout](source-pages/page-17.webp)](source-pages/page-17.webp)

{{< /spoiler >}}

<!-- Source page 18 -->

which supports a data transfer rate of 100 kbits/s. Another example is the SMBus (System Management Bus),
developed by Intel and Duracell in 1994.

Figure 15 illustrates how devices are connected using I2C. During data transfer, one device acts as the Controller,
while the others function as Targets. In the figure, a computer (μC Controller) serves as the Controller.
Historically, the Controller was known as the Master, and the Targets were known as Slaves.

![Diagram from Lab 4, source page 18](images/figure-p18-01.png)

Figure 15. I2C connections between a Controller and Targets.

For our labs, Pico W will be the Controller and the I2C devices will be the Targets.

The Controller and its Targets are connected via the connections that function as both inputs and outputs:

- SDA (Data): This transfers data from the Controller to a Target or vice versa.

- SCL (Clock): This is used for synchronization.

The outputs are open drain (or open collector) outputs, necessitating two pull-up resistors (Rp) on the SDA and
SCL lines.

The SCL and SDA operate in half-duplex mode, which means that signals go from Target to Controller or vice
versa but not in both directions at the same time.

I2C allows for multiple devices to act as Controllers, though only one can be the active Controller at any time.
Devices can switch roles between Controller and Target, which is useful when multiple computers are on the
I2C bus.

Each Target has a 7-bit address, which is an identifier for the device. These addresses can be set by the device
manufacturer or partially programmed via jumper connections.

- The OLED 1306 display has two addresses: 011110x, where ‘x’ can be 0 or 1; i.e., 0111100 or 01111101
  will work.

  - ‘x’ is often referred to as a “don’t care” because it can be either 0 or 1).

- The Pico W does not have an address since it’s never a Target.

During a data transfer, the Target's address is included, ensuring only the intended Target participates. Other
devices monitor the I2C bus but do not engage in the transfer.

#### 3.2.1 I2C Frame

All devices continuously monitor the I2C bus. When no data is being transferred, all devices act as Targets,
waiting for a device to become a Controller and take control of the I2C bus. While waiting, these Targets keep

{{< spoiler text="Original PDF page 18" >}}

[![Original Lab 4, page 18, including all figures and original layout](source-pages/page-18.webp)](source-pages/page-18.webp)

{{< /spoiler >}}

<!-- Source page 19 -->

their SCL and SDA outputs open. Consequently, the pull-up resistors maintain the SCL and SDA at high voltage
or logic 1.

When a device intends to transfer data (either sending or receiving), it assumes the Controller role. The
Controller will control the clock signal SCL, and follows the procedure known as a frame:

- Sends the start condition (detailed later).

- Sends a 7-bit address of the Target, followed by a read/write bit indicating whether it wants to send or
  receive data bytes.

  - The address bits are sent with the most significant bit first.

  - If the read/write bit is 0, it signifies a write operation; otherwise, it indicates a read operation.

  - Sending means data flows from the Controller to the Target

  - Receiving means data flows from the Target to the Controller.

- Sends or receives data bytes (depending on the previously sent read/write bit).

- Sends the stop condition (detailed later).

The transfers are organized into bytes:

- The first byte consists of the 7-bit address followed by the read/write bit

- The remaining bytes are data bytes.

- Bytes are sent with the most significant bit first.

Following each byte transfer, a bit indicates whether the transfer was successful:

- An acknowledged transfer (ACK) is represented by logic 0 (pulled down)

- A not acknowledged transfer (NACK) is represented by logic 1 (open, thus pulled up).

The ACK or NACK is done by the receiving devices.

Generally,

- When SCL is high, devices must pay attention to the SDA. While SCL is high

  - If the SDA is a data bit, then it must remain constant

  - If the SDA transitions from 1 to 0 then it is a start condition for a frame.

  - If the SDA transitions from 0 to 1 then it is a stop condition for a frame.

- When SCL is low, Target devices can ignore the SDA.

  - During this period, the Controller can change the SDA without the Target devices taking notice.

Figure 16 is example of the beginning of a frame, which shows the start condition, followed by a byte comprised
of

- The 7-bit address of the Target

- Read/write bit

This is followed by an ack bit.

{{< spoiler text="Original PDF page 19" >}}

[![Original Lab 4, page 19, including all figures and original layout](source-pages/page-19.webp)](source-pages/page-19.webp)

{{< /spoiler >}}

<!-- Source page 20 -->

![Diagram from Lab 4, source page 20](images/figure-p20-01.png)

Figure 16. Timing diagram of the beginning of an I2C frame.

The Controller controls the SCL. It also controls the SDA, except when the Target sends the ack. Notice that
between the write and ack bits, SDA momentarily goes high. This can happen when the Controller releases
control of SDA and then the Target takes control to send its ack.

After the first byte, subsequent bytes are data. Figure 17 shows a frame termination after the last bit.

![Diagram from Lab 4, source page 20](images/figure-p20-02.png)

Figure 16. Timing diagram of the termination of an I2C frame.

The following youtube video explains basic I2C
[https://www.youtube.com/watch?v=CAvawEcxoPU](https://www.youtube.com/watch?v=CAvawEcxoPU)

The complete I2C is more complicated. The following are just a few additional features about I2C:

- Arbitration: If more than one device wants to be the Controller, they go through a process called
  arbitration to resolve the conflict. However, we will not discuss arbitration in detail since the applications
  of this lab assume there is only one Controller, the Raspberry Pi Pico W.

- Clock Stretching: If the Target needs to slow down the Controller, possibly due to slow processing, the
  Target can force the Controller to pause by setting the SCL to 0. The Controller will detect this when it
  tries to set SCL to 1 (by opening its SCL output) but finds SCL remains at 0. The Controller will then wait
  until the Target releases the SCL, allowing it to go to 1.

You can find more details of I2C at the wikipedia site:

[https://en.wikipedia.org/wiki/I%C2%B2C](https://en.wikipedia.org/wiki/I%C2%B2C)

It has bit banging code for the Controller to read or write a byte to a target. The following is a simplified pseudo
MicroPython version of the code:

![Equation and notation from Lab 4, source page 20](images/equation-p20-01.png)

{{< spoiler text="Original PDF page 20" >}}

[![Original Lab 4, page 20, including all figures and original layout](source-pages/page-20.webp)](source-pages/page-20.webp)

{{< /spoiler >}}

<!-- Source page 21 -->

```text
# The following five functions are not shown in this example:
#
# I2C_delay()  Delay to allow signals to settle down
# read_SCL()      Read the SCL GPIO pin
# read_SDA()      Read the SDA GPIO pin
# write_SCL(bit)  Write the bit value to the SCL GPIO
# write_SDA(bit)  Write the bit value to the SDA GPIO

started = false  # Global data

def i2c_start_cond:
    if started==true:
        write_SDA(1)
        I2C_delay()
        write_SCL(1)
        I2C_delay()

    # SCL is high, change SDA from 1 to 0.
    write_SDA(0)
    I2C_delay()
    write_SCL(0)
    started = true

def i2c_stop_cond:
    # set SDA to 0
    write_SDA(0)
    I2C_delay()

    write_SCL(1);
    I2C_delay()

    # SCL is high, change SDA from 0 to 1
    write_SDA(1)
    I2C_delay()

    started = false

# Write a bit to I2C bus
def i2c_write_bit(bit):

    if bit==1:  # Set SDA to the bit value
        write_SDA(1)
    else:
        write_SDA(0)
    I2C_delay()
    write_SCL(1)  # Create an SCL pulse to write the bit
    I2C_delay()
    write_SCL(0)
```

![Equation and notation from Lab 4, source page 21](images/equation-p21-01.png)

{{< spoiler text="Original PDF page 21" >}}

[![Original Lab 4, page 21, including all figures and original layout](source-pages/page-21.webp)](source-pages/page-21.webp)

{{< /spoiler >}}

<!-- Source page 22 -->

```text
# Read a bit from I2C bus
def i2c_read_bit:

    # Let target drive data by releasing the open collector SDA output
    write_SDA(1)
    I2C_delay()  # Wait for SDA value to be written by target
    write_SCL(1) # Create SCL pulse and read data from SDA
    I2C_delay()
    bit = read_SDA()
    write_SCL(0)
    return bit


# Write a byte to I2C bus. Return 0 if ack by the target.
def i2c_write_byte(send_start,
                   send_stop,
                   byte):

    if send_start == 1:
        i2c_start_cond()
    for bit in range(8):
        i2c_write_bit((byte & 0x80) != 0)
        byte <<= 1
    nack = i2c_read_bit()
    if send_stop==1:
        i2c_stop_cond()
    return nack


# Read a byte from I2C bus
def i2c_read_byte( nack,
                   send_stop):

    byte = 0
    for bit in range(8):
        byte = (byte << 1) | i2c_read_bit()
    i2c_write_bit(nack)
    if send_stop == 1:
        i2c_stop_cond()
    return byte
```

The Raspberry Pi Pico has built-in support for I2C with two available channels: Channels 0 and 1.

| I2C Channel | Wire Type | Default Pins | Alternate Pins |
| --- | --- | --- | --- |
| 0 | I2C0 SDA | GP0 | GP4, GP8, GP12, GP16, GP20 |
|  | I2C0 SCL | GP1 | GP5, GP9, GP13, GP17, GP21 |
| 1 | I2C1 SDA | GP2 | GP6, GP10, GP14, GP18, GP22 |
|  | I2C1 SCL | GP3 | GP7, GP11, GP15, GP19, GP23 |

As with SPI, I2C has alternate pins.

Here is an example MicroPython code for a Pico W that is connected to an I2C device.

{{< spoiler text="Original PDF page 22" >}}

[![Original Lab 4, page 22, including all figures and original layout](source-pages/page-22.webp)](source-pages/page-22.webp)

{{< /spoiler >}}

<!-- Source page 23 -->

```python
from machine import Pin, I2C
import time

# Initialize I2C0 using default pins: GP0 (SDA), GP1 (SCL)
i2c = I2C(0, freq=400_000)  # 400 kHz is typical for fast-mode I²C

# Scan for connected devices
devices = i2c.scan()
print("I2C devices found:", devices)

# Example: Read one byte from device at address 0x3C
DEVICE_ADDR = 0x3C

def read_byte():
    try:
        data = i2c.readfrom(DEVICE_ADDR, 1)
        print("Received:", data)
    except Exception as e:
        print("Read error:", e)

# Example loop
while True:
    read_byte()
    time.sleep(1)
```

{{< spoiler text="Original PDF page 23" >}}

[![Original Lab 4, page 23, including all figures and original layout](source-pages/page-23.webp)](source-pages/page-23.webp)

{{< /spoiler >}}

<!-- Source page 24 -->

## 4  Simple Ping Pong Game

You will build a simple ping pong game, which uses a small OLED display and a joystick to control the ping pong
paddle.

### 4.1 I2C Device: OLED 1306 Display

The OLED 1306 is a compact OLED display featuring 128 columns and 64 rows of pixels. Each pixel, a tiny LED,
can be individually turned on or off. The "O" in OLED stands for Organic, referring to the carbon-based
compounds used in the LEDs. It has an I2C interface.

![Diagram from Lab 4, source page 24](images/figure-p24-01.png)

For this lab, connect the display using I2C Channel 1 of the Pico W:

- I2C SDA: GP2 (physical pin 4)

- I2C SCL:  GP3 (physical pin 5)

- VCC: VCC of the Pico W.

- GND: GND of the Pico W.

The OLED display features a 64-row by 128-column array of memory cells, each storing the state of a pixel. The
array is organized into 8 pages, as illustrated in Figure 18.

![Diagram from Lab 4, source page 24](images/figure-p24-02.png)

Figure 18.  Pages in the OLED display.

Each page has 128 segments, where a segment is a byte. Figure 19 shows the organization of Page 2:

{{< spoiler text="Original PDF page 24" >}}

[![Original Lab 4, page 24, including all figures and original layout](source-pages/page-24.webp)](source-pages/page-24.webp)

{{< /spoiler >}}

<!-- Source page 25 -->

![Diagram from Lab 4, source page 25](images/figure-p25-01.png)

Figure 19. Organization of Page 2.

Each page has the pixel values for 8 rows in the display.

### Task 1. Do the following youtube videos to become familiar with the OLED display.

Do the following tutorial: Getting Started with OLED 1306 in Micropython (28 min)
[https://www.youtube.com/watch?v=6SdNvqofWww&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=25](https://www.youtube.com/watch?v=6SdNvqofWww&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=25)

For your reference, the next link has a description of the commands for SSD 1306 OLED Display using a
Micropython library:
[https://docs.micropython.org/en/latest/esp8266/tutorial/ssd1306.html](https://docs.micropython.org/en/latest/esp8266/tutorial/ssd1306.html)

Do the following tutorial: Drawing a Circle on the OLED 1306 Display (31 min)
[https://www.youtube.com/watch?v=VgCcBm_Ms3E&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=26](https://www.youtube.com/watch?v=VgCcBm_Ms3E&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=26)

Do the following tutorial: Creating Lissajous Patterns on an OLED Display (24 min)
[https://www.youtube.com/watch?v=F4a-GloBxbc&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=27](https://www.youtube.com/watch?v=F4a-GloBxbc&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=27)

Optional Task For Fun: The following tutorial has exercises using the OLED display, and at 3:50 it describes
how to convert a picture (e.g., png) into an image on your display.

[https://www.youtube.com/watch?v=Ts9JXbMvfTQ](https://www.youtube.com/watch?v=Ts9JXbMvfTQ)

![Diagram from Lab 4, source page 25](images/figure-p25-02.png)

{{< spoiler text="Original PDF page 25" >}}

[![Original Lab 4, page 25, including all figures and original layout](source-pages/page-25.webp)](source-pages/page-25.webp)

{{< /spoiler >}}

<!-- Source page 26 -->

### 4.2 Joystick

Your kit includes a joystick that can be used to input values from a user. Essentially, it consists of two
potentiometers that measure the joystick's movement:

- up and down (y-axis)

- left and right (x-axis)

The outputs of the potentiometers are analog signals, which are measured by ADC GPIO pins. These values are
represented as 16-bit integers ranging from 0 to 65,535.

![Diagram from Lab 4, source page 26](images/figure-p26-01.png)

### Task 2: Do the following tutorials about the joystick.

Do the following tutorial: Using a Joystick with MicroPython (18 min)
[Raspberry Pi Pico W LESSON 56: Using a Joystick With MicroPython (youtube.com)](https://www.youtube.com/watch?v=0W8XSJhGux0&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=56)

Do the following tutorial: Calibrating a Joystick in MicroPython (35 min)
[https://www.youtube.com/watch?v=rRHyho4vwIQ&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=57](https://www.youtube.com/watch?v=rRHyho4vwIQ&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=57)

Do the following tutorial: Determine the Angular Position of a Joystick in Micropython (23 min)
[https://www.youtube.com/watch?v=KpDIv0i41Tw&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=58](https://www.youtube.com/watch?v=KpDIv0i41Tw&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=58)

### 4.3 The Game

### Task 3: Build a single player ping pong game.

This is divided into four subtasks, where each subtask adds more complexity to the game:

- Subtask 3.1. Overview

- Subtask 3.2. Have a single ball bouncing in a court, without a paddle.

- Subtask 3.3. Have a single ball bouncing in a court with a stationary paddle.

- Subtask 3.4. Have a single ball bouncing in a court with a movable paddle, controlled by the joystick.

### Subtask 3.1 Overview

Pong is a table tennis video game introduced in 1972 by Atari. See the following video for an example:
[https://www.youtube.com/watch?v=fiShX2pTz9A](https://www.youtube.com/watch?v=fiShX2pTz9A)

Your task is to build a simpler version, where there is just a single player. See the following video for an example
implementation using Raspberry Pi Pico W, OLED Display, and Joystick:
[https://youtube.com/shorts/DajLnRMYhuw?feature=share](https://youtube.com/shorts/DajLnRMYhuw?feature=share)

{{< spoiler text="Original PDF page 26" >}}

[![Original Lab 4, page 26, including all figures and original layout](source-pages/page-26.webp)](source-pages/page-26.webp)

{{< /spoiler >}}

<!-- Source page 27 -->

Whenever the player hits the ball (as the ball is going down), he/she increases his/her score.

The court is the OLED display, which has pixels in 128 columns and 64 rows. There is a single ball, displayed by
a single pixel, that bounces against the sides of the court. The ball has the following state:

- `x_pos` = position in the court on the x axis

- `y_pos` = position in the court on the y axis

- `x_stepsize` = determines how fast the ball moves in the x direction every 10 ms

- `y_stepsize` = determines how fast the ball moves in the y direction every 10 ms

These values are stored as floating point numbers.

The display is updated every 10 ms. If the ball doesn’t bounce off any side of the court then we have the
following update:

- `x_pos = x_pos + x_stepsize`

- `y_pos = y_pos + y_stepsize`

If the ball bounces off the right side of the court, then `x_pos` is updated as follows:

```python
new_x_pos = x_pos + x_stepsize   # Next position of the ball if it doesn't bounce
                                 # off the right side
if new_x_pos > court_right_side: # The ball will bounce off the right side
                                 # of the court
    # The following is the amount of distance the ball would overshoot
    # the right side of the court
    overshoot = new_x_pos – court_right_side
    new_x_pos = court_right_side – overshoot
    x_stepsize = − x_stepsize  # Change the direction that the ball is moving
x_pos = new_x_pos
```

which is illustrated in Figure 20:

![Diagram from Lab 4, source page 27](images/figure-p27-01.png)

Figure 20. A ball bouncing off the right side of the court.

The court has a score, which keeps track of the number of times the player hits the ball off the top of the
paddle.

{{< spoiler text="Original PDF page 27" >}}

[![Original Lab 4, page 27, including all figures and original layout](source-pages/page-27.webp)](source-pages/page-27.webp)

{{< /spoiler >}}

<!-- Source page 28 -->

### Subtask 3.2: Have a single ball bouncing in a court, without a paddle.

Enter the following code, which will have a single ball bouncing in the court. It has no paddle.

There are two classes:

- Court: Computes new x and y positions and stepsizes of a ball. It also keeps track of the score.

- Ball: This is a child class of Court by using inheritance. It includes the ball in the court

  - Court is the parent class of Ball.

  - Parent and child classes are also referred to as superclasses and subclasses, respectively.

For a review of inheritance in classes, check the following links:

[• Inheritance in python: https://www.programiz.com/python-programming/inheritance](https://www.programiz.com/python-programming/inheritance)
[• Inheritance in micropython: https://www.fredscave.com/31-micropython-class-inheritance.html](https://www.fredscave.com/31-micropython-class-inheritance.html)

```python
# The code
from machine import Pin,I2C,ADC
from ssd1306 import SSD1306_I2C
from time import sleep

class Court:

    court_x_left = 0.0   # Boundaries of the court
    court_x_right = 127.0
    court_y_top = 0.0
    court_y_bottom = 63.0
    court_score = 0

    def next_x(self, x_pos, x_stepsize):
        new_x_pos = x_pos + x_stepsize
        new_x_stepsize = x_stepsize
        bounce = False
        if new_x_pos > self.court_x_right:
            new_x_stepsize = -x_stepsize
            overshoot = new_x_pos - self.court_x_right
            new_x_pos = self.court_x_right - overshoot
            bounce=True
        elif new_x_pos < self.court_x_left:
            new_x_stepsize = -x_stepsize
            overshoot = self.court_x_left - new_x_pos
            new_x_pos = self.court_x_left + overshoot
            bounce=True
        return bounce, new_x_pos, new_x_stepsize

    def next_y(self, y_pos, y_stepsize):
        new_y_pos = y_pos + y_stepsize
        new_y_stepsize = y_stepsize
        bounce = False
        if new_y_pos > self.court_y_bottom:
```

{{< spoiler text="Original PDF page 28" >}}

[![Original Lab 4, page 28, including all figures and original layout](source-pages/page-28.webp)](source-pages/page-28.webp)

{{< /spoiler >}}

<!-- Source page 29 -->

```python
            new_y_stepsize = - y_stepsize
            overshoot = new_y_pos - self.court_y_bottom
            new_y_pos = self.court_y_bottom - overshoot
            bounce=True
        elif new_y_pos < self.court_y_top:
            new_y_stepsize = -y_stepsize
            overshoot = self.court_y_top - new_y_pos
            new_y_pos = self.court_y_top + overshoot
            bounce=True
        return bounce, new_y_pos, new_y_stepsize

    def court_clear_score(self):
        self.court_score=0

    def court_add_score(self, value):
        self.court_score += value

    def court_read_score(self):
        return self.court_score

    def draw_score(self, disp):
        disp.text("Score: "+str(self.court_read_score()),0,0)

    def draw_clear_court(self,disp):
        disp.fill(0)

    def show_court(self, disp):
        disp.show()

class Ball(Court):

    ball_x_pos = 63.0
    ball_y_pos = -31.0
    ball_x_stepsize = 1.0
    ball_y_stepsize = 2.0

    def init_ball(self,
                  x_pos,
                  y_pos,
                  x_stepsize,
                  y_stepsize):

        self.ball_x_pos = float(x_pos)
        self.ball_y_pos = float(y_pos)
        self.ball_x_stepsize = float(x_stepsize)
        self.ball_y_stepsize = float(y_stepsize)

    def draw_ball(self, disp):
        x = int(self.ball_x_pos)
        y = int(self.ball_y_pos)
        disp.pixel(x, y, 1)

    def move_ball(self):
```

{{< spoiler text="Original PDF page 29" >}}

[![Original Lab 4, page 29, including all figures and original layout](source-pages/page-29.webp)](source-pages/page-29.webp)

{{< /spoiler >}}

<!-- Source page 30 -->

```python
        bounce_x, new_ball_x_pos, new_ball_x_stepsize = self.next_x(self.ball_x_pos, self.ball_x_stepsize)

        bounce_y, new_ball_y_pos, new_ball_y_stepsize = self.next_y(self.ball_y_pos, self.ball_y_stepsize)

        self.ball_x_pos = new_ball_x_pos
        self.ball_y_pos = new_ball_y_pos
        self.ball_x_stepsize = new_ball_x_stepsize
        self.ball_y_stepsize = new_ball_y_stepsize


i2c=I2C(1,sda=Pin(2),scl=Pin(3),freq=400000)
dsp=SSD1306_I2C(128,64,i2c) # 128 cols, 64

xPin=27
yPin=26
xJoy=ADC(xPin)
yJoy=ADC(yPin)

pong=Ball()

while True:

    pong.move_ball()

    pong.draw_clear_court(dsp)
    pong.draw_ball(dsp)
    pong.draw_score(dsp)
    pong.show_court(dsp)

    sleep(0.01)
```

### Subtask 3.3: Have a single ball bouncing in a court with a stationary paddle.

Create a static, horizontal paddle that is

- 50 pixels in width

- 1 pixel in depth

- 10 pixels from the bottom.

- Horizontally centered.

The ball will bounce off the top of the paddle, but it will pass through from the bottom.

Suggestion: Make a Paddle class which is a child of the Ball class.

Hints: Here are three Steps to check if the ball will bounce off the top of the paddle (see the Figure 21 below
for a reference):

Step 1. Check if the ball is moving so that it starts above the paddle and will cross the horizontal plane of the
paddle.

{{< spoiler text="Original PDF page 30" >}}

[![Original Lab 4, page 30, including all figures and original layout](source-pages/page-30.webp)](source-pages/page-30.webp)

{{< /spoiler >}}

<!-- Source page 31 -->

```text
if (ball_y_pos < paddle_y_pos) and (new_ball_y_pos >= paddle_y_pos), go to Step 2.
```

Step 2. Compute the fraction `f` that satisfies the following:

```python
ball_y_pos + f * ball_y_stepsize = paddle_y_pos.
```

The value `f * ball_y_stepsize` is the distance that the ball will travel before it reaches the horizontal plane
of the paddle. By solving the equation for `f`, we have

```python
f = (paddle_y_pos – ball_y_pos)/ball_y_stepsize.
```

Step 3. Note that `(ball_x_pos + f * ball_x_stepsize)` is the x-position of the ball when the ball
reaches the horizontal plane of the paddle. Check if this x-position is within the paddle’s x-position.

![Diagram from Lab 4, source page 31](images/figure-p31-01.png)

Figure 21. Paddle object.

### Subtask 3.4: Have a single ball bouncing in a court with a movable paddle, controlled by the joystick

Make the paddle move left or right with the joystick, so that pushing the joystick further to the left or right will
make the paddle move faster in that direction. Shorten the paddle so that it has width of 30 pixels.

{{< spoiler text="Original PDF page 31" >}}

[![Original Lab 4, page 31, including all figures and original layout](source-pages/page-31.webp)](source-pages/page-31.webp)

{{< /spoiler >}}

<!-- Source page 32 -->

### Answer

```python
from machine import Pin,I2C,ADC
from ssd1306 import SSD1306_I2C
from time import sleep

class Court:

    court_x_left = 0.0   # Boundaries of the court
    court_x_right = 127.0
    court_y_top = 0.0
    court_y_bottom = 63.0
    court_score = 0

    def next_x(self, x_pos, x_stepsize):
        new_x_pos = x_pos + x_stepsize
        new_x_stepsize = x_stepsize
        bounce = False
        if new_x_pos > self.court_x_right:
            new_x_stepsize = -x_stepsize
            overshoot = new_x_pos - self.court_x_right
            new_x_pos = self.court_x_right - overshoot
            bounce=True
        elif new_x_pos < self.court_x_left:
            new_x_stepsize = -x_stepsize
            overshoot = self.court_x_left - new_x_pos
            new_x_pos = self.court_x_left + overshoot
            bounce=True
        return bounce, new_x_pos, new_x_stepsize

    def next_y(self, y_pos, y_stepsize):
        new_y_pos = y_pos + y_stepsize
        new_y_stepsize = y_stepsize
        bounce = False
        if new_y_pos > self.court_y_bottom:
            new_y_stepsize = - y_stepsize
            overshoot = new_y_pos - self.court_y_bottom
            new_y_pos = self.court_y_bottom - overshoot
            bounce=True
        elif new_y_pos < self.court_y_top:
            new_y_stepsize = -y_stepsize
            overshoot = self.court_y_top - new_y_pos
            new_y_pos = self.court_y_top + overshoot
            bounce=True
        return bounce, new_y_pos, new_y_stepsize

    def court_clear_score(self):
        self.court_score=0

    def court_add_score(self, value):
        self.court_score += value

    def court_read_score(self):
        return self.court_score

    def draw_score(self, disp):
        disp.text("Score: "+str(self.court_read_score()),0,0)
```

{{< spoiler text="Original PDF page 32" >}}

[![Original Lab 4, page 32, including all figures and original layout](source-pages/page-32.webp)](source-pages/page-32.webp)

{{< /spoiler >}}

<!-- Source page 33 -->

```python
    def draw_clear_court(self,disp):
        disp.fill(0)

    def show_court(self, disp):
        disp.show()



class Ball(Court):

    ball_x_pos = 63.0
    ball_y_pos = -31.0
    ball_x_stepsize = 1.0
    ball_y_stepsize = 2.0

    def init_ball(self,
                  x_pos,
                  y_pos,
                  x_stepsize,
                  y_stepsize):

        self.ball_x_pos = float(x_pos)
        self.ball_y_pos = float(y_pos)
        self.ball_x_stepsize = float(x_stepsize)
        self.ball_y_stepsize = float(y_stepsize)

    def draw_ball(self, disp):
        x = int(self.ball_x_pos)
        y = int(self.ball_y_pos)
        disp.pixel(x, y, 1)

    def move_ball(self):

        bounce_x, new_ball_x_pos, new_ball_x_stepsize = self.next_x(self.ball_x_pos,
self.ball_x_stepsize)
        bounce_y, new_ball_y_pos, new_ball_y_stepsize = self.next_y(self.ball_y_pos,
self.ball_y_stepsize)

        self.ball_x_pos = new_ball_x_pos
        self.ball_y_pos = new_ball_y_pos
        self.ball_x_stepsize = new_ball_x_stepsize
        self.ball_y_stepsize = new_ball_y_stepsize



class Paddle(Ball):

    paddle_x_pos = 63.0 # x position of center of the paddle
    paddle_y_pos = 53.0 # y position of the paddle
    paddle_length = 30.0   # Length of paddle
    paddle_x_max_stepsize = 3.0 # Max step size of paddle movement

    def init_paddle(self,x_pos,y_pos,len,max_stepsize):
        self.paddle_x_pos=float(x_pos)
        self.paddle_y_pos=float(y_pos)
        self.paddle_length=float(len)
        self.paddle_max_stepsize = float(max_stepsize)

    def paddle_x_pos_left(self):
        return self.paddle_x_pos-(self.paddle_length/2.0)
```

{{< spoiler text="Original PDF page 33" >}}

[![Original Lab 4, page 33, including all figures and original layout](source-pages/page-33.webp)](source-pages/page-33.webp)

{{< /spoiler >}}

<!-- Source page 34 -->

```python
    def paddle_x_pos_right(self):
        return self.paddle_x_pos+(self.paddle_length/2.0)

    def draw_paddle(self, disp):
        x = int(self.paddle_x_pos_left())
        y = int(self.paddle_y_pos)
        width = int(self.paddle_length)
        disp.hline(x,y,width,1)

    def paddle_stepsize(self,xJoy):
        # Get joystick value as a fraction between 0 and 1
        joystick_val = float(xJoy.read_u16())/65535.0
        # Convert joystick value so it is within -1 and +1
        joystick_val = 2.0*joystick_val - 1.0
        # Rescale with respect to max stepsize
        return self.paddle_x_max_stepsize * joystick_val

    def move_paddle(self,xJoy):

        stepsize = self.paddle_stepsize(xJoy)
        new_paddle_x_pos = self.paddle_x_pos + stepsize
        if self.paddle_x_pos_left() + stepsize < self.court_x_left:
            difference = self.paddle_x_pos_left() - self.court_x_left
            new_paddle_x_pos = self.paddle_x_pos - difference
        elif self.paddle_x_pos_right() + stepsize > self.court_x_right:
            difference = self.court_x_right - self.paddle_x_pos_right()
            new_paddle_x_pos = new_paddle_x_pos + difference
        self.paddle_x_pos = new_paddle_x_pos

    def next_ball_y_pos_paddle(self):

        x_pos = float(self.ball_x_pos)
        y_pos = float(self.ball_y_pos)
        x_stepsize = float(self.ball_x_stepsize)
        y_stepsize = float(self.ball_y_stepsize)

        bounce = False

        x_pos_at_paddle = x_pos + x_stepsize
        new_y_pos = y_pos + y_stepsize
        new_y_stepsize = y_stepsize

        if y_pos < self.paddle_y_pos and new_y_pos >= self.paddle_y_pos:
            # Compute fraction "f" such that
            #    y_pos + f*y_stepsize = self.paddle_y_pos
            f = (self.paddle_y_pos - y_pos)/y_stepsize

            # Check if ball intersects the paddle
            x_pos_at_paddle = x_pos + f*x_stepsize

            if x_pos_at_paddle >= self.paddle_x_pos_left() and x_pos_at_paddle <= self.paddle_x_pos_right():
                # Ball bounces off the paddle
                bounce = True
                new_y_stepsize = - y_stepsize

                overshoot = (1.0-f)*y_stepsize
                new_y_pos = self.paddle_y_pos - overshoot

        return bounce, new_y_pos, new_y_stepsize
```

{{< spoiler text="Original PDF page 34" >}}

[![Original Lab 4, page 34, including all figures and original layout](source-pages/page-34.webp)](source-pages/page-34.webp)

{{< /spoiler >}}

<!-- Source page 35 -->

```python
    def move_ball(self):

        bounce_x, new_ball_x_pos, new_ball_x_stepsize = self.next_x(self.ball_x_pos,
self.ball_x_stepsize)
        bounce_y, new_ball_y_pos, new_ball_y_stepsize = self.next_ball_y_pos_paddle()
        if bounce_y==False:
            bounce_y, new_ball_y_pos, new_ball_y_stepsize = self.next_y(self.ball_y_pos,
self.ball_y_stepsize)
        else:
            self.court_add_score(1)

        self.ball_x_pos = new_ball_x_pos
        self.ball_y_pos = new_ball_y_pos
        self.ball_x_stepsize = new_ball_x_stepsize
        self.ball_y_stepsize = new_ball_y_stepsize

i2c=I2C(1,sda=Pin(2),scl=Pin(3),freq=400000)
dsp=SSD1306_I2C(128,64,i2c) # 128 cols, 64

xPin=27
yPin=26
xJoy=ADC(xPin)
yJoy=ADC(yPin)

pong=Paddle()

while True:

    pong.move_paddle(xJoy)
    pong.move_ball()

    pong.draw_clear_court(dsp)
    pong.draw_paddle(dsp)
    pong.draw_ball(dsp)
    pong.draw_score(dsp)
    pong.show_court(dsp)

    sleep(0.01)
```

{{< spoiler text="Original PDF page 35" >}}

[![Original Lab 4, page 35, including all figures and original layout](source-pages/page-35.webp)](source-pages/page-35.webp)

{{< /spoiler >}}
