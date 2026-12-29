---
draft: false
title: 'Lab 02: Circuits and Breadboard'
subtitle: 'Raspberry Pi Pico W laboratories'
date: 2026-12-29
type: book
commentable: false
summary: 'Pico W Lab 2: Circuits and Breadboard'
weight: 2
tags:
- teaching
- picow
- labs
---

[All Pico W labs](../) · [Original PDF](original.pdf)

The lab text, tasks, examples, and answers below follow the source handout. Diagrams and complex equations retain the original artwork. Typographic quotation marks in code have been normalized to straight quotes, and line-wrapped comments have been joined for copying. Code excerpts retain the source page boundaries; some continue on the next page. Annotated source excerpts preserve the original additions, highlighting, and crossed-out lines in their accompanying images.

[Markdown source](https://github.com/gustybear/gustybear.github.io/blob/main/content/docs/labs/picow/lab_02/index.md)

<!-- Source page 1 -->

# Lab 2  Circuits and Breadboard
G. Sasaki
September 29, 2025

**Contents:**

- Introduction

- Embedded systems
- Digital and analog circuits
- Electronic basics

- Electric potential and voltage

- Current

- Resistance

- Resistors in series and parallel

- Voltage divider

- Components

- Resistors
- Variable resistors
- Diodes
- Breadboard

- Raspberry Pi Pico W

- PWM
- Analog inputs
- Review Python lists

**Components:**

- Raspberry Pi Pico W

- Micro USB connector

- Breadboard

- Four red LEDs

- RGB LED

- Four 220 Ω resistors

- Photoresistor

- Potentiometer

- A 10 KΩ resistor

**Tasks:**

- Do a tutorial on breadboards

- Create a binary counter using the Raspberry Pi Pico W

- Do a tutorial on reading analog voltages into the Raspberry Pi Pico W

- View a tutorial on controlling 3 LEDs with a Potentiometer

- Do a tutorial on getting an analog output using PWM

- Build a night lamp that will drive an LED’s brightness higher as a room becomes darker

- Do a tutorial on controlling an RGB LED

- Control an RGB LED by using the RGB code

{{< spoiler text="Original PDF page 1" >}}

[![Original Lab 2, page 1, including all figures and original layout](source-pages/page-01.webp)](source-pages/page-01.webp)

{{< /spoiler >}}

<!-- Source page 2 -->

## 1 Introduction

An _embedded system is a specialized computer system designed to perform a specific task within a larger_
mechanical or electronic system. Unlike general-purpose computers, embedded systems are tightly integrated
with the hardware they control and often operate with real-time constraints.

Key characteristics of embedded systems:

- Dedicated Functionality: Built for one or a few specific tasks (e.g., controlling a washing machine or
monitoring engine performance).

- Compact and Efficient: Optimized for size, power consumption, and reliability.

- Real-Time Operation: Many embedded systems must respond to inputs or events within strict timing
requirements.

- Minimal User Interface: Often operate with little or no direct human interaction.

- Hardware + Software Integration: Typically built around microcontrollers or microprocessors with
embedded firmware.

Examples you might recognize:

| Device | Embedded System Role |
| --- | --- |
| Digital thermostat | Controls temperature based on sensor input |
| Automotive ECU (Electronic Control Unit) | Manages engine timing, fuel injection, etc. |
| Smart watch | Tracks activity, displays time, syncs data |
| Medical infusion pump | Regulates drug dosage delivery |

The Raspberry Pi Pico W can serve as an embedded system by using its GPIO pins to connect to devices such as
sensors (e.g., temperature, light, humidity) and other devices (e.g., fans, servo motors, LCD displays) as shown

![Original diagram on source page 2](images/page-02-figure-01.png)

**Figure 1. Raspberry Pi Pico W as an embedded system with sensors and other devices.**

The devices are electrical or electro-mechanical components. This lab will introduce electricity, electrical
signals, and electronic components.

### 1.1 Digital and Analog Circuits

{{< spoiler text="Original PDF page 2" >}}

[![Original Lab 2, page 2, including all figures and original layout](source-pages/page-02.webp)](source-pages/page-02.webp)

{{< /spoiler >}}

<!-- Source page 3 -->

Circuits are designed to handle either analog or digital signals, where the signals are usually measured in volts,
which will be explained later. As illustrated in Figure 2, analog signals vary continuously over time and can
assume any value within a defined range. In contrast, digital signals are discrete, typically switching between
just two levels: high (3.3 volts) and low (0 volts) in this lab environment. Digital circuits respond to these binary
states, while analog circuits process the full spectrum of values within the signal range.

![Original diagram on source page 3](images/page-03-figure-01.png) ![Original diagram on source page 3](images/page-03-figure-02.png)

**Figure 2. Digital and analog signals over time.**

Computers operate on digital signals because they can represent logical values of 0s and 1s, as discussed in
Lab 1.

## 2 Electricity

### 2.1 Electricity Basics

_Electric charge is a fundamental property of matter that determines how particles interact through_
electromagnetic forces. It’s the reason why electrons are attracted to protons, why lightning strikes, and why
circuits work.

Electric charge is the physical quantity that causes matter to experience a force when placed in an electric or
magnetic field. It can be positive or negative, and it’s carried by subatomic particles:

- _Electrons carry a negative charge_

- _Protons carry a positive charge_

- _Neutrons carry no charge_

Like charges repel, while opposite charges attract.

_Electrical current is the rate at which charge flows through a point in a circuit. It’s like water flowing through a_
pipe, but instead of water molecules, it’s charged particles. Its formula is

$$I = \frac{Q}{t}$$

where

- _I = Current (in amperes, A)_

- _Q = Electric charge (in coulombs, C)_

- _t = Time (in seconds)_

{{< spoiler text="Original PDF page 3" >}}

[![Original Lab 2, page 3, including all figures and original layout](source-pages/page-03.webp)](source-pages/page-03.webp)

{{< /spoiler >}}

<!-- Source page 4 -->

_Electric potential is a measure of how much electric potential energy a unit charge would have at a specific point_
in an electric field. It’s essentially the “pressure” that drives electric charges through a circuit—similar to how
gravitational potential drives objects downhill.

Electric potential is defined as the _work done per unit charge to move a small positive test charge from a_
reference point (often ground, i.e., the surface of the earth) to a specific location in an electric field, without
acceleration. Its formula is

$$V = \frac{W}{q}$$

where

- _V = Electric potential (volts)_

- _W = Work done (joules)_

- _q = Charge (coulombs)_

Here’s a real-world analogy:

Imagine a hill:

- The top of the hill has high gravitational potential.

- A ball rolls downhill due to the difference in height.

- Similarly, electric charges “flow” from high to low electric potential.

In Circuits

- A battery creates a potential difference between its terminals.

- The positive terminal has higher electric potential than the negative.

- This difference drives current through the circuit.

_Ohm’s Law defines the relationship between voltage (V), current (I), and resistance (R) in an electrical circuit. It_
describes how much electric current flows through a material—such as copper, plastic, glass, water, or air—
when an electric potential is applied.

The law is expressed by the formula:

V= I× R

where:

- _V = Electric potential applied across the circuit or material, measured in volts_

- _I = Electrical current that flows through the circuit or material, measured in amperes or amps_

- _R = Resistance of the circuit or material, measured in ohms, which has the symbol Ω. Electrical_
resistance of a device is a measure of how much the device opposes the flow of electric current. It’s like friction
for electrons—resistance slows them down, converts some electrical energy into heat, and determines how
much current flows for a given voltage.

{{< spoiler text="Original PDF page 4" >}}

[![Original Lab 2, page 4, including all figures and original layout](source-pages/page-04.webp)](source-pages/page-04.webp)

{{< /spoiler >}}

<!-- Source page 5 -->

In Figure 3, the current _I flows from a point of higher electric potential (+) to lower potential (−) through a_
_resistor, represented by a zigzag symbol. All devices have a resistance, but devices called resistors are designed_
to give specific resistances as we will see later in the lab.

The voltage drop across the resistor is the difference in potential: 10v – 3v = 7v. Given the resistor’s resistance

is 1 kilo-ohms (k Ω), Ohm’s Law gives us the current I = V/R, which is 7 milli-amps (7 ma).

![Original diagram on source page 5](images/page-05-figure-01.png)

For these labs, important voltages are

- _Ground (GND), which is zero volts. This is the voltage of planet Earth, which is why it’s called ground._

- _VCC, which is where electrical power comes from. These power voltages are standard, typically 3.3v or_
5v. We will use 3.3v for the lab.

Digital computer circuits operate using discrete voltage levels, typically defined as GND (ground) for logic low
and VCC (supply voltage) for logic high. These voltages represent binary states— 0 and 1 —and are used to
control the behavior of inputs and outputs throughout the system.

_Electric power is the rate at which electrical energy is transferred or converted in a circuit. It tells you how quickly_
energy is being used or produced—whether it’s lighting a bulb, charging a battery, or running a motor. Electric
power is calculated as:

P= I× V

where

- _P = Power, measured in watts (W)_

- _V = Voltage (electric potential), in volts (V)_

- _I = Current, in amperes (A)_

So, if a device has 5 volts across it and draws 2 amps of current, it consumes: P= 5V × 2A= 10W.

{{< spoiler text="Original PDF page 5" >}}

[![Original Lab 2, page 5, including all figures and original layout](source-pages/page-05.webp)](source-pages/page-05.webp)

{{< /spoiler >}}

<!-- Source page 6 -->

| Real world examples | Power in watts |
| --- | --- |
| 60W light bulb | 60W |
| Raspberry Pi Pico W under typical load | 0.3W |
| Typical desktop computer under typical load | 200 to 500W |
| Intel Core i3-N305 is designed for low-power, high-efficiency computing,<br>making it ideal for compact desktops, mini PCs, and embedded systems. | 15W |

Electrical power is frequently converted into thermal energy. When a device draws excessive power, it can
overheat—sometimes to the point of failure or physical damage. Since power is directly related to current, an
increase in current leads to greater power consumption and, consequently, more heat generation. Managing
current levels is essential to prevent overheating and ensure safe, reliable operation.

### 2.2 Conductors and Insulators

A conductor is a material that allows electric charge to flow easily through it, primarily due to the movement
of free electrons. It’s the backbone of electrical circuits—without conductors, current wouldn’t have a path to
travel.

An insulator is a material that resists the flow of electric current. Unlike conductors, which allow electrons to
move freely, insulators have tightly bound electrons that do not easily shift under an electric field. This makes
them essential for protecting circuits, containing current, and preventing electrical shock.

The following table summarizes conductors and insulators.

| Material type | Resistance Values | Examples | Current values across<br>the material |
| --- | --- | --- | --- |
| Conductors | Nearly zero | • Gold<br>• Copper<br>• Iron<br>• Water | Very high |
| Insulators | Essentially infinite | • Rubber<br>• Glass<br>• Paper<br>• Plastic<br>• Air<br>• Vacuum | Very low |

### 2.2 Safety

Always handle circuits with care. Electric currents between 100 and 200 milliamps (mA) passing through the
human body—especially across the heart—can be fatal. Even relatively low voltages can pose serious risks
under the right conditions. For detailed guidance, refer to:

[Safety Information - Electricity (google.com)](https://sites.google.com/dartmouth.edu/safety/electricity)

{{< spoiler text="Original PDF page 6" >}}

[![Original Lab 2, page 6, including all figures and original layout](source-pages/page-06.webp)](source-pages/page-06.webp)

{{< /spoiler >}}

<!-- Source page 7 -->

Be aware of short circuits, which occurs when an unintended connection forms between two points in a circuit,
allowing current to bypass its intended path and flow with minimal resistance. This can lead to:

- Excessive current flow

- Overheating

- Component damage

- Electrical fires

Common causes include:

- Damaged insulation: If exposed wires touch, they may create a direct path for current.

- Improper circuit setup: Miswiring or incorrect connections can unintentionally create shorts.

To prevent and manage short circuits:

- Use proper circuit design practices

- Incorporate protective devices like fuses and circuit breakers

- Regularly inspect wiring and insulation for wear or damage

Safety is foundational to good engineering. Whether you're prototyping or teaching, always prioritize protective
measures and clear documentation.

### 2.3 Resistors in Series and Parallel

If you connect resistors in series, as shown in Figure 3, their resistances add up, i.e., the resistance of the
series is $R_1 + R_2 + \cdots + R_n$.

![Original diagram on source page 7](images/page-07-figure-01.png)

**Figure 3. Resistors in series.**

This outcome follows directly from the principle of current conservation: in a series circuit, the same current I
flows through each resistor. According to Ohm’s Law, the voltage drop across each resistor Rk is given by
$V_k = I \times R_k$,

The total voltage across the series of resistors is the sum of the individual voltage drops:

$$V_{total} = IR_1 + IR_2 + \cdots + IR_n$$

Factoring out the current I, we get:

$$V_{total} = I(R_1 + R_2 + \cdots + R_n)$$

This shows that the equivalent resistance of resistors in series is simply the sum of their individual resistances:

$$R_{equiv} = R_1 + R_2 + \cdots + R_n$$

{{< spoiler text="Original PDF page 7" >}}

[![Original Lab 2, page 7, including all figures and original layout](source-pages/page-07.webp)](source-pages/page-07.webp)

{{< /spoiler >}}

<!-- Source page 8 -->

The same conservation principle applies to parallel resistors, as illustrated in Figure 4. In that case, while the voltage across each branch is the same, the total current divides among the branches according to their individual resistances.

![Resistors in parallel](images/page-08-figure-01.png)

**Figure 4. Resistors in parallel.**

By Ohm’s Law, the current through a particular resistor $R_k$ is $I_k = \frac{V}{R_k}$. With the conservation of current flow, the sum of the currents through the resistors is the total current from V to GND. This current is

$$I_{total} = \sum_{k=1}^{n} \frac{V}{R_k}.$$

From Ohm’s Law, the equivalent resistance of the parallel resistors is $R_{equiv} = \frac{V}{I} = \frac{V}{\sum_{k=1}^{n}\frac{V}{R_k}}$, which is

$$R_{equiv} = \frac{1}{\frac{1}{R_1}+\frac{1}{R_2}+\cdots+\frac{1}{R_n}}$$

### 2.4 Voltage Divider

A voltage divider circuit is shown in Figure 5. Since the resistors are in series, the current through the circuit is $I = \frac{V}{R_{up}+R_{down}}$. The output voltage $V_o$ is the voltage drop across the lower resistor which is

$$IR_{down} = V\frac{R_{down}}{R_{up}+R_{down}}$$

![Voltage divider circuit](images/page-08-figure-02.png)

**Figure 5. Voltage divider circuit.**

{{< spoiler text="Original PDF page 8" >}}

[![Original Lab 2, page 8, including all figures and original layout](source-pages/page-08.webp)](source-pages/page-08.webp)

{{< /spoiler >}}

<!-- Source page 9 -->

The next two example applications demonstrate how the voltage divider can be used detect

- When a room is dark or bright

- When a switch is pressed or not

Example Application 1. The output voltage Vo can be controlled if one of the resistors is variable. Suppose $R_{up}$ is
10 kΩ and the resistance $R_{down}$ is a photoresistor or photocell as shown in Figure 6. The photoresistor varies in
resistance depending on whether it’s dark or bright. The photoresistor has high resistance (10 kΩ) in complete
darkness and low resistance (1 kΩ) under extremely bright light.

![Original diagram on source page 9](images/page-09-figure-01.png) ![Original diagram on source page 9](images/page-09-figure-02.png)

**Figure 6. Photoresistor and its electronic symbol.**

The following table describes two lighting conditions, which shows how Vo is controlled by the lighting.

![Table with mathematical notation from source page 9](images/page-09-table-01.png)

By measuring the output voltage of the voltage divider, we can determine if it’s dark or bright. We can use this
to control a night light lamp shown in Figure 7, where our Raspberry Pi Pico W will increase the brightness of
the lamp when it becomes darker.

![Original diagram on source page 9](images/page-09-figure-03.png)

**Figure 7. Night light.**

Example Application 2. Another example is when the lower resistor is a push button _switch as shown in Figure_
8.

- When the button is pressed, its two ports are connected and has essentially 0 ohms. Then Vo = GND.

- When the button is not pressed, its two ports are disconnected and has essentially infinite ohms. Then
Vo = V volts.

![Original diagram on source page 9](images/page-09-figure-04.png)

![Original diagram on source page 9](images/page-09-figure-05.png)

{{< spoiler text="Original PDF page 9" >}}

[![Original Lab 2, page 9, including all figures and original layout](source-pages/page-09.webp)](source-pages/page-09.webp)

{{< /spoiler >}}

<!-- Source page 10 -->

**Figure 8. Push button switch and its electronic symbol.**

By measuring the output voltage of the voltage divider, we can determine if the button is pushed or not.

## 3 Components

### 3.1 Resistors

Resistors, illustrated in Figure 9, are components designed to provide a specific amount of electrical resistance.
Their resistance value—measured in ohms—is indicated by a series of colored bands printed on the body.
Depending on the type, a resistor may have 4, 5, or 6 color bands, each representing digits, multipliers, and
tolerance. For simplicity, we'll focus on four-band resistors in our examples.

![Original diagram on source page 10](images/page-10-figure-01.png)

**Figure 9. Resistors with 4-band color code.**

To read a resistor’s color bands, orient the component so that the gold or silver band is on the right. Then read
the bands from left to right.

- Bands 1 and 2 represent the first two digits of the resistance value

- Band 3 indicates the multiplier, which scales the base number (e.g., x1Ω, x10Ω, x100Ω, x1 Kiloohms (kΩ),
x10 kΩ, ..., x10 Megaohms (MΩ)).

- Band 4 specifies the tolerance, or how precise the resistor’s actual value is compared to its labeled value.

In Figure 9, the colors are brown, black, red, gold.

The following are examples:

- (brown, black, red, gold): 10 x 100 Ω = 1 kΩ and 5% tolerance

- (brown, green, brown, gold): 15 x 10 Ω = 150 Ω and 5% tolerance.

Refer to Table 1 for the full color-to-value conversion chart. This decoding method is essential for selecting the
correct resistors in circuit design and troubleshooting.

**Table 1. Resistor color code for 4-band resistors.**

| Color | First Band | Second Band | Third Band<br>(Multiplier) | Fourth Band<br>(Tolerance) |
| --- | --- | --- | --- | --- |
| Black | 0 | 0 | 1 Ω |  |
| Brown | 1 | 1 | 10 Ω |  |
| Red | 2 | 2 | 100 Ω |  |

{{< spoiler text="Original PDF page 10" >}}

[![Original Lab 2, page 10, including all figures and original layout](source-pages/page-10.webp)](source-pages/page-10.webp)

{{< /spoiler >}}

<!-- Source page 11 -->

| Orange | 3 | 3 | 1 KΩ |  |
| --- | --- | --- | --- | --- |
| Yellow | 4 | 4 | 10 KΩ m |  |
| Green | 5 | 5 | 100 KΩ |  |
| Blue | 6 | 6 | 1 MΩ |  |
| Violet | 7 | 7 | 10 MΩ |  |
| Grey | 8 | 8 |  |  |
| White | 9 | 9 |  |  |
| Gold |  |  |  | 5% |
| Silver |  |  |  | 10% |
| No band |  |  |  | 20% |

Table 2 is for 5-band resistors:

- The first three bands are the digits of a three digit number

- The fourth band is the multiplier

- The fifth band is the tolerance.

Then brown, black, black, red, gold is 100 x 100 Ohms = 10 kΩ at 5% tolerance.

**Table 2. Resistor color code for 5-band resistors.**

| Color | First Band | Second Band | Third band | Fourth Band<br>(Multiplier) | Fifth Band<br>(Tolerance) |
| --- | --- | --- | --- | --- | --- |
| Black | 0 | 0 | 0 | 1 Ω |  |
| Brown | 1 | 1 | 1 | 10 Ω |  |
| Red | 2 | 2 | 2 | 100 Ω |  |
| Orange | 3 | 3 | 3 | 1 KΩ |  |
| Yellow | 4 | 4 | 4 | 10 KΩ m |  |
| Green | 5 | 5 | 5 | 100 KΩ |  |
| Blue | 6 | 6 | 6 | 1 MΩ |  |
| Violet | 7 | 7 | 7 | 10 MΩ |  |
| Grey | 8 | 8 | 8 |  |  |
| White | 9 | 9 | 9 |  |  |
| Gold |  |  |  |  | 5% |
| Silver |  |  |  |  | 10% |
| No band |  |  |  |  | 20% |

If the resistance between two points is extremely high—approaching infinity—the circuit is considered open,
meaning no current flows between those points. Conversely, if the resistance is nearly zero, it’s called a short
_circuit, which allows a large amount of current to flow. Open circuits interrupt the flow of electricity, while short_
circuits bypass the intended path, often leading to overheating or damage due to excessive current.

{{< spoiler text="Original PDF page 11" >}}

[![Original Lab 2, page 11, including all figures and original layout](source-pages/page-11.webp)](source-pages/page-11.webp)

{{< /spoiler >}}

<!-- Source page 12 -->

### 3.2 Variable Resistors

A potentiometer is a type of variable resistor that can be manually adjusted using a rotating dial or slider. As
shown in Figure 10, it has three terminals: left, right, and center. The left and right terminals are connected to
the ends of a resistive strip, while the center terminal—often called the wiper—is mechanically linked to the
dial.

When you turn the dial, the wiper moves along the resistive material, changing its position between the two
end terminals. This movement adjusts the resistance between the center terminal and either end. The closer
the wiper is to an end terminal, the lower the resistance between them; the farther it is, the higher the
resistance.

![Original diagram on source page 12](images/page-12-figure-01.png)

**Figure 10. Potentiometer.**

Another type of variable resistor is the photoresistor, also known as a light-dependent resistor (LDR). This device
adjusts its resistance based on the intensity of incoming light—the brighter the light, the lower its resistance.
As shown in Figure 11, the photoresistor’s circuit symbol reflects its sensitivity to illumination. Photoresistors
are commonly used in light-sensing applications such as automatic lighting, solar trackers, and ambient light
detectors.

![Original diagram on source page 12](images/page-12-figure-03.png)

![Original diagram on source page 12](images/page-12-figure-02.png)

**Figure 11. Photoresistor.**

Another example of a variable resistance device is the push button switch shown in Figure 8. When the button
is not pressed, the resistance between its terminals is effectively infinite, meaning no current flows. When the
button is pressed, the resistance drops to near zero, allowing current to pass freely—essentially acting as a
momentary connection.

Figure 12 illustrates a tactile push button switch. In this configuration:

- Pins 1 and 2 are internally connected.

- Pins 3 and 4 are also internally connected.

- Pressing the button creates a connection between the two pairs—linking (1,2) to (3,4)—and completes
the circuit.

{{< spoiler text="Original PDF page 12" >}}

[![Original Lab 2, page 12, including all figures and original layout](source-pages/page-12.webp)](source-pages/page-12.webp)

{{< /spoiler >}}

<!-- Source page 13 -->

![Original diagram on source page 13](images/page-13-figure-02.png)

![Original diagram on source page 13](images/page-13-figure-01.png)

**Figure 12. Tactile push button switch, its circuit symbol, and the single pole single throw switch (SPST) symbol.**

Push buttons are used in a wide range of everyday and interactive applications, such as:

- Resetting a computer

- Triggering actions in video games (e.g., firing missiles)

- Setting or adjusting an alarm clock

Figure 13 illustrates two circuit configurations that interface a push button with a computer system. These
circuits translate the button’s physical state—pressed or unpressed—into a corresponding output voltage Vo.
Both designs are based on the voltage divider principle:

- In the left circuit, the push button acts as the lower resistor in the divider.

- In the right circuit, the push button serves as the upper resistor.

Depending on the button’s position, the output voltage Vo shifts between high and low levels, allowing the
computer to detect and respond to user input. This setup is common in digital systems where simple mechanical
switches are used to generate logic signals.

![Original diagram on source page 13](images/page-13-figure-03.png) ![Original diagram on source page 13](images/page-13-figure-04.png)

**Figure 13. Converting switch positions into voltages.**

In the left circuit, the output voltage is given by:

Vo = V![Equation from source page 13](images/page-13-equation-05.png)

where Rss is the resistance of the switch.

{{< spoiler text="Original PDF page 13" >}}

[![Original Lab 2, page 13, including all figures and original layout](source-pages/page-13.webp)](source-pages/page-13.webp)

{{< /spoiler >}}

<!-- Source page 14 -->

- When the switch is closed, Rss = 0, so Vo = 0 volts.

- When the switch is open, Rss is effectively infinite, making Vo ≈V.

In this configuration, the resistor R is known as a pull-up resistor because it "pulls" the output voltage Vo up to
_V when the switch is open._

In the right circuit, the behavior is reversed:

- When the button is pressed, Vo = V

- When the button is not pressed, Vo = 0

Here, the resistor R acts as a pull-down resistor, ensuring that the output voltage drops to zero when the switch
is open.

### 3.3 Diodes

A _diode is a two-terminal electronic component with an_ _anode and a_ _cathode, as shown in Figure 14. It is_
designed to allow current to flow in only one direction—from the anode to the cathode—known as the forward
_direction. In the reverse direction, the diode blocks current flow._

To conduct in the forward direction, a diode requires a minimum voltage across its terminals called the forward
_threshold voltage:_

- For silicon diodes, this threshold is typically 0.6 to 0.7 volts.

- For light-emitting diodes (LEDs), the threshold varies by color:

- Red LEDs: ~1.6 volts
- Violet LEDs: up to ~4 volts

Once the applied voltage exceeds this threshold, the diode begins to conduct and behaves much like a regular
conductor. Diodes are essential in circuits for rectification, signal control, and voltage regulation, and LEDs add
the additional function of light emission when forward-biased (exceeds forward threshold voltage)

A light emitting diode (LED) is a diode that emits light when current passes through it. Figure 14 shows green
diodes. The longer lead is the anode (larger voltage) and the shorter is the cathode (smaller voltage).

{{< spoiler text="Original PDF page 14" >}}

[![Original Lab 2, page 14, including all figures and original layout](source-pages/page-14.webp)](source-pages/page-14.webp)

{{< /spoiler >}}

<!-- Source page 15 -->

![Original diagram on source page 15](images/page-15-figure-01.png) ![Original diagram on source page 15](images/page-15-figure-03.png)

![Original diagram on source page 15](images/page-15-figure-02.png)

Light Emitting Diode (LED)

**Figure 14. Diodes.**

Figure 15 shows a typical LED circuit, which has an LED, a resistor, and a voltage source. The voltage source
provides a voltage for the circuit. This is sometimes provided by an equipment called a power supply. For our
labs, on the Raspberry Pi Pico W board, physical pin 36 (3V3 Out) will serve as our power supply, while ground
(0 V) will come from physical pins 3, 8, 13, 18, 23, 28, and 38 as shown in Figure 17.

Light Emitting Diode (LED)

![LED anode and cathode diagram](images/page-15-diagram-from-table.png)

**GND (ground)**

**Figure 15. LED circuit.**

Let’s assume the voltage source provides 3.3 volts at the positive terminal and 0 volts at the negative terminal.
Suppose the LED operates at a forward threshold voltage of 1.5 volts and is designed to run at approximately 5
mA of current.

When the LED is on, it maintains a voltage drop of 1.5 V across its terminals. This means the remaining voltage—
3.3 V – 1.5 V = 1.8 V—must drop across the series resistor. To ensure the current stays at 5 mA, we apply Ohm’s
Law:

![Equation from source page 15](images/page-15-equation-05.png)

R= = 360Ω

This resistor is essential for current limiting. Once the LED is forward-biased, it behaves like a conductor. Without
a resistor, the current could spike beyond safe levels, potentially damaging or destroying the LED.

In practice, designers often use standard resistor values like 220 Ω, which may allow slightly more current and
brightness, depending on the LED’s tolerance. Choosing the right resistor balances brightness, efficiency, and
component safety.

**Pico W pin 36 (3V3 Out)**

{{< spoiler text="Original PDF page 15" >}}

[![Original Lab 2, page 15, including all figures and original layout](source-pages/page-15.webp)](source-pages/page-15.webp)

{{< /spoiler >}}

<!-- Source page 16 -->

### 3.4 Breadboard

To construct our circuits, we'll use a breadboard, as shown in Figure 16. A breadboard is a prototyping tool
made up of tiny interconnected holes, arranged in a specific pattern to simplify circuit assembly without
soldering.

Breadboard Layout:

- _Power rails: These run along the edges of the board and are typically marked in red (for VCC or Power)_
and blue (for GND or ground). All holes in a rail are electrically connected. In our lab setup, VCC is 3.3
volts, supplied by the Raspberry Pi Pico W, physical pin 36 (see Figure 17)

- _Terminal strips: Located in the central area, these are used to connect components. In Figure 16, a_
terminal strip is a horizontal row of holes that are internally connected.

- _DIP support trench: A small gap separates (disconnects) terminal strips. This trench is designed to_
accommodate _dual in-line package (DIP) components, such as integrated circuits, keeping their pins_
isolated across the gap.

![Original diagram on source page 16](images/page-16-figure-02.png)

![Original diagram on source page 16](images/page-16-figure-01.png)

**Figure 16. Breadboard.**

The following link has an explanation of how the breadboard is designed and used:
[https://learn.sparkfun.com/tutorials/how-to-use-a-breadboard/all](https://learn.sparkfun.com/tutorials/how-to-use-a-breadboard/all)

**Task 1:** **Understanding and using breadboards**

Collect the parts

{{< spoiler text="Original PDF page 16" >}}

[![Original Lab 2, page 16, including all figures and original layout](source-pages/page-16.webp)](source-pages/page-16.webp)

{{< /spoiler >}}

<!-- Source page 17 -->

![Original diagram on source page 17](images/page-17-figure-01.png)

Do the tutorial:
[Raspberry Pi Pico W LESSON 2: Understanding and Using Breadboards (youtube.com) (34 min)](https://www.youtube.com/watch?v=eGdrtikKc5U&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=2)
where you will set up an LED circuit with a current limiting resistor of 220 Ω as shown in Figure 17.

Raspberry Pi **A** | ode (longer lead) |  |
| --- | --- |
| thode (shorter lead) |  |
Pico W GPIO 15 **LED**
Pin 20 **Ca**

Current limiting resistor

GND 220 Ω
Pin 18

**Figure 17. LED circuit.**

Note that GND was chosen as pin 19, but it can be any of the other grounds on the Pico W board: 3, 8, 13, 23,
28, 33, or 38. For your reference, Figure 18 has the layout of the Pico W. Note that the Pico W has dual inline
_packaging (DIP), which means pins are organized in two parallel columns: pins 1 through 20 in the left column,_
and pins 21 through 40 in the right column.

![Original diagram on source page 17](images/page-17-figure-03.png)

**Figure 18. Layout of the Pico W.**

Figure 19(a) is an example of how to set up the LED circuit of Figure 17. Since the Pico W has DIP packaging, it
can be placed on a breadboard with the columns of pins separated by the DIP trench.

**LED**

220

Raspberry Pi
Pico W GPIO 15
Pin 20

**A** | ode (longer lead) |  |
| --- | --- |
| thode (shorter lead) |  |

{{< spoiler text="Original PDF page 17" >}}

[![Original Lab 2, page 17, including all figures and original layout](source-pages/page-17.webp)](source-pages/page-17.webp)

{{< /spoiler >}}

<!-- Source page 18 -->

![Original diagram on source page 18](images/page-18-figure-01.png)

![Original diagram on source page 18](images/page-18-figure-02.png)

**(b)**

**Figure 19. Pico W on a breadboard with (a) a small LED circuit; and (b) rubber band to keep it in place.**

**Pro Tip: The pins on your Pico W may not fully seat into the breadboard holes, making the connection loose**
and prone to detachment. To keep it securely in place, consider using a rubber band as shown in Figure 19(b)—
a simple but effective way to stabilize the board during prototyping.

**Optional Task: The following tutorial is a review of binary numbers, which you can skip:**
[Raspberry Pi Pico W LESSON 3: Understanding and Using Binary Numbers (youtube.com) (31 min)](https://www.youtube.com/watch?v=C_xiDka0Nm0&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=3)

**Task 2: Creating a Binary Counter Using the Pico W**

Collect the parts:

![Table with mathematical notation from source page 18](images/page-18-table-01.png)

Do the tutorial:

[Raspberry Pi Pico W LESSON 4: Create a Binary Counter Using the Pico W (youtube.com) (23 min)](https://www.youtube.com/watch?v=P1dzHNgAtvg&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=4)
Note that the pins of the LEDs are

|  | LED3 | LED2 | LED1 | LED0 |
| --- | --- | --- | --- | --- |
| GPIO | 12 | 13 | 14 | 15 |
| Physical Pin | 16 | 17 | 19 | 20 |

Rewrite the code so that it is efficient, e.g., reducing the number of lines of code. Take advantage of what you
learned in ECE 160 about Python.

{{< spoiler text="Original PDF page 18" >}}

[![Original Lab 2, page 18, including all figures and original layout](source-pages/page-18.webp)](source-pages/page-18.webp)

{{< /spoiler >}}

<!-- Source page 19 -->

Hint:  To keep track of the LEDs in MicroPython, you can store them in a list, e.g., pin[0] is LED 0, pin[1] is LED
1, etc. The following link reviews lists:
[https://docs.sunfounder.com/projects/kepler-kit/en/latest/pyproject/python_start/syntax/lists.html](https://docs.sunfounder.com/projects/kepler-kit/en/latest/pyproject/python_start/syntax/lists.html)

Note:  Paul McWhorter’s tutorials are tailored for absolute beginners with no prior background, so they move
at a slow, methodical pace and focus on the basics. Although they may take time to complete, they’re rich in
practical content and cover essential foundational skills. A particularly useful feature is his transparency—he
often makes mistakes on camera and walks through the debugging process, offering valuable insight into how
real-world troubleshooting works and how to think through problems step by step.

## 4 Raspberry Pi Pico W

The Pico W includes a set of GPIO pins that can be programmed to interact with external components—either
by reading signals (input) or controlling devices (output). In MicroPython, the machine library provides essential
tools for working with these pins. One of its core features is the Pin class, which lets you configure the behavior
of individual GPIO pins.

Here’s a simple example that shows how to set GPIO pin 1 first as an input, and then reconfigure it as an output:

```python
from machine import Pin
pin_input =  Pin(1, Pin.IN)
pin_output = Pin(1, Pin.OUT)
```

This flexibility allows you to repurpose pins based on your circuit’s needs—whether you're reading sensor data
or driving an LED.

The following will control GPIO pin 1 to be an output with value 1, which is 3.3v; and then 0, which is ground.

```python
from machine import Pin
pin_output = Pin(1,Pin.OUT)
pin_out.value(1)      # Alternatively, you can use pint_out.on()
pin_out.value(0)      # Alternatively, you can use pin_out.off()
```

### 4.1 PWM Output

The machine library in MicroPython includes the PWM class, which allows you to generate PWM signals—a
technique you first explored in Lab 1. Most but not all GPIO pins support PWM: pins 0, 2, 4, 5, 12, 13, 14, and
15 (refer to Figure 18, where the GPIO pins are shown in green).

Here’s a simple example of how to use PWM in MicroPython:

```python
from machine import Pin, PWM
p12 =  Pin(12, Pin.OUT)  # Set pin 12 to be an output
pwm12 = PWM(p12)         # Configure pin 12 to do pulse width modulation (PWM)
pwm12.freq(500) # The frequency of the signal is 500Hz (Hertz = # cycles/sec).
#      Then the cycle period is 1/freq = 2ms
pwm12.duty(512) # The input to duty() has a range 0 to 1023, i.e., the input is 10 bits
#      In this case, the duty cycle is 512/1023 x 100% = 50%.
pwm12.duty(102) # This will set the duty cycle to 102/1023 x 100% = 10%.
```

{{< spoiler text="Original PDF page 19" >}}

[![Original Lab 2, page 19, including all figures and original layout](source-pages/page-19.webp)](source-pages/page-19.webp)

{{< /spoiler >}}

<!-- Source page 20 -->

Let’s discuss the PWM class in the machine library, i.e., machine.PWM. It’s not an ordinary Micropython class.
If it were then it would be written in Micropython and include a function that implements the PWM, similar to
the Micropython implementation of PWM in Lab 1. Refer to this as a software-based PWM.

A software-based PWM introduces two key challenges:

- _CPU Dependency: The RP2040 processor must actively run the PWM code, which prevents it from handling_
other tasks simultaneously.

- _Timing Inaccuracy: MicroPython is not optimized for precise timing, making it difficult to maintain consistent_
duty cycles and frequencies.

Instead, the PWM class in the machine library (machine.PWM) is hardware-based PWM.  It leverages dedicated
_hardware inside the Pico W. These built-in components—sometimes called "tiny processors"—can execute_
simple tasks like PWM independently of the RP2040 CPU, freeing up the processor for other operations.

For example, the following code:

```text
pwm12.freq(500)
pwm12.duty(512)
```

will initiate PWM on pin 12, allowing the rest of your MicroPython program to continue running without
interruption.

Method `duty(value)` sets the duty cycle for a PWM and accepts a 10-bit value (0–1023), giving you 1024
discrete duty cycle levels. The following is an example of setting the value (integer) for a duty cycle (floating
point):

```python
value = int(1023.0*duty_cycle/100.0)
```

For finer control, use duty_u16(value), which accepts a 16-bit value (0–65535). This provides 65,536
possible duty cycles, calculated as:

$$\frac{\mathrm{value}}{65535}\times100\%.$$

The following are examples of its use.

- `led = machine.PWM(machine.Pin(15),freq=1000,duty_u16=10000) # duty cycle is 10000/65546`

- `PWM.duty_16(0) # Turn the pin off`

- `PWM.duty_16(65535) # Turn the pin on`

- `PWM.duty_16(int(65535/2))` `# Turn the pin on half of the time`

Here is documentation about PWM
[https://docs.micropython.org/en/latest/library/machine.PWM.html](https://docs.micropython.org/en/latest/library/machine.PWM.html)

Note that the following lines do the same thing, which is to set the duty cycle to 10%.

{{< spoiler text="Original PDF page 20" >}}

[![Original Lab 2, page 20, including all figures and original layout](source-pages/page-20.webp)](source-pages/page-20.webp)

{{< /spoiler >}}

<!-- Source page 21 -->

```python
led12=machine.PWM(machine.Pin(12), freq=1000, duty=102)
led12=machine.PWM(machine.Pin(12), freq=1000, duty_16=6554)
```

### 4.2 Analog to Digital Conversion (ADC) Input

_Analog-to-digital conversion (ADC) is the process of translating an analog voltage signal into a digital value—_
typically a binary number that a microcontroller can interpret and act upon.

As an example, imagine designing a night lamp that automatically becomes brighter as the room gets darker.
The lamp’s brightness is directly tied to the ambient light level. To achieve this, you can use a Pico W and a
voltage divider circuit that includes a photoresistor. As the room darkens, the photoresistor’s resistance
increases, which changes the output voltage of the divider. This voltage serves as an analog indicator of light
intensity.

The Pico W reads this voltage using its built-in ADC and converts it into a digital value. Based on this value, it can
adjust the lamp’s brightness—typically using PWM (pulse width modulation) to control an LED or bulb.

This setup demonstrates how ADC enables microcontrollers to interact with the analog world, bridging the gap
between physical conditions and digital control.

![Original diagram on source page 21](images/page-21-figure-01.png)

**Task 3: Do the following tutorial: Reading Analog Voltages Using a Potentiometer**
[Raspberry Pi Pico W LESSON 5: Reading Analog Voltages Using a Potentiometer (youtube.com) (40 min)](https://www.youtube.com/watch?v=ODWwErH_iGA&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=5)

**Optional Task: This is a review of MicroPython if-statements. You can skip.**
[Raspberry Pi Pico W LESSON 6: Understanding If Statements in MicroPython (youtube.com) (36 min)](https://www.youtube.com/watch?v=mS4YcJ0FcOU&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=6)

**Task 4:** **Just watch the following tutorial: Controlling 3 LEDs with a Potentiometer with MicroPython.**
[Raspberry Pi Pico W LESSON 7: Controlling 3 LED with a Potentiometer in Micropython (youtube.com) (35 min)](https://www.youtube.com/watch?v=YqvcSnGd_HQ&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=7)

**Optional Task: This is a review of MicroPython Compound Conditionals and If-Statements. You can skip.**
[Raspberry Pi Pico W LESSON 8: Compound Conditionals and If Statements in MicroPython (youtube.com) (25](https://www.youtube.com/watch?v=uTwm3ydI69w&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=8)
min)

[https://microcontrollerslab.com/raspberry-pi-pico-adc-tutorial/](https://microcontrollerslab.com/raspberry-pi-pico-adc-tutorial/)

![Original diagram on source page 21](images/page-21-figure-01.png)

{{< spoiler text="Original PDF page 21" >}}

[![Original Lab 2, page 21, including all figures and original layout](source-pages/page-21.webp)](source-pages/page-21.webp)

{{< /spoiler >}}

<!-- Source page 22 -->

**Task 5:** **Do the following tutorial: Getting Analog Output Using PWM**
[Raspberry Pi Pico W LESSON 9: Getting Analog Output Using PWM (Pulse Width Modulation) - YouTube (33](https://www.youtube.com/watch?v=GXA1Y6lA14A&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=9)
min)
Save this configuration for the next Task 6.

**Task 6: Night Lamp**
Create a night lamp that automatically adjusts its brightness based on how dark the room is. To build it, you'll
use:

- An LED to serve as the lamp

- A photoresistor to detect ambient light

- A 10 kΩ resistor to form a voltage divider

- The Raspberry Pi Pico W to read light levels and control brightness

As the room gets darker, the photoresistor’s resistance increases, changing the voltage in the divider circuit. The
Pico W reads this voltage using its ADC and adjusts the LED’s brightness accordingly—typically using PWM.

**Subtask 6.1: Start with the configuration from Task 5. If you didn’t save the configuration, set it up again.**

**Subtask 6.2: Build the voltage divider circuit in Figure 20 and connect it to an analog input pin of the Raspberry**
Pi Pico W, similar to Task 3. The voltage divider circuit has a photoresistor (shown in Figure 20), which you can

find in the kit. The circuit has a 10 KΩ resistor, which is color coded brown-black-black-red.

![Original diagram on source page 22](images/page-22-figure-01.png)

![Original diagram on source page 22](images/page-22-figure-02.png)

**Figure 20. Photoresistor circuit and a photoresistor**

The following link has the data for the photoresistor
[https://www.sunfounder.com/products/100pcs-photoresistor-photo-light-sensitive-resistor-5516](https://www.sunfounder.com/products/100pcs-photoresistor-photo-light-sensitive-resistor-5516)
It has a 5-10 KΩ bright resistance, and 200 KΩ dark resistance.

Rewrite the MicroPython code so that you can measure the input from the photoresistor circuit and display it.
Record the values for the brightest and darkest. To measure darkest, cover the photoresistor with your hand.

**Subtask 6.3:** Rewrite your code so that the darkest and brightest has LED duty cycles of 100% and 0%,
respectively.  For intermediate light levels, the LED brightness (duty cycle of the PWM) scales proportionally to
the darkness. Now you have a night lamp.

{{< spoiler text="Original PDF page 22" >}}

[![Original Lab 2, page 22, including all figures and original layout](source-pages/page-22.webp)](source-pages/page-22.webp)

{{< /spoiler >}}

<!-- Source page 23 -->

**Subtask 6.4: In Subtask 6.3, you measured the lowest and highest brightness values from the photoresistor to**
complete your night lamp code. If you move the lamp to another room, you'll need to rewrite the code, which
is inconvenient.

To address this, write night lamp code that learns the darkest and brightest values as follows. Modify your code
from Subtask 6.3 so that it discovers these values in the first 5 seconds. During this initial discovery period,

- The user completely covers the photoresistor with his/her hand to get the lowest brightness value

- Then the user uncovers the photoresistor to get the highest brightness value.

- To indicate the end of the 5-second period, the LED will blink 3 times.

Hint: Here’s code that discovers the lowest and highest values from the photoresistor.

```python
import machine
from time import sleep
photo_pin = 28  # or whatever pin you are using
my_photo = machine.ADC(photo_pin)
low_value = my_photo.read_u16()  # Initialize to the first measurement
high_value = low_value
for k in range(500):  # This loop is for 5 seconds
    new_value= my_photo.read_u16()
    if low_value > new_value:
        low_value = new_value
    if high_value < new_value:
        high_value = new_value
    sleep(0.01)
```

Optional: For your information, the following is another example.

[https://docs.sunfounder.com/projects/kepler-kit/en/latest/pyproject/py_light_theremin.html](https://docs.sunfounder.com/projects/kepler-kit/en/latest/pyproject/py_light_theremin.html)

**Task 7.** **Understanding and Controlling an RGB LED in MicroPython.**

In this task, you'll follow a Paul McWhorter tutorial using an RGB LED. Figure 19 illustrates an RGB LED, which
consists of three LEDs (red, green, and blue) in a single module. The leads for each color are anodes, with a
common cathode lead. Each LED is connected to a current-limiting resistor (220 Ω) and a GPIO pin configured
as a PWM output. As recommended by Paul McWhorter, place an opaque cover (such as a small paper cone
made from white paper and tape) over the LED to enhance the visibility of the colors. An example is shown in
Figure 19.

{{< spoiler text="Original PDF page 23" >}}

[![Original Lab 2, page 23, including all figures and original layout](source-pages/page-23.webp)](source-pages/page-23.webp)

{{< /spoiler >}}

<!-- Source page 24 -->

![Original diagram on source page 24](images/page-24-figure-01.png)

![Original diagram on source page 24](images/page-24-figure-02.png)

**Figure 19. RGB LED and a paper cone.**

{{< spoiler text="Original PDF page 24" >}}

[![Original Lab 2, page 24, including all figures and original layout](source-pages/page-24.webp)](source-pages/page-24.webp)

{{< /spoiler >}}

<!-- Source page 25 -->

Do the following tutorial:
[Raspberry Pi Pico W LESSON 12: Understanding and Controlling an RGB LED in MicroPython (youtube.com) (18](https://www.youtube.com/watch?v=yZkx-KWbATY&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=12)
min)
These are the GPIO pins for the colors:

| Color | Board pin | GPIO pin |
| --- | --- | --- |
| red | 17 | GP13 |
| green | 19 | GP14 |
| blue | 20 | GP15 |

Keep this set up for the next Task 8.

**Task 8: Display color based on RGB value**

Colors can be specified by using the RGB code. Each color are three byte values for the intensity of red, green,
and blue. For example, orange is (255, 165, 0). This is encoded by a hexadecimal number 0xFFA500 (= FF A5
00). The following web site explains this:
[https://www.rapidtables.com/web/color/RGB_Color.html](https://www.rapidtables.com/web/color/RGB_Color.html)

Rewrite the MicroPython code from Task 7 so that it asks for an RGB value in hexadecimal from the user. Then
it changes the color of the LED. The user can enter the RGB value with or without the “0x” prefix, e.g., 0xFFA500
or FFA500.

Hint: You can use the “int” function to convert a hexadecimal number in text string form into an integer value,
as shown in this example:

```python
rgb = input("Enter RGB in hex: ")
rgb_val=int(rgb,16)  # rgb is a hexadecimal representation which has base 16
print("RGB integer value:",rgb_val)
print("RGB:",
      (rgb_val>>16)&255,
      (rgb_val>>8)&255,
      rgb_val&255
      )
```

When you run it and enter ‘0aff13’ as a hexadecimal number, you will get the following

```text
Enter RGB in hex: 0aff13
RGB integer value: 720659
RGB: 10 255 19
```

Here’s a link to the “int” function:
[https://www.codeease.net/programming/python/micropython-string-to-](https://www.codeease.net/programming/python/micropython-string-to-int#:%7E:text=The%20simplest%20way%20to%20convert%20a%20string%20to,Example%3A%20s%20%3D%20%2242%22%20i%20%3D%20int%28s%29%20print%28i%29)
[int#:~:text=The%20simplest%20way%20to%20convert%20a%20string%20to,Example%3A%20s%20%3D%20%](https://www.codeease.net/programming/python/micropython-string-to-int#:%7E:text=The%20simplest%20way%20to%20convert%20a%20string%20to,Example%3A%20s%20%3D%20%2242%22%20i%20%3D%20int%28s%29%20print%28i%29)
[2242%22%20i%20%3D%20int%28s%29%20print%28i%29](https://www.codeease.net/programming/python/micropython-string-to-int#:%7E:text=The%20simplest%20way%20to%20convert%20a%20string%20to,Example%3A%20s%20%3D%20%2242%22%20i%20%3D%20int%28s%29%20print%28i%29)

Hint: The RGB value is 8 bits per color, but using the PWM function duty_16() requires a 16-bit number. The
following is a simple conversion:

{{< spoiler text="Original PDF page 25" >}}

[![Original Lab 2, page 25, including all figures and original layout](source-pages/page-25.webp)](source-pages/page-25.webp)

{{< /spoiler >}}

<!-- Source page 26 -->

```python
red=0
green=255  # Max value of a byte
blue=127   # About half of 245
print("red duty_16:",red<<8)
print("green duty_16:",green<<8)
print("blue duty_16:",blue<<8)
```

The output will be

```text
red duty_16: 0
green duty_16: 65280
blue duty_16: 32512
```

Note that 65280 is less than 65535, but it’s close enough.

**Subtask 8.1: Modify the MicroPython code to prompt the user to input two RGB values in hexadecimal format:**
a "start" RGB color and a "final" RGB color.  For example,

```python
# Prompt user for RGB colors
rgb_start = input("Enter a Start RGB color (e.g., 'FFA07A'): ").strip()
rgb_final = input("Enter a Final RGB color (e.g., 'F03000'): ").strip()
```

Then the RGB LED should start with the first color, then transition to the final color over a period of 1 second.

Hint: The following code is a hint on how to implement the transition:

```python
def val_mid(val_start, val_end, step, step_max):
    alpha=step/step_max
    ret_val=(1-alpha)*val_start + alpha*val_end
    return int(ret_val)
for i in range(10+1):
    print("i=",i,"value=",val_mid(0,255,i,10))
```

will output

```text
i= 0 value= 0
i= 1 value= 25
i= 2 value= 51
i= 3 value= 76
i= 4 value= 102
i= 5 value= 127
i= 6 value= 153
i= 7 value= 178
i= 8 value= 204
i= 9 value= 229
i= 10 value= 255
```

The output starts at value = 0 and transitions to value = 255 over 10 steps. Each step increments the value by
around 25.

{{< spoiler text="Original PDF page 26" >}}

[![Original Lab 2, page 26, including all figures and original layout](source-pages/page-26.webp)](source-pages/page-26.webp)

{{< /spoiler >}}

<!-- Source page 27 -->

The function val_mid() will return

```text
val_mid() = (1 −α) ∗ val_start +  α∗ val_end
```

where α= ![Equation from source page 27](images/page-27-equation-02.png)

- if α = 0 then val_mid() = val_start

- if α = 1 then val_mid() = val_end

- If 0 < α< 1 then val_mid() is somewhere between val_start and val_end

- If α is closer to 0 then val_mid() is closer to val_start
- If α is closer to 1 then val_mid() is closer to val_end

**Optional Subtask: Have the LED go through the colors in the rainbow:**

| Color | RGB code |
| --- | --- |
| Red | FF0000 |
| Orange | FFA500 |
| Yellow | FFFF00 |
| Green | 00FF00 |
| Blue | 0000FF |
| Indigo | 4B0082 |
| Violet | EE82EE |

To transition from one color to the next, use your code from Subtask 8.1. The transition from one color to the
next should be around 1 second, so to go through the rainbow will take 7 seconds.

{{< spoiler text="Original PDF page 27" >}}

[![Original Lab 2, page 27, including all figures and original layout](source-pages/page-27.webp)](source-pages/page-27.webp)

{{< /spoiler >}}
