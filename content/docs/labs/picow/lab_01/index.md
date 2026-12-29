---
draft: false
title: 'Lab 01: Introduction to Computers'
subtitle: 'Raspberry Pi Pico W laboratories'
date: 2026-12-29
type: book
commentable: false
summary: 'Pico W Lab 1: Introduction to Computers'
weight: 1
tags:
- teaching
- picow
- labs
---

[All Pico W labs](../) · [Original PDF](original.pdf)

The lab text, tasks, examples, and answers below follow the source handout. Diagrams and complex equations retain the original artwork. Typographic quotation marks in code have been normalized to straight quotes, and line-wrapped comments have been joined for copying. Code excerpts retain the source page boundaries; some continue on the next page. Annotated source excerpts preserve the original additions, highlighting, and crossed-out lines in their accompanying images.

[Markdown source](https://github.com/gustybear/gustybear.github.io/blob/main/content/docs/labs/picow/lab_01/index.md)

<!-- Source page 1 -->

# Lab 1  Introduction to Computers
G. Sasaki September 29, 2025

**Objectives:**

Gain hands-on experience with computer technology fundamentals. Learn

- Basics of a computer

- Raspberry Pi Pico W

- Python for solving real-world engineering and computing problems

- Basics of analog and digital circuits, along with other devices commonly used in practical engineering

- Integrating hardware and software to create effective solutions

- Self-directed learning

- Lots of reading and watching instructional videos
- Learn a lot about computer engineering as a freshman

- Skills applicable to:

- Qualifying for student internships and on-campus tech jobs
- Participating in research projects in computing and engineering
- Competing in hackathons and maker challenges

**Contents**

1. Introduction

- Introduction
- Computer organization
- Raspberry Pi Pico W
- GPIO pins

- Pulse Width Modulation (PWM)

2. Micropython
3. Computer Data

- Data representation and positional number systems
- Enumerating binary numbers
- How data is stored in hardware
- Converting between decimal and binary
- Converting between binary and hexadecimal
- Logic operations
- Addition
- Shifting

4. Answers to Tasks 2 and 3

**Prerequisites:**
You should know python or python3 at least at the level of ECE 160. You will need the following:

- [SunFounder Raspberry Pi Pico W Kit: https://amzn.to/3ubMRs1](https://www.youtube.com/redirect?event=video_description&redir_token=QUFFLUhqbi1UaHljaDlBNjB4aU9JVy10SU1LYThRSlgyUXxBQ3Jtc0tuc0x3aXpDRWRPbXZaRFAzX3l1MmwwMDhmVTJJYzFBZ3QyY3A3b2NuanpOal9fSm5aSzFwb0xKUVlZd1dHQmZKQUFEdmkwcF9uZUZvWlF1Q3dlWmNveTh2MFBBejlUV29hbDFfczF3dFdEOTBJTThONA&q=https%3A%2F%2Famzn.to%2F3ubMRs1&v=SL4_oU9t8Ss)

- [OLED Display: https://amzn.to/3nq8l4Z](https://www.youtube.com/redirect?event=video_description&redir_token=QUFFLUhqbWtLVUVIUVNwS2RYNndwZmhabDFpLUdkWnBfd3xBQ3Jtc0ttWHp4TzQwdTdpRU40ZGZyWHVacDNqSkNpLTJ2NGtwaXJMM1ZmWldkOVlvRUxWa2xZNThzdUFJUGRCdWx3SnBhMVoxZm43TFhyaldBYkFLcDQ4MGd5clhteWgxdFFfc0kxeHhvSlM0R0ZPSEkyd1FXbw&q=https%3A%2F%2Famzn.to%2F3nq8l4Z&v=6SdNvqofWww)

{{< spoiler text="Original PDF page 1" >}}

[![Original Lab 1, page 1, including all figures and original layout](source-pages/page-01.webp)](source-pages/page-01.webp)

{{< /spoiler >}}

<!-- Source page 2 -->

**Tasks:  There are three tasks, that are not graded.**

- Task 1: Follow an instructional video

- Task 2: Write micropython code to print a hexadecimal number

- Task 3: Program Raspberry Pi Pico W so it gradually brightens the onboard LED using Pulse Width
Modulation

The answers to Tasks 2 and 3 can be found in Section 4.

**Components and Parts:**

- Raspberry Pi Pico W

- Micro USB connector

**Reference:**

The following link has student projects at Cornell University based on the RP2040 just to give you an idea of
what’s possible. This is a 4 credit, senior level course.

- ECE 4760/5730 Digital Systems Design Using Microcontrollers – V. Hunter Adams:

[https://ece4760.github.io](https://ece4760.github.io/)

- [Example RP2040 projects: Raspberry Pi Pico (RP2040) Student Projects - YouTube](https://www.youtube.com/playlist?list=PLDqMkB5cbBA6AwYC_DElkDStUdOsTuIL7)

{{< spoiler text="Original PDF page 2" >}}

[![Original Lab 1, page 2, including all figures and original layout](source-pages/page-02.webp)](source-pages/page-02.webp)

{{< /spoiler >}}

<!-- Source page 3 -->

## 1  Introduction

Introduced in 2013, the Raspberry Pi, shown in Figure 1, is an affordable single-board computer designed to
teach students the fundamentals of computing and programming.

![Original diagram on source page 3](images/page-03-figure-01.png)

**Figure 1. Raspberry Pi.**

As of this writing, the latest full-scale Raspberry Pi model is the Raspberry Pi 5, featuring:

- A quad-core 64-bit ARM Cortex-A76 processor running at 2.4 GHz (ARM refers to a processor
architecture optimized for low-power devices like smartphones and tablets.)

- 4 or 8 GB of RAM

- A price range of `$60–$80`

A variant is the Raspberry Pi Pico, which is tailored for _embedded systems applications—systems where_
computing is integrated into devices like sensors, appliances, and industrial equipment. These systems are
found in:

- Automobiles

- Aircraft

- Manufacturing plants

- Electrical grids

Because of its specialized role, the Pico is:

- Much smaller and more power-efficient

- Slower, with a 133 MHz clock speed

- Equipped with 256 KB of RAM

- Powered by the RP2040, a 32-bit dual-core ARM Cortex-M0+ microcontroller

- Priced at around $4

The Raspberry Pi Pico W, shown in Figure 2, adds built-in Wi-Fi connectivity (hence the “W”), making it ideal for
_Internet of Things_ (IoT) applications. IoT refers to a vast network of physical objects—often called “smart
devices”—that are embedded with sensors, software, and connectivity features, enabling them to collect and
exchange data with other devices over the internet or local networks.

{{< spoiler text="Original PDF page 3" >}}

[![Original Lab 1, page 3, including all figures and original layout](source-pages/page-03.webp)](source-pages/page-03.webp)

{{< /spoiler >}}

<!-- Source page 4 -->

With Wi-Fi support via Wireless LAN (WLAN), the Pico W can connect to networks and communicate with other
devices—perfect for

- Smart sensors

- Remote monitoring

- Automation projects.

Retail cost: approximately $6.

![Original diagram on source page 4](images/page-04-figure-01.png)

The projects in this lab will feature the Pico W.

### 1.1 Computer organization

A computer is composed of three components, as shown in Figure 3:

- Central Processing Unit (CPU) or Processor: Also known as the processor, this electronic circuit executes

instructions from programs stored in memory. Common CPU architectures include x86, ARM, and RISC-V.

- Memory: This component stores both programs and data, enabling the CPU to access and manipulate

information during execution.

- Input/Output (I/O): I/O interfaces connect the computer to external devices and systems, such as

keyboards, displays, sensors, and networks like the Internet.

{{< spoiler text="Original PDF page 4" >}}

[![Original Lab 1, page 4, including all figures and original layout](source-pages/page-04.webp)](source-pages/page-04.webp)

{{< /spoiler >}}

<!-- Source page 5 -->

![Original diagram on source page 5](images/page-05-figure-01.png)

Figure 4 has the block diagram of the RP2040. The red rectangle encloses the CPU, which has two processors
(or cores), and the green rectangle encloses Memory. The rest of the RP2040 is I/O.

![Original diagram on source page 5](images/page-05-figure-02.png)

**Figure 4. Block diagram of the Raspberry Pi Pico RP2040. The processor is shown circled in red, the memory is**
shown circled in green, and the rest is I/O.

A computer system is organized into two fundamental domains:

- _Hardware, which refers to the physical electronic components_

- _Software, which encompasses the programs and data that instruct the hardware._

{{< spoiler text="Original PDF page 5" >}}

[![Original Lab 1, page 5, including all figures and original layout](source-pages/page-05.webp)](source-pages/page-05.webp)

{{< /spoiler >}}

<!-- Source page 6 -->

The Raspberry Pi Pico supports several programming languages, including MicroPython (a lightweight
implementation of Python 3), C/C++, and Rust. For this laboratory series, we will use MicroPython.

### 1.2 Raspberry Pi Pico W

The Raspberry Pi Pico and Pico W feature 40 physical pins, as illustrated in Figure 5. Table 1 summarizes the key
pins used throughout most labs, including GND and 3V3(OUT)—the ground and 3.3-volt output pins we'll begin
using in the next lab.

The remaining pins are GPIO (General Purpose Input/Output), labeled GP0 through GP34, with GP23, GP24, and
GP25 reserved for internal functions. Each GPIO pin can be configured via software as an input, output, or
bidirectional interface. These pins allow the Pico to detect environmental inputs—such as temperature, joystick
movement, or ambient light—and to control external devices using protocols like I²C and SPI. We'll explore their
capabilities in this and future labs.

![Original diagram on source page 6](images/page-06-figure-01.png)

{{< spoiler text="Original PDF page 6" >}}

[![Original Lab 1, page 6, including all figures and original layout](source-pages/page-06.webp)](source-pages/page-06.webp)

{{< /spoiler >}}

<!-- Source page 7 -->

**Table 1. Raspberry Pi Pico W Pins**

| Pin Name | Physical Pin Numbers | Color in Fig. 5 |
| --- | --- | --- |
| GND (Ground) | 3, 8, 13, 18, 23, 28, 33, 38 | Black |
| 3V3(OUT) | 36 | Red |
| GPO – GP1 | 1, 2 | Green |
| GP2 – GP5 | 4, 5, 6, 7 |  |
| GP6 – GP9 | 9, 10, 11, 12 |  |
| GP10 – GP13 | 14, 15, 16, 17 |  |
| GP14 – GP17 | 19, 20, 21, 22 |  |
| GP18 – GP21 | 24, 25, 26, 27 |  |
| GP22 | 29 |  |
| GP26, GP27 | 31, 32 |  |
| GP28 | 34 |  |

The following is simple MicroPython code that controls an LED (light emitting diode) connected to a GPIO pin.
Suppose GP15 pin (or physical pin 20) is connected to an LED so that when the pin is ON, the LED will be on; and
when the pin is OFF, the LED will be off:

```python
from machine import Pin    # Imports the class Pin, which creates GPIO objects
myLED = Pin(15, Pin.OUT)   # Creates a GPIO object at GP15 that is an output
                           # Note that 'GP15' is physical pin 20 in Figure 5.
myLED.value(1)             # This turns the LED on
myLED.value(0)             # This turns the LED off
```

The Pico board has an onboard LED, shown in the upper left corner of Figure 5. The LED is attached to GP25.
However, this is not the case for the Pico W board, rather the pin is referenced by 'LED'. The following modifies
the previous code for the onboard LED.

```python
from machine import Pin
myLED=Pin('LED',Pin.OUT)
myLED.value(1)
myLED.value(0)
```

It would be difficult to see the LED go on and off with this code because the Pico runs so fast. Each line of code,
would run 10s to 100s of nanoseconds, which are small fractions of milliseconds. To solve this problem, we can
add time delays.

```python
# Test Program 1
import time
from machine import Pin
myLED=Pin('LED',Pin.OUT)
myLED.value(1)
time.sleep(2)   # Time delay of 2 seconds
myLED.value(0)
time.sleep(2)   # Time delay of 3 seconds
myLED.value(1)
time.sleep(2)   # Time delay of 4 seconds
myLED.value(0)
```

{{< spoiler text="Original PDF page 7" >}}

[![Original Lab 1, page 7, including all figures and original layout](source-pages/page-07.webp)](source-pages/page-07.webp)

{{< /spoiler >}}

<!-- Source page 8 -->

The LED sequence operates as follows: it turns on for 2 seconds, then off for 2 seconds, turns on again for
another 2 seconds, and finally turns off.

[For a visual demonstration of this behavior, refer to the video: LED on off](https://www.youtube.com/shorts/DxvimEAE3cE)
which shows the implementation in action.

On the Raspberry Pi Pico W, the onboard LED is referenced by the string 'LED' because it is not directly connected
to a GPIO pin on the RP2040 processor. Instead, it is controlled via the WLAN chip on the Pico W board. (Note:
_When writing code, be sure to use straight single quotes 'LED'—not curly quotes ‘LED’—to avoid syntax errors.)_
On the original Raspberry Pi Pico, the onboard LED is connected to GPIO pin 25, and can be accessed directly as
a standard GPIO output.

### 1.3 Getting started with the Pico W

**Task 1: Follow this video tutorial**

[https://www.youtube.com/watch?v=SL4_oU9t8Ss&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=1](https://www.youtube.com/watch?v=SL4_oU9t8Ss&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=1)

The task has three steps

Step 1. Connect the Raspberry Pi Pico W to your computer, e.g., laptop

- Find the Pico W and USB connector in the SunFounder Kepler Kit.

- Connect the Pico W to the computer while holding down the white Bootsel button.

- Then the Pico W should look like a recognizable drive on your computer.

Step 2. Install Thonny, the Integrated Development Environment (IDE)

- [Thonny web site: Thonny, Python IDE for beginners](https://thonny.org/)

Step 3. Install Micropython

- Download Micropython uf2 file for the Pico W: It should look something like RPI_PICO_W-xxx.uf2

- [Link: https://micropython.org/download/rp2-pico-w/rp2-pico-w-latest.uf2](https://micropython.org/download/rp2-pico-w/rp2-pico-w-latest.uf2)

- Drag and drop the file into the Pico W.

- [Documentation: MicroPython - Raspberry Pi Documentation](https://www.raspberrypi.com/documentation/microcontrollers/micropython.html)

Run Test Program 1 from Subsection 1.3. Enter the program by typing it in, i.e., don’t copy and paste.

### 1.4 Pulse width modulation (PWM)

So far, we’ve shown how to turn the LED on and off.  To control the brightness of the LED, we can use Pulse
_Width Modulation (PWM). With PWM, we control the amount of time that the LED is on and off. For example,_
by repeatedly having the LED

- On for 5 milliseconds (ms)

- Then off for 5 ms.

the LED is on for 50% of the time. The LED will have a repeating pattern of cycles as shown in Figure 6. The
duration of a cycle is called its period, which is 10 ms. The percentage of time that the LED is on is called the

{{< spoiler text="Original PDF page 8" >}}

[![Original Lab 1, page 8, including all figures and original layout](source-pages/page-08.webp)](source-pages/page-08.webp)

{{< /spoiler >}}

<!-- Source page 9 -->

_duty cycle, which would be 50%. If we want the LED to be on for 30% of the time, we can have cycles where the_

LED is on for 3ms and then off for 7 ms.  Then the duty cycle is 30% for a period of 10 ms.

![Original diagram on source page 9](images/page-09-figure-01.png)

**Figure 6. PWM signal with duty cycle 50%.**

The following is a MicroPython example of having the LED with a duty cycle of 30%:

```python
from machine import Pin
from utime import sleep_ms # sleep_ms is a delay in milliseconds.
my_led = Pin('LED', Pin.OUT)
duty_cycle=30.0 # Duty cycle of 30%
period=10000    # Period of 10 ms
on_time = int(float(period)*duty_cycle/100.0)  # Time that the LED is on during a cycle
off_time = period - on_time
while True:
    my_led.value(1)
    sleep_ms(on_time)
    my_led.value(0)
    sleep_ms(off_time)
```

When the LED operates with a 10-second period, it turns on for 3 seconds and off for 7 seconds in a repeating
cycle. If you shorten the period to just 62 milliseconds, the LED blinks so rapidly that the human eye can no
longer perceive the individual flashes—it simply appears dim and continuously lit. To make it appear brighter
under these conditions, you can increase the duty cycle, which means keeping the LED on for a greater fraction
of each cycle.

This phenomenon occurs because our brains aren’t equipped to detect extremely fast visual changes. It’s the
same principle that underlies video and film technology: a series of still images (frames) displayed at high
speed—typically between 16 and 32 frames per second—creates the illusion of smooth, continuous motion. At
16 frames per second, each frame lasts about 62 milliseconds, aligning with the LED’s imperceptible blink rate.

Check the following:

- [Video which compares different frame rates: https://www.youtube.com/watch?v=ESLdzYs8Bj4](https://www.youtube.com/watch?v=ESLdzYs8Bj4)

- Link which explains frames-per-second used in videos: [https://www.techsmith.com/blog/frame-rate-](https://www.techsmith.com/blog/frame-rate-beginners-guide/)

[beginners-guide/](https://www.techsmith.com/blog/frame-rate-beginners-guide/)

## 2 MicroPython

Review Python by using the tutorials at this link, and you can skim if you are already familiar with a particular
subject:

[https://www.w3schools.com/python/default.asp](https://www.w3schools.com/python/default.asp)

Go through

- Syntax

{{< spoiler text="Original PDF page 9" >}}

[![Original Lab 1, page 9, including all figures and original layout](source-pages/page-09.webp)](source-pages/page-09.webp)

{{< /spoiler >}}

<!-- Source page 10 -->

- Comments

- Variables

- Data Types

- Numbers

- Casting

- Strings

- Booleans

- Operators

- Lists

- Tuples

- Sets

- Dictionaries

- If-Else

- While Loops

- Functions

[Here is a link on naming conventions for python: Python · Naming Convention.](https://namingconvention.org/python/)

## 3 Computer Data

### 3.1 Data representation

The electronic circuits of computer hardware operate on electric current and voltages. Data values are
represented by voltages levels of high and low. Low voltages are basically 0 volts (or Ground), and high voltages
are typically 3.3 or 5 volts depending on the technology. Data is processed and stored as high and low voltage
signals. These voltages are physical signals that can be measured with volt meters.

![Original diagram on source page 10](images/page-10-figure-01.png)

However, computers process data as numbers and text characters. Computers interpret physical high and low
voltages as mathematical values 1 and 0. Computers logically bind physical voltage levels {0v, 3.3v} to
mathematical values {0, 1}. To emphasize the difference between physical and mathematical: Note that you

can measure 1 cow by physically seeing the cow, but you can’t see a mathematical value 1.

Computers can process data as 1s and 0s, but we humans use data such as

- Integers

- Floating point numbers

- Text characters

- Text strings

Next, we will consider how to represent data with 1s and 0s, and we’ll start with integer numbers. We won’t
cover floating point numbers because it’s beyond the scope of this lab.

{{< spoiler text="Original PDF page 10" >}}

[![Original Lab 1, page 10, including all figures and original layout](source-pages/page-10.webp)](source-pages/page-10.webp)

{{< /spoiler >}}

<!-- Source page 11 -->

#### 3.1.1 Unsigned integers – positional number systems

Humans represent an integer value with decimal numbers. Each value is represented by a string of digits; e.g.,
3586 is a four-digit string that represents three-thousand five-hundred eighty six, and has value

3 × $10^{3}$ + 5 × $10^{2}$ + 8 × $10^{1}$ + 6 × $10^{0}$

Decimal numbers are positional _numbers because each digit is a coefficient of a power of 10, which is the base_
or radix. Since the base is 10, there are 10 digits {0, 1, 2, ..., 9}. In general, a decimal number with n digits
(dn−1dn−2 … d0) will have value

$$\sum_{k=0}^{n-1}d_k\times10^k$$

In computers, integers are stored as binary numbers which are positional numbers with a base of 2 and binary
digits (bits) {0, 1}. For example, the binary representation 1101 has the value

1 × $2^{3}$ + 1 × $2^{2}$ + 0 × $2^{1}$ + 1 × $2^{0}$

which is $2^{3}$ + $2^{2}$ + $2^{0}$ = 8 + 4 + 1 = 13. The bits are stored as high and low voltages, or positive and zero
electrical charge.

In general, a binary number with n bits ( bn−1bn−2 … b0) will have value

$$\sum_{k=0}^{n-1}b_k\times2^k$$

Another important positional number system is the hexadecimal numbers, which has a base of 16. Its digits are
{0, 1, 2, ..., 9, A, B, C, D, E, F}. The values of A, B, C, D, E, and F are 10, 11, 12, 13, 14, and 15, respectively. As
we will see later, the hexadecimal number system is a convenient and compact representation of binary
numbers.  To distinguish hexadecimal numbers from decimal numbers, a convention is to prefix it with ‘0x’. For
example, 0x35 and 0xA3B5 are hexadecimal numbers.

Unsigned integers are represented in computer circuits by ordinary binary numbers.

#### 3.1.2 Signed integers – twos complement numbers

Signed integers, e.g., +5 and -3, are represented by twos-complement numbers.  For these numbers, you have
to define the number of bits used to represent a number. For example, a 3-bit twos-complement number is
101, and a 5-bit twos-complement number is 01101. The following are the 3-bit twos complement numbers
and their values.

{{< spoiler text="Original PDF page 11" >}}

[![Original Lab 1, page 11, including all figures and original layout](source-pages/page-11.webp)](source-pages/page-11.webp)

{{< /spoiler >}}

<!-- Source page 12 -->

| Twos complement<br>representation | Value |
| --- | --- |
| 000 | 0 |
| 001 | 1 |
| 010 | 2 |
| 011 | 3 |
| 100 | -4 |
| 101 | -3 |
| 110 | -2 |
| 111 | -1 |

Note that the first bit indicates if the value is nonnegative or negative: “0” is nonnegative and “1” is negative.
The following describes the twos complement representation.

![Table with mathematical notation from source page 12](images/page-12-table-02.png)

Here’s another example: The 4-bit twos complement representation of −6 is the 4-bit binary representation
of $2^{4}$ −6 = 16 −6 = 10, which is 1010.

#### 3.1.3 Text characters

Text characters in computing are typically represented using either ASCII or Unicode encoding schemes. ASCII
(American Standard Code for Information Interchange) encodes each character using a single byte, allowing for
up to 256 distinct characters. It served as the foundational standard during the early era of computer
development.

As global communication and digital content expanded, Unicode emerged as the modern standard—capable of
representing a vastly larger set of characters, including foreign language scripts, mathematical symbols, and
emojis.

For this lab, we’ll focus on ASCII due to its simplicity and its compatibility with Unicode. The table below displays
the ASCII character set.

{{< spoiler text="Original PDF page 12" >}}

[![Original Lab 1, page 12, including all figures and original layout](source-pages/page-12.webp)](source-pages/page-12.webp)

{{< /spoiler >}}

<!-- Source page 13 -->

![Original diagram on source page 13](images/page-13-figure-01.png)

The table shows how each text character is represented by a value in decimal and hexadecimal. For example,
the character ‘A’ has the decimal value 65, and the character ‘a’ has the decimal value 97. You can check this
on Thonny using the ‘ord()’ method:

```pycon
>>> print("ASCII a=",ord('a'))
ASCII a= 97
>>> n=8
>>> print("Digit n =",chr(n+ord('0')))   # chr converts an integer to its ASCII char
Digit n= 8
```

Note that

```pycon
>>> print("Digit n =",'0'+n)
```

won’t work. The operator ‘+’ has different functions depending on the data. If the data are text strings then ‘+’
means concatenation. If the data are integers then ‘+’ means addition.  In the example above, since ‘0’ is text
and n is integer, the data is a mix of data types, so ‘+’ operation won’t work.

Each text character is stored in a byte, which is 8 bits. As we will see shortly, 8 bits can represent 256 values,
starting at 0 and ending at 255.

### 3.2 Enumerating Binary Numbers

It’s useful to enumerate binary numbers to find patterns. We will begin by examining decimal numbers.

The following is a list of one-digit decimal numbers

{{< spoiler text="Original PDF page 13" >}}

[![Original Lab 1, page 13, including all figures and original layout](source-pages/page-13.webp)](source-pages/page-13.webp)

{{< /spoiler >}}

<!-- Source page 14 -->

![Original diagram on source page 14](images/page-14-figure-01.png)

The following is a list of all two-digit decimal numbers.

| 0 | 0 |
| --- | --- |
| 0 | 1 |
| 0 | 2 |
| 0 | 3 |
| 0 | 4 |
| 0 | 5 |
| 0 | 6 |
| 0 | 7 |
| 0 | 8 |
| 0 | 9 |
| 1 | 0 |
| 1 | 1 |
| 1 | 2 |

…

| 8 | 7 |
| --- | --- |
| 8 | 8 |
| 8 | 9 |
| 9 | 0 |
| 9 | 1 |
| 9 | 2 |
| 9 | 3 |
| 9 | 4 |
| 9 | 5 |
| 9 | 6 |
| 9 | 7 |
| 9 | 8 |
| 9 | 9 |

Notice that

- The least significant digit repeatedly goes through {0, 1, ..., 9}.

- The most significant digit is 0 for the first 10 numbers, then it becomes 1 for the next 10 numbers, and
so on.

{{< spoiler text="Original PDF page 14" >}}

[![Original Lab 1, page 14, including all figures and original layout](source-pages/page-14.webp)](source-pages/page-14.webp)

{{< /spoiler >}}

<!-- Source page 15 -->

To enumerate three digit numbers, we repeat all the two digit numbers {00, 01, ..., 99} in the least significant
digits. The most significant digit is initially 0 and increments whenever we start another two-digit round of {00,
01, ..., 99}.

We use the same rules to enumerate all binary numbers of a certain bit length n.

Binary numbers where n = 1.

| Bit 0 |
| --- |
| 0 |
| 1 |

Binary numbers where n = 2.

| Bit 1 | Bit 0 |
| --- | --- |
| 0 | 0 |
| 0 | 1 |
| 1 | 0 |
| 1 | 1 |

Binary numbers where n = 3.

| Bit 2 | Bit 1 | Bit 0 |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0 | 0 | 1 |
| 0 | 1 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 0 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |
| 1 | 1 | 1 |

Binary numbers where n = 4.

| Bit 3 | Bit 2 | Bit 1 | Bit 0 |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0 |
| 0 | 0 | 0 | 1 |
| 0 | 0 | 1 | 0 |
| 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 0 |
| 0 | 1 | 0 | 1 |
| 0 | 1 | 1 | 0 |
| 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 0 |
| 1 | 0 | 0 | 1 |
| 1 | 0 | 1 | 0 |
| 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | 0 |
| 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 0 |
| 1 | 1 | 1 | 1 |

The number of n-bit numbers is $2^n$:

- If n = 1 then the number of 1-bit numbers is $2^{1}$ = 2 because numbers are {0, 1}.

{{< spoiler text="Original PDF page 15" >}}

[![Original Lab 1, page 15, including all figures and original layout](source-pages/page-15.webp)](source-pages/page-15.webp)

{{< /spoiler >}}

<!-- Source page 16 -->

- If n = 2 then the number of 2-bit numbers is $2^{2}$ = 4 because it’s twice the number of 1-bit numbers.

- If n = 3 then the number of 3-bit numbers is $2^{3}$ = 8 because it’s twice the number of 2-bit numbers.

- In general, the number of n-bit numbers is $2^n$ because it’s twice the number of n-1 bit numbers, which
is $2^{n-1}$.

Next, we will provide a program that displays all n-bit binary numbers. First, define a k-bit prefix of a binary
number as the first k bits of the number. For example, for the number 0110, its

- 1-bit prefix is 0,

- 2-bit prefix is 01

- 3-bit prefix is 011.

Prefixes for 4-bit numbers are shown in the following table. Also define a 0-bit prefix as an empty number.

| Binary<br>Number | 1-Bit<br>Prefix | 2-Bit<br>Prefix | 3-Bit<br>Prefix |
| --- | --- | --- | --- |
| 0000 | 0 | 00 | 000 |
| 0001 |  |  |  |
| 0010 |  |  | 001 |
| 0011 |  |  |  |
| 0100 |  | 01 | 010 |
| 0101 |  |  |  |
| 0110 |  |  | 011 |
| 0111 |  |  |  |
| 1000 | 1 | 10 | 100 |
| 1001 |  |  |  |
| 1010 |  |  | 101 |
| 1011 |  |  |  |
| 1100 |  | 11 | 110 |
| 1101 |  |  |  |
| 1110 |  |  | 111 |
| 1111 |  |  |  |

The following prints all 1-bit binary numbers:

```python
print('0')
print('1')
```

The following prints all 2-bit binary numbers:

```python
prefix1 = '0'
print(prefix1+'0')
print(prefix1+'1')
prefix1 = '1'
print(prefix1+'0')
print(prefix1+'1')
```

{{< spoiler text="Original PDF page 16" >}}

[![Original Lab 1, page 16, including all figures and original layout](source-pages/page-16.webp)](source-pages/page-16.webp)

{{< /spoiler >}}

<!-- Source page 17 -->

The following prints all 3-bit binary numbers:

```python
prefix1 = '0'
prefix2 = prefix1+'0'
print(prefix2+'0')
print(prefix2+'1')
prefix2 = prefix1+'1'
print(prefix2+'0')
print(prefix2+'1')
prefix1 = '1'
prefix2 = prefix1+'0'
print(prefix2+'0')
print(prefix2+'1')
prefix2 = prefix1+'1'
print(prefix2+'0')
print(prefix2+'1')
```

With these observations, we have the following function all_binary() to print all n-bit binary numbers. This
is a recursive function because it calls itself.

```python
def all_binary(prefix, n):
    if n==1:
        print(prefix+'0')
        print(prefix+'1')
    elif n>1:
        all_binary(prefix+'0',n-1)
        all_binary(prefix+'1',n-1)
all_binary('',3)
```

It has the following output.

```text
000
001
010
011
100
101
110
111
```

To better understand function all_binary( ), follow it by hand using pencil and paper for n = 1, 2, and 3.

### 3.3 How Data is Stored in Hardware

Data is stored in computer hardware called memory, which is organized into cells and each cell can store 8 bits
(one byte). Each cell (or memory byte) has an identifying address. One can think of memory as a large array

```text
memory[ ] of memory bytes. Then memory[0] stores a byte, memory[1] stores a byte and so on. The index
```

of the array is the address, so k is the address of memory[k].

Typical data are

{{< spoiler text="Original PDF page 17" >}}

[![Original Lab 1, page 17, including all figures and original layout](source-pages/page-17.webp)](source-pages/page-17.webp)

{{< /spoiler >}}

<!-- Source page 18 -->

| Data type | Number of bytes per value |
| --- | --- |
| Text chars | If ASCII then its 1 byte<br>If Unicode then it’s 1 to 4 bytes; and it can store other symbols,<br>e.g., Chinese characters and emojis |
| Integers | Typically 4 or 8 bytes |
| Floating point | Typically 4 or 8 bytes |

To store multiple byte data, adjacent memory bytes are grouped together. For example, `memory[0]`, `memory[1]`, `memory[2]`, and `memory[3]` can store a 4 byte integer.

Figure 4 has a simple block diagram for a computer which shows how the CPU is connected to memory (the
I/O is not shown for simplicity).

![Computer CPU and memory bus diagram](images/page-18-diagram-from-table.png)

**Figure 4. Block diagram of a computer without I/O.**

In a computer system, buses are sets of parallel connections that carry information between components. Each
line in a bus transmits a single bit, so a 32-bit bus consists of 32 parallel lines and can carry a 32-bit value at
once.

The three primary buses involved in CPU-memory communication are:

| Buses | Description |
| --- | --- |
| Address Bus | Specifies the memory location to access. |
| Data Out Bus | Sends data from the CPU to memory. |
| Data In Bus | Receives data from memory into the CPU. |

When the CPU reads a value from memory—say, from memory[k]—it follows this sequence:

- Set the Address Bus to k.

- Memory responds by placing the value of memory[k] onto the Data In Bus.

- CPU reads the value from the Data In Bus.

The following is an example.  If memory[64] = 17, and the CPU wants to read this value:

- It sets the Address Bus to 64.

- Memory places 17 on the Data In Bus.

- The CPU reads 17 from the Data In Bus.

When the CPU writes a value to memory—say, to memory[k]—it follows this sequence:

- Set the Address Bus to k.

{{< spoiler text="Original PDF page 18" >}}

[![Original Lab 1, page 18, including all figures and original layout](source-pages/page-18.webp)](source-pages/page-18.webp)

{{< /spoiler >}}

<!-- Source page 19 -->

- It places the value onto the Data Out Bus.

- Memory stores the value on the Data Out Bus into memory[k].

A CPU’s address bus width determines how many unique memory locations it can reference:

- A 32-bit address bus can access up to $2^{32}$ addresses.

- A 64-bit address bus can access up to $2^{64}$ addresses.

The Pico W uses a 32-bit address bus, meaning it can theoretically address $2^{32}$, which is about 4 billion bytes.
However, not all of these addresses are actual memory cells. In the Pico W, only a small subset of the address
space is backed by physical memory—just 256KB of RAM, which is a tiny fraction of the 4GB addressable space.

Understanding powers of two is essential for working with digital systems. Here’s a quick reference table:

![Table with mathematical notation from source page 19](images/page-19-table-01.png)

You should memorize these values. Two values, 256 and 1024, are particularly important and are explained in
the comments of the table.

To demonstrate the importance of the value 1024, let’s compute the number of addresses for the Pico W, which
has a 32-bit address. The following shows that there are approximately 4 billion addressable bytes in the Pico
W:

32 2+10+10+10

![Equation from source page 19](images/page-19-equation-02.png)

= 4 × 1024 × 1024 × 1024

![Equation from source page 19](images/page-19-equation-03.png)

= 4,000,000,000 (4 billion).

### 3.4 Convert Binary to Decimal

To convert a binary number to its decimal representation, use the formula

{{< spoiler text="Original PDF page 19" >}}

[![Original Lab 1, page 19, including all figures and original layout](source-pages/page-19.webp)](source-pages/page-19.webp)

{{< /spoiler >}}

<!-- Source page 20 -->

$$\sum_{k=0}^{n-1}b_k\times2^k$$

The following code will convert a binary number, which is represented by a text string, to a decimal value:

```python
binary_string=input('Input binary number: ')
print('Binary String: ',binary_string)
n=len(binary_string)
value=0
for i in range(n):
    if binary_string[i]=='1':
        value=value+2**(n-1-i)
print('Value =',value)
```

If you run it, you get

```text
Input binary number: 1101
Binary String:  1101
Value = 13
```

### 3.5 Convert Decimal to Binary

To convert an integer value to a binary string, you can use the following observation.

$$
\begin{aligned}
\mathrm{value} &= \sum_{k=0}^{n-1}b_k\times2^k \\
&= \sum_{k=1}^{n-1}b_k\times2^k+b_0\times2^0 && \text{Isolate the last term in the sum} \\
&= \sum_{k=1}^{n-1}b_k\times2^k+b_0\times1 \\
&= \sum_{k=1}^{n-1}b_k\times2^k+b_0 \\
&= 2\sum_{k=1}^{n-1}b_k\times2^{k-1}+b_0 && \text{Factor a 2 from the summation} \\
&= 2\sum_{k=0}^{n-1}b_{k+1}\times2^k+b_0 && \text{Change the index variable in the summation} \\
&= 2\left(\sum_{k=0}^{n-1}b_{k+1}\times2^k\right)+b_0
\end{aligned}
$$

Note that the first term is 2 times a summation. Therefore, it’s even valued. The second term is bit b0. If we
divide the value by 2, we have

$$\mathrm{quotient} = \sum_{k=0}^{n-1}b_{k+1}\times2^k$$

$$\mathrm{remainder} = b_0$$

In python, we can get the remainder of the division by using the modulo operator %. Then

```python
quotient  = int(value/2)
remainder = value%2
```

We can repeat this with the quotient to get b1, etc to get all the bits. Here is an example:

```python
value = 13  # Value to convert to the binary number 1101
q = value
r = q%2
q = int(q/2)
print('q,r=',q,r)
```

{{< spoiler text="Original PDF page 20" >}}

[![Original Lab 1, page 20, including all figures and original layout](source-pages/page-20.webp)](source-pages/page-20.webp)

{{< /spoiler >}}

<!-- Source page 21 -->

```python
r = q%2
q = int(q/2)
print('q,r=',q,r)
r = q%2
q = int(q/2)
print('q,r=',q,r)
r = q%2
q = int(q/2)
print('q,r=',q,r)
```

The following is the output:

```text
q,r= 6 1
q,r= 3 0
q,r= 1 1
q,r= 0 1
```

Here’s a python program to create a binary string from a value:

```python
# Program 'BinaryNumber'
value=int(input("Enter an integer: "))  # This will store the residual quotient
binary_string=''
while value>0:
    binary_string=str(value%2)+binary_string
    value=int(value/2)
print('Binary String',binary_string)
```

Here’s a run of the program:

```text
Enter an integer: 19
Binary String 10011
```

You can apply the same processes to convert between decimal and hexadecimal, except the base is 16.

**Task 2: Write MicroPython code to print the value of an integer variable in hexadecimal form.**

Modify the BinaryNumbeer program so that it displays the hexadecimal number rather than the binary string.
Don’t use the function called hex(x), that returns the hexadecimal number for x.

### 3.5 Converting Between Binary and Hexadecimal

Converting binary numbers to hexadecimal and vice versa is straightforward. The hardest part of this conversion
is memorizing the following table, which converts 4-bit numbers to hexadecimal digits.  Note that hexadecimal
numbers have a prefix of “0x” (zero-x).

{{< spoiler text="Original PDF page 21" >}}

[![Original Lab 1, page 21, including all figures and original layout](source-pages/page-21.webp)](source-pages/page-21.webp)

{{< /spoiler >}}

<!-- Source page 22 -->

| Decimal | Binary | Hexadecimal |
| --- | --- | --- |
| 0 | 0000 | 0x0 |
| 1 | 0001 | 0x1 |
| 2 | 0010 | 0x2 |
| 3 | 0011 | 0x3 |
| 4 | 0100 | 0x4 |
| 5 | 0101 | 0x5 |
| 6 | 0110 | 0x6 |
| 7 | 0111 | 0x7 |
| 8 | 1000 | 0x8 |
| 9 | 1001 | 0x9 |
| 10 | 1010 | 0xA |
| 11 | 1011 | 0xB |
| 12 | 1100 | 0xC |
| 13 | 1101 | 0xD |
| 14 | 1110 | 0xE |
| 15 | 1111 | 0xF |

To convert binary to hexadecimal, partition the binary number into 4-bit groups starting from the right, and
then convert each group to a hexadecimal digit. The following is an example.

0100101111000101010
010 0101 1110 0010 1010
2     5     E     2     A
0x25E2A

To convert hexadecimal to binary, convert each hexadecimal digit to a 4-bit binary number as follows.

0x5BE3F
0101 1011 1110 0011 1111
01011011111000111111

In python, the prefix ‘0b’ means a binary number, e.g., 0b01011011111000111111

Hexadecimal numbers are useful in representing long binary numbers. For example, suppose a WiFi
connection has a MAC (Media Access Control) address, e.g.,

```text
E4-C3-2A-DA-05-F7
```

which in binary is

```text
11100100-11000011-00101010-11011010-00000101-11110111
```

The hexadecimal representation is much easier to use than the binary version.

### 3.6 Logic Operations

The logic operations are mathematical operations such as

{{< spoiler text="Original PDF page 22" >}}

[![Original Lab 1, page 22, including all figures and original layout](source-pages/page-22.webp)](source-pages/page-22.webp)

{{< /spoiler >}}

<!-- Source page 23 -->

- addition (+)

- subtraction (-)

- multiplication (*)

- division(/)

but they operate on bits:

![Table with mathematical notation from source page 23](images/page-23-table-01.png)

AND, OR, and XOR are binary operations because they have two inputs, and NOT is a unary operation because
it has one input.

The following are “truth tables” of the operations.

| Inputs |  | Output |
| --- | --- | --- |
| x | y | x AND y |
| 0 | 0 | 0 |
| 0 | 1 | 0 |
| 1 | 0 | 0 |
| 1 | 1 | 1 |

| Inputs |  | Output |
| --- | --- | --- |
| x | y | x OR y |
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 1 |

| Inputs |  | Output |
| --- | --- | --- |
| x | y | x XOR y |
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

{{< spoiler text="Original PDF page 23" >}}

[![Original Lab 1, page 23, including all figures and original layout](source-pages/page-23.webp)](source-pages/page-23.webp)

{{< /spoiler >}}

<!-- Source page 24 -->

| Input | Output |
| --- | --- |
| x | NOT x |
| 0 | 1 |
| 1 | 0 |

Python has “bit-wise” logic operations. We will show bit-wise AND, OR, XOR, and NOT with the following two
8-bit numbers x and y:

| x | 1 | 1 | 0 | 1 | 0 | 1 | 1 | 0 | 0 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| y | 0 | 1 | 0 | 1 | 1 | 1 | 0 | 1 | 0 |

A bit-wise AND with python operator “&” will AND each column:

| AND |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| x | 1 | 1 | 0 | 1 | 1 | 1 | 0 | 0 |
| y | 0 | 1 | 0 | 1 | 1 | 0 | 1 | 0 |
| x & y | 0 | 1 | 0 | 1 | 1 | 0 | 0 | 0 |

The following are bit-wise OR, XOR and NOT with python operators “|”, “^”, and “~”, respectively:

| OR |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| x | 1 | 1 | 0 | 1 | 1 | 1 | 0 | 0 |
| y | 0 | 1 | 0 | 1 | 1 | 0 | 1 | 0 |
| x \| y | 1 | 1 | 0 | 1 | 1 | 1 | 1 | 0 |

| XOR |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| x | 1 | 1 | 0 | 1 | 1 | 1 | 0 | 0 |
| y | 0 | 1 | 0 | 1 | 1 | 0 | 1 | 0 |
| x ^ y | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |

| NOT |  |  |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| x | 1 | 1 | 0 | 1 | 1 | 1 | 0 | 0 |
| ~x | 0 | 0 | 1 | 0 | 0 | 0 | 1 | 1 |

Bit-wise logic operations are useful for setting bits in integer variables. For example, suppose we have an 8-bit
variable x, which has a binary representation x7x6x5x4x3x2x1x0. Suppose we want to set bit x3 to 1. We will
use the value 8, which has a binary representation of 00001000. This is called a “mask”. Then we can use the
bit-wise OR to set x3 to 1.

```text
x|8 = x7x6x5x41x2x1x0.
```

![Table with mathematical notation from source page 24](images/page-24-table-07.png)

We can use the complement of the mask and the bit-wise AND to clear a bit

![Equation from source page 24](images/page-24-equation-08.png)

{{< spoiler text="Original PDF page 24" >}}

[![Original Lab 1, page 24, including all figures and original layout](source-pages/page-24.webp)](source-pages/page-24.webp)

{{< /spoiler >}}

<!-- Source page 25 -->

![Table with mathematical notation from source page 25](images/page-25-table-01.png)

The following is an example of using the bit-wise AND to implement a home security system. Suppose the
hardware of the Pico W connects a 32-bit variable front_door (=f31f30 … f0) to a sensor at the front door, i.e.,
bit f₃ is linked to the sensor:

- If f₃ = 1, someone is present at the front door.

- If f₃ = 0, the front door area is clear—no one is detected.

![Original diagram on source page 25](images/page-25-figure-01.png)

This code snippet checks whether someone is at the front door and notifies the user accordingly.

```python
if front_door&8 != 0: # Note that front_door&8 = 00 … 00f3000.
  print("Someone is at the front door")
else:
  print("No one is at the front door")
```

### 3.7 Addition

To understand adding binary numbers, let’s review how we add decimal numbers x and y:

| x | 1 | 5 | 2 | 6 |
| --- | --- | --- | --- | --- |
| y | 4 | 9 | 6 | 7 |

If we were to add the numbers by hand, we start with the right column, and add the two digits 6 and 7. The
sum is 13, so we record 3 and the 1 is moved to the next column (This “1” is called a “carry”). Then we add the
next column which is 1 + 2 + 6. The sum is 9, which we record. In this case, there is no carry. We continue this
process over each column.

| Carry | 1 |  | 1 |  |
| --- | --- | --- | --- | --- |
| x | 1 | 5 | 2 | 6 |
| y | 4 | 9 | 6 | 7 |
| x+y | 6 | 4 | 9 | 3 |

Adding in binary is the same except the radix is 2.

- If you add 1 + 1 + 1, the result is 3 but in binary it’s 11. Then the least significant bit 1 is recorded, and
the most significant bit 1 is a carry to the next column.

- If you add 1 + 0 + 1, the result is 2 but in binary it’s 10. Then the 0 is recorded, and the 1 is a carry to
the next column.

{{< spoiler text="Original PDF page 25" >}}

[![Original Lab 1, page 25, including all figures and original layout](source-pages/page-25.webp)](source-pages/page-25.webp)

{{< /spoiler >}}

<!-- Source page 26 -->

The following is an example.

| Carry |  | 1 | 1 | 1 |  |
| --- | --- | --- | --- | --- | --- |
| x | 0 | 0 | 1 | 0 | 1 |
| y | 1 | 0 | 1 | 1 | 1 |
| x+y | 1 | 1 | 1 | 0 | 0 |

The next examples show that binary addition works with twos complement numbers too. Consider 4-bit twos
complement numbers:

![Table with mathematical notation from source page 26](images/page-26-table-02.png)

Add -3 and +2.

| Carry |  | 0 | 0 | 0 |  |
| --- | --- | --- | --- | --- | --- |
| x = -3 |  | 1 | 1 | 0 | 1 |
| y= +2 |  | 0 | 0 | 1 | 0 |
| x+y= -1 |  | 1 | 1 | 1 | 1 |

The sum is 1111, which is the twos complement representation of -1.

Add -2 and -1.

| Carry |  | 1 | 1 | 0 |  |
| --- | --- | --- | --- | --- | --- |
| x = -2 |  | 1 | 1 | 1 | 0 |
| y= -1 |  | 1 | 1 | 1 | 1 |
| x+y | 1 | 1 | 1 | 0 | 1 |

If we truncate the sum 11101 to four bits then we have 1101, which is the twos complement representation of
-3.

4-bit twos complement numbers can be added using ordinary binary addition, then truncating to four bits.

### 3.7 Shifting

Python has two bit-shifting operators, “<<” (left shift) and “>>” (right shift), that shift the bits in an integer
variable. For example, suppose x is an 8-bit integer variable represented by the bits x7x6x5x4x3x2x1x0. Then

```text
x << 3 = x7x6x5x4x3x2x1x0000
```

In other words, x has its bits shifted to the left by 3 bit positions, and 0s are placed in the first three bits.
Similarly,

{{< spoiler text="Original PDF page 26" >}}

[![Original Lab 1, page 26, including all figures and original layout](source-pages/page-26.webp)](source-pages/page-26.webp)

{{< /spoiler >}}

<!-- Source page 27 -->

```text
x >> 3 = 000x7x6x5x4x3
```

shifts x to the right by 3 bits, and the bits x2x1x0 are shifted out.

Shifting x to the left by 3 bits is the same as multiplying by $2^{3}$. To make this easier to understand, let’s consider
shifting a decimal number 32 to the left by 3 digits. The result is 32000, which is the same as multiplying 32 by
$10^{3}$.

Similarly, shifting a binary number to the right by 3 bits is the same as dividing by $2^{3}$.

We can use shifting to determine the value of a particular bit in an integer variable x. For example,

```python
print('The value of bit 3 of x is ',(x>>3)&1)
```

{{< spoiler text="Original PDF page 27" >}}

[![Original Lab 1, page 27, including all figures and original layout](source-pages/page-27.webp)](source-pages/page-27.webp)

{{< /spoiler >}}

<!-- Source page 28 -->

**Task 3: Make the onboard LED become brighter over time**

The following MicroPython code will repeatedly brighten the onboard LED of the Raspberry Pi Pico W from off
to the highest brightness.

- It uses PWM where each cycle has length 30 ms

- The duty cycle starts at 0%, and increases by 10% every 500ms until it reaches 100%. Then after 500 ms
it starts all over at 0%.

```python
from machine import Pin
from utime import sleep_ms
cycle_length_ms=30
duty_cycle_inc=10
hold_ms=500              # This is the time spent on one duty cycle
num_cycles_per_duty_cycle = hold_ms/cycle_length_ms
myLED=Pin('LED',Pin.OUT)
myLED.value(0)
duty_cycle=0
while True:
    for duty_cycle in range(0, 100+duty_cycle_inc, duty_cycle_inc):
        for iter in range(0, num_cycles_per_duty_cycle):
            on_fraction_time = float(duty_cycle)/100.0
            on_period_ms = int(float(cycle_length_ms)*on_fraction_time)
            if on_period_ms>0:
                myLED.value(1)
            sleep_ms(on_period_ms)
            myLED.value(0)
            sleep_ms(cycle_length_ms-on_period_ms)
```

Reorganize the python code so that the inner for-loop is becomes a function “cycle”, and it should look
something like the following.

```python
from machine import Pin
from utime import sleep_ms
def cycle(duty_cycle, cycle_length_ms):
    # Delete 'pass' and write something here
    pass
cycle_length_ms=30
duty_cycle_inc=10
hold_ms=500              # This is the time spent on one duty cycle
num_cycles_per_duty_cycle = hold_ms/cycle_length_ms
myLED=Pin('LED',Pin.OUT)
myLED.value(0)
duty_cycle=0
```

{{< spoiler text="Original PDF page 28" >}}

[![Original Lab 1, page 28, including all figures and original layout](source-pages/page-28.webp)](source-pages/page-28.webp)

{{< /spoiler >}}

<!-- Source page 29 -->

```python
while True:
    for duty_cycle in range(0, 100+duty_cycle_inc, duty_cycle_inc):
        for iter in range(0, num_cycles_per_duty_cycle):
            cycle(duty_cycle,cycle_length_ms)
```

[Here’s a video demonstration:  https://youtube.com/shorts/A8ouKXUhu0Q?feature=share](https://youtube.com/shorts/A8ouKXUhu0Q?feature=share)

## 4  Answers to Tasks 2 and 3

**Task 2 Answer:**

```python
value=int(input("Enter an integer: "))
print('The hex value (for debugging):',hex(value))
hex_string=''
ascii_val_a=ord('a')
ascii_val_0=ord('0')
while value>0:
    hex_digit=value%16
    if hex_digit<10:
        new_char=chr(hex_digit+ascii_val_0)
    else:
        new_char=chr(hex_digit+ascii_val_a-10)
    hex_string=new_char+hex_string
    value=int(value/16)
print('Hexadecimal =',hex_string)
```

**Task 3 Answer:**

```python
from machine import Pin
from utime import sleep_ms
def cycle(duty_cycle, cycle_length_ms):
    on_fraction_time = float(duty_cycle)/100.0
    on_period_ms = int(float(cycle_length_ms)*on_fraction_time)
    if on_period_ms>0:
        myLED.value(1)
    sleep_ms(on_period_ms)
    myLED.value(0)
    sleep_ms(cycle_length_ms-on_period_ms)
cycle_length_ms=30
duty_cycle_inc=10
hold_ms=500              # This is the time spent on one duty cycle
num_cycles_per_duty_cycle = hold_ms/cycle_length_ms
myLED=Pin('LED',Pin.OUT)
myLED.value(0)
duty_cycle=0
while True:
    for duty_cycle in range(0, 100+duty_cycle_inc, duty_cycle_inc):
```

{{< spoiler text="Original PDF page 29" >}}

[![Original Lab 1, page 29, including all figures and original layout](source-pages/page-29.webp)](source-pages/page-29.webp)

{{< /spoiler >}}

<!-- Source page 30 -->

```python
        for iter in range(0, num_cycles_per_duty_cycle):
            cycle(duty_cycle,cycle_length_ms)
```

{{< spoiler text="Original PDF page 30" >}}

[![Original Lab 1, page 30, including all figures and original layout](source-pages/page-30.webp)](source-pages/page-30.webp)

{{< /spoiler >}}
