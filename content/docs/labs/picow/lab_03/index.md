---
draft: false
title: 'Lab 03: Digital Circuits'
subtitle: 'Raspberry Pi Pico W laboratories'
date: 2026-12-29
type: book
commentable: false
summary: 'Pico W Lab 3: Digital Circuits'
weight: 3
tags:
- teaching
- picow
- labs
---

[All Pico W labs](../) · [Original PDF](original.pdf)

The lab text, tasks, examples, and answers below follow the source handout. Diagrams and complex equations retain the original artwork. Typographic quotation marks in code have been normalized to straight quotes, and line-wrapped comments have been joined for copying. Code excerpts retain the source page boundaries; some continue on the next page. Annotated source excerpts preserve the original additions, highlighting, and crossed-out lines in their accompanying images.

[Markdown source](https://github.com/gustybear/gustybear.github.io/blob/main/content/docs/labs/picow/lab_03/index.md)

<!-- Source page 1 -->

# Lab 3  Digital Circuits
Galen Sasaki September 29, 2025

**Contents:**

- Introduction

- Digital Circuits

- Combinational circuits and MicroPython functions
- Sequential Circuits and MicroPython objects

- Review Python classes and objects

- Clocks

- Parallel to serial conversion and vice versa

- Push Buttons

- Push buttons
- Pull up resistors
- Debouncing a switch

- Logic probes for hardware debugging

- DHT Temperature Sensor: An example of Parallel to Serial Conversion and Vice Versa

- Transistor
- Open drain
- Half duplex communication over one-wire

**Components:**

- Two 220 Ω resistors

- Two red LEDs

- Two push button switches

- Buzzer

**Tasks:**

- Task 1: Go through tutorials on Micropython objects.

- Task 2: Continue through tutorials on Micropython objects.

- Task 3: Go through tutorials on pull-up resistors, buttons, and debouncing.

- Task 4: Go through the tutorial on the DHT11 Temperature and Humidity Sensor.

- Task 5: Binary Simon game.

- [Click for a demo: https://youtube.com/shorts/oFEdHNezpfs?feature=share](https://youtube.com/shorts/oFEdHNezpfs?feature=share)

## 1 Introduction

This lab introduces the foundational concepts of _digital circuits, focusing on the two primary types:_
_combinational and sequential. Students will explore how these circuit types relate to software constructs—_
combinational logic mirrors MicroPython functions, while sequential logic aligns with stateful MicroPython
_objects_ and control structures.

Using the Pico W, students will interface with real-world digital components. The lab covers:

{{< spoiler text="Original PDF page 1" >}}

[![Original Lab 3, page 1, including all figures and original layout](source-pages/page-01.webp)](source-pages/page-01.webp)

{{< /spoiler >}}

<!-- Source page 2 -->

- Push button integration: Understanding how mechanical inputs are read and debounced through GPIO
pins

- Parallel-to-serial and serial-to-parallel conversion: Techniques for connecting the Pico W to multiple
devices efficiently, using shift registers and communication protocols

- Hardware debugging: Hands-on practice with probes, signal tracing, and diagnostic strategies to identify
and resolve circuit-level issues

By the end of this module, students will not only grasp the theory behind digital logic but also apply it through
embedded programming and physical circuit design.

## 2  Digital Circuits

Computer circuits are digital circuits. As mentioned earlier, there are two types:

- _Combinational circuits: Circuits without memory, or memoryless_

- _Sequential circuits: Circuits with memory_

### 2.1 Combinational circuits and Micropython functions

A combinational circuit is like a mathematical function such as the formula f(x) = $x^2$. For the function, the
output is dependent only on the current input x. A function can also be defined by a function table, e.g.,

All computer circuits are built from digital circuits, which falls into two fundamental categories:

- _Combinational circuits: These are memoryless systems. Their outputs depend only on the current_
inputs.

- _Sequential circuits: These systems retain memory. Their outputs depend on both current inputs and_
internal state.

A combinational circuit behaves like a mathematical function such as the formula f(x) = $x^2$. For the function,
the output is dependent only on the current input x. A function can also be defined by a function table, e.g.,

**Table 1. Function table.**

![Table with mathematical notation from source page 2](images/page-02-table-01.png)

In MicroPython, this behavior is mirrored by a simple function, e.g.,:

```python
def f(x):
    result = x*x
    return result
```

{{< spoiler text="Original PDF page 2" >}}

[![Original Lab 3, page 2, including all figures and original layout](source-pages/page-02.webp)](source-pages/page-02.webp)

{{< /spoiler >}}

<!-- Source page 3 -->

This function is memoryless: if you input a sequence of values x1, x2, x3, …, each output depends only on the
current input xk, not on any previous inputs x1, x2, x3, …, xk−1. The function has no memory of the past.

### 2.2 Sequential circuits and Micropython objects

A sequential circuit incorporates memory to store a value known as a state. This memory can be implemented
using RAM or a dedicated subcircuit called a register. Unlike combinational circuits, the output of a sequential
circuit can evolve over time because

- The output depends on the input and the current state

- The current state evolves over time because it depends on the input and the current state

Let’s define a sequential circuit with

![Equation from source page 3](images/page-03-equation-02.png)

The behavior of the circuit is governed by two functions:

- _State transition: sk+1 = g(sk, xk), where the next state is dependent on the current state and input._

- _Output generation:_ yk = ℎ(sk, xk), where the output is dependent on the current state and input.

In many practical designs, the output depends only on the current state:

![Equation from source page 3](images/page-03-equation-03.png)

Consider a more specific example, which we will call the StatefulCircuit:

![Equation from source page 3](images/page-03-equation-04.png)

Table 2 compares

- A combinational circuit called _StatelessCircuit (which has no memory) that behaves like the function_
f(x) = $x^2$ . Its output is only dependent on the input x; notice that input 1 has output 1 at times 0 and
3.

- The sequential circuit called StatefulCircuit (which has memory). Its output is dependent on the state;
notice that input 1 has output 1 at time 0, but output 49 at time 3.

**Table 2. Combinational and sequential circuit comparison.**

![Table with mathematical notation from source page 3](images/page-03-table-01.png)

{{< spoiler text="Original PDF page 3" >}}

[![Original Lab 3, page 3, including all figures and original layout](source-pages/page-03.webp)](source-pages/page-03.webp)

{{< /spoiler >}}

<!-- Source page 4 -->

| Time $k$ | Input $x_k$ | StatelessCircuit output $f(x_k)$ | StatefulCircuit output $y_k$ | State $s_k$ | Next state $s_{k+1}$ |
| --- | --- | --- | --- | --- | --- |
| 1 | 2 | 4 | 9 | 1 | 3 |
| 2 | 3 | 9 | 36 | 3 | 6 |
| 3 | 1 | 1 | 49 | 6 | 7 |
| 4 | 2 | 4 | 81 | 7 | 9 |
| 5 | 3 | 9 | 144 | 9 | 12 |

**Task 1:**

View the following tutorial for a review of MicroPython objects:
[https://www.youtube.com/watch?v=o3d5J9AVwIA&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=63](https://www.youtube.com/watch?v=o3d5J9AVwIA&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=63)
(38 min)

**Task 2:**
Do the following tutorial
[https://www.youtube.com/watch?v=3wyCL9QK_uY&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=64](https://www.youtube.com/watch?v=3wyCL9QK_uY&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=64)
(22 min)

Earlier, we observed that MicroPython functions resemble combinational circuits—they produce outputs based
solely on current inputs, without retaining any internal state. For example, here is an implementation of the
StatelessCircuit in Table 2:

```python
def stateless(x):
    result=x*x
    return result
```

In contrast, MicroPython objects can emulate sequential circuits, because they maintain internal state across
invocations. The following class that implements the sequential circuit StatefulCircuit in Table 2:

```python
class stateful_obj:
    def __init__(self):
        self.state = 0
    def out_val(self,in_val):
        next_state = self.state + in_val
        self.state = next_state
        return next_state*next_state
```

To demonstrate that the snippets of code behave like the StatelessCircuit and StatefulCircuit, let’s run the
following:

```python
my_stateful_obj=stateful_obj()
for k in range(2):
    for i in range(1,4):
        stateless_val=stateless(i)
        stateful_val=my_stateful_obj.out_val(i)
        print('i=',i,'stateless=',stateless_val,'stateful=',stateful_val)
```

{{< spoiler text="Original PDF page 4" >}}

[![Original Lab 3, page 4, including all figures and original layout](source-pages/page-04.webp)](source-pages/page-04.webp)

{{< /spoiler >}}

<!-- Source page 5 -->

The output is

```text
i= 1 stateless= 1 stateful= 1
i= 2 stateless= 4 stateful= 9
i= 3 stateless= 9 stateful= 36
i= 1 stateless= 1 stateful= 49
i= 2 stateless= 4 stateful= 81
i= 3 stateless= 9 stateful= 144
```

which is the same as Table 2.

### 2.3 Clock

Figure 1 presents two standard configurations for synchronizing sequential circuits:

- Left configuration: The sender circuit directly supplies the clock signal to the receiver. This ensures that
both circuits operate in lockstep, with the receiver’s timing governed by the sender.

- Right configuration: Both sender and receiver are synchronized using a shared clock signal generated by
an external clock source (not shown in the figure). This setup promotes coordinated operation across
multiple components using a unified timing reference.

In both cases, synchronization is achieved through a _periodic clock signal, typically with a 50% duty cycle,_
meaning the clock is high and low for equal durations during each cycle.

![Original diagram on source page 5](images/page-05-figure-02.png)
![Original diagram on source page 5](images/page-05-figure-01.png)

**Figure 1. Two configurations of sender and receiver circuits.**

Figure 2 depicts the signals exchanged between the sender and receiver circuits over time in what is known as
a timing diagram. The clock signal periodically rises and falls. An upward transition, indicated by an upward
arrow, is termed a positive transition (conversely, a downward transition is known as a negative transition).

Figure 2 illustrates a _timing diagram, which shows how signals are exchanged between sender and receiver_
circuits over time. The diagram highlights the behavior of the clock signal. A rising edge in the clock signal,
marked by an upward arrow, is referred to as a positive transition. Conversely, a falling edge, indicated by a
downward arrow, is known as a negative transition. These transitions are critical for synchronizing operations
between circuits, especially in sequential systems where timing governs data exchange and state updates.

{{< spoiler text="Original PDF page 5" >}}

[![Original Lab 3, page 5, including all figures and original layout](source-pages/page-05.webp)](source-pages/page-05.webp)

{{< /spoiler >}}

<!-- Source page 6 -->

![Original diagram on source page 6](images/page-06-figure-01.png)

**Figure 2. Timing diagram showing the signals between sender and receiver circuits of Figure 1.**

At each positive clock edge, the receiver captures the data value transmitted by the sender. In the timing
diagram, the sequence of values latched at these rising edges is: 3, 3, 5, 5, 2, 1, 1, 1, and so on.

To ensure accurate data capture, the data signal must remain stable during the clock transition. If the signal
fluctuates—known as jitter—the receiver may latch an incorrect or ambiguous value, leading to unreliable
system behavior.

Figure 2 shows an idealized timing diagram, where positive clock transitions are instantaneous. In practice,
however, these transitions take a finite amount of time—typically around 0.05 nanoseconds (ns). Additionally,
the data signal itself requires time to settle when changing from one value to another.

Figure 3 illustrates these real-world transition delays, highlighting intervals where the data signal is in flux and
its value is undefined. During these periods, the signal does not carry a valid logical value and may be interpreted
as random or indeterminate by the receiver.

![Original diagram on source page 6](images/page-06-figure-02.png)

**Figure 3. Timing diagram.**

### 2.4 Parallel to serial conversion and vice versa

Figures 1 and 2 show how circuits transfer data between each other. At each positive clock transition, a value is
transferred from the sender to the receiver via the data connection. If the data is a 16-bit number, the data
connection must be 16 bits wide, meaning 16 parallel connections, each carrying a bit. More connections require
more pins on a computer chip, as illustrated in Figure 4, which shows example computer chips with numerous
pins. Having a higher number of pins is not ideal if the goal is to produce smaller computer chips.

{{< spoiler text="Original PDF page 6" >}}

[![Original Lab 3, page 6, including all figures and original layout](source-pages/page-06.webp)](source-pages/page-06.webp)

{{< /spoiler >}}

<!-- Source page 7 -->

![Original diagram on source page 7](images/page-07-figure-01.png) ![Original diagram on source page 7](images/page-07-figure-02.png) ![Original diagram on source page 7](images/page-07-figure-03.png)

**Figure 4. Computer chips with a lot of pins.**

The usual method to reduce pin count is by transferring data one bit at a time. For instance, to transfer a 32-bit
number, the sender transfers the 32 bits serially, or one at a time. This process is known as parallel-to-serial
transfer because it takes 32 bits of data (in parallel) and sends them one bit at a time (in series). The receiver
then inputs these bits and assembles them into the 32-bit number, a process called serial-to-parallel conversion.

As a result, instead of having 32 parallel bit connections, the computer chip only needs one. However, it also
requires a way for the sender to notify the receiver when it is about to start transmitting the 32 bits, known as
a Start signal.

Figure 5 illustrates an approach where there is an additional start connection. The connections data, start,
and clock are each 1-bit wide. The figure also includes a timing diagram demonstrating how a 32-bit number
is transferred. The Start connection (shown in red) indicates the commencement of a 32-bit transfer, while the
transferred data (shown in green) is: 00111⋯010. Notice that the number of bit connections between the
sender and receiver is now reduced to 2, excluding the clock connection, which is much smaller than 32 parallel
bit connections.

![Original diagram on source page 7](images/page-07-figure-05.png)

![Original diagram on source page 7](images/page-07-figure-04.png)

**Figure 5. Serialization of transfer data.**

Next, we will show an example of serial transfer in MicroPython code. Figure 6 illustrates how the sender and
receiver are organized. They both have 8-bit variables called stored_value. Bits are transferred between
these variables, one bit at a time, through the data connection. Each bit transfer requires the variables to shift

![Original diagram on source page 7](images/page-07-figure-06.png)

**Figure 6. An organization of the sender and receiver.**

{{< spoiler text="Original PDF page 7" >}}

[![Original Lab 3, page 7, including all figures and original layout](source-pages/page-07.webp)](source-pages/page-07.webp)

{{< /spoiler >}}

<!-- Source page 8 -->

The code has following objects and function

- sender: An object that sends 8-bit values over a data output, one bit at a time.

- Variables:

- `stored_value: 8-bit variable b7b6 … b0. It has the bits to send.`

- `start: The start bit value.`

- Methods:

- `go(value): Starts the transfer of value over data_bit() one bit at a time, starting with b7:`

- Loads value into stored_value.

- Sets start to 1.

- `data_bit(): Returns the most significant bit b7 of stored_value.`

- `start_bit():  Returns start.`

- `next_bits(): Updates the following variables to transfer the next bit in stored_value:`

- `stored_value shifts to the left by 1. It’s also AND’d with the mask 11111111 to keep`
to stored_value to 8 bits.

- `start is cleared to 0 because its in the middle of sending data.`

- `value(): Returns stored_value.`

- receiver: An object that receives 8-bit values over a data input, one bit at a time.

- Variables:

- `stored_value: Data bits that have been loaded so far.`

- `state: The number of data bits loaded so far.`

- `state = 0 means the receiver is waiting for the next 8-bit transfer.`

- `state > 0 means the receiver is in the middle of loading bits.`

- `state = 7 means the receiver is loading the last bit and is about to clear state to 0.`

- Methods:

- `input_bits(start, data): This will input the start and data bits into the receiver. The`
data bits are loaded into stored_value by shifting it to the left by one and shifting in the data
bit.

- The action of the method is as follows:

- If state = 0 and start = 0:

- `No action.`

- If (state = 0 and start = 1) or state > 0:

- Load the data bit into stored_value

- If state < 7:

- Increment state to continue loading data bits

- else if state = 7:

- Clear state to 0 because we’re loading the last data bit

- `value(): Returns stored_value.`

- `byte_to_bits(value): A function that returns the binary representation of an 8-bit value in text. This is useful`
to display the contents of stored_value.

Here is the Micropython code:

```python
def byte_to_bits(value):
    bits=''
    for i in range(8):
        if value & (1<<(7-i))==0:
            bits=bits+'0'
        else:
            bits=bits+'1'
    return bits
```

{{< spoiler text="Original PDF page 8" >}}

[![Original Lab 3, page 8, including all figures and original layout](source-pages/page-08.webp)](source-pages/page-08.webp)

{{< /spoiler >}}

<!-- Source page 9 -->

```python
class sender:
    def __init__(self):
        self.stored_value=0
        self.start=0
    def go(self,input_value):
        self.stored_value=input_value
        self.start=1
    def data_bit(self):  # Return most significant bit of the byte
        return (self.stored_value>>7) & 1
    def start_bit(self):
        return self.start & 1
    def next_bits(self):
        self.stored_value = (self.stored_value<<1)&255
        self.start=0
    def value(self):
        return self.stored_value
class receiver:
    def __init__(self):
        self.stored_value=0
        self.state=0  # State 0 means it's waiting
    def value(self):
        return self.stored_value
    def input_bits(self, start_bit, data_bit):
        if start_bit==1 and self.state==0:
            self.stored_value = self.stored_value<<1
            self.stored_value = self.stored_value | data_bit
            self.state=self.state+1
        elif self.state>0 and self.state<8:
            self.stored_value = self.stored_value<<1
            self.stored_value = self.stored_value | data_bit
            if self.state==7:
                self.state=0
            else:
                self.state=self.state+1
        else:
            self.state=0
```

The following is test code for the `bits_to_bytes function:`

```python
print(byte_to_bits(200))
```

The output will be the 8-bit binary representation of 200:

```text
11001000
```

{{< spoiler text="Original PDF page 9" >}}

[![Original Lab 3, page 9, including all figures and original layout](source-pages/page-09.webp)](source-pages/page-09.webp)

{{< /spoiler >}}

<!-- Source page 10 -->

The following is test code for the “sender” objects.

```python
s=sender()
for i in range(12):
    if i==2:
        s.go(201)
    print("i=",i, ': data',s.data_bit(),'start',s.start_bit())
    print('    Stored-bits value: [sender]',
          byte_to_bits(s.value()), s.value())
    s.next_bits()
```

The output will be

```text
i= 0 : data 0 start 0
    Stored-bits value: [sender] 00000000 0
i= 1 : data 0 start 0
    Stored-bits value: [sender] 00000000 0
i= 2 : data 1 start 1
    Stored-bits value: [sender] 11001001 201
i= 3 : data 1 start 0
    Stored-bits value: [sender] 10010010 146
i= 4 : data 0 start 0
    Stored-bits value: [sender] 00100100 36
i= 5 : data 0 start 0
    Stored-bits value: [sender] 01001000 72
i= 6 : data 1 start 0
    Stored-bits value: [sender] 10010000 144
i= 7 : data 0 start 0
    Stored-bits value: [sender] 00100000 32
i= 8 : data 0 start 0
    Stored-bits value: [sender] 01000000 64
i= 9 : data 1 start 0
    Stored-bits value: [sender] 10000000 128
i= 10 : data 0 start 0
    Stored-bits value: [sender] 00000000 0
i= 11 : data 0 start 0
    Stored-bits value: [sender] 00000000 0
```

The following is test code of the “sender” and “receiver” objects:

```python
s=sender()
r=receiver()
for i in range(12):
    if i==2:
        s.go(201)
    print("i=",i, ': data',s.data_bit(),'start',s.start_bit())
    print('    Stored-bits value: [sender]',
          byte_to_bits(s.value()), s.value(),
          '[receiver]',
          byte_to_bits(r.value()),r.value())
    r.input_bits(s.start_bit(),s.data_bit())
    s.next_bits()
```

{{< spoiler text="Original PDF page 10" >}}

[![Original Lab 3, page 10, including all figures and original layout](source-pages/page-10.webp)](source-pages/page-10.webp)

{{< /spoiler >}}

<!-- Source page 11 -->

The output below displays the data exchange between the sender and receiver. Highlighted in yellow are the
specific data bytes actively transferred from the sender to the receiver during each clock cycle.

```text
i= 0 : data 0 start 0
    Stored-bits value: [sender] 00000000 0 [receiver] 00000000 0
i= 1 : data 0 start 0
    Stored-bits value: [sender] 00000000 0 [receiver] 00000000 0
i= 2 : data 1 start 1
    Stored-bits value: [sender] 11001001 201 [receiver] 00000000 0
i= 3 : data 1 start 0
    Stored-bits value: [sender] 10010010 146 [receiver] 00000001 1
i= 4 : data 0 start 0
    Stored-bits value: [sender] 00100100 36 [receiver] 00000011 3
i= 5 : data 0 start 0
    Stored-bits value: [sender] 01001000 72 [receiver] 00000110 6
i= 6 : data 1 start 0
    Stored-bits value: [sender] 10010000 144 [receiver] 00001100 12
i= 7 : data 0 start 0
    Stored-bits value: [sender] 00100000 32 [receiver] 00011001 25
i= 8 : data 0 start 0
    Stored-bits value: [sender] 01000000 64 [receiver] 00110010 50
i= 9 : data 1 start 0
    Stored-bits value: [sender] 10000000 128 [receiver] 01100100 100
i= 10 : data 0 start 0
    Stored-bits value: [sender] 00000000 0 [receiver] 11001001 201
i= 11 : data 0 start 0
    Stored-bits value: [sender] 00000000 0 [receiver] 11001001 201
```

![Highlighted source output on page 11](images/page-11-annotated-code-01.png)

![Highlighted source output on page 11](images/page-11-annotated-code-02.png)

## 3 Push Buttons and Pull Up Resistors

Push buttons and pull-up resistors are commonly used to facilitate data input and output between a computer
and external hardware. We will explain how each component functions and how they work together to ensure
reliable signal transmission

**Task 3: Go through the following tutorials**
Buttons and Pull Up Resistors in Micropython
[https://www.youtube.com/watch?v=OkaUMOH6CSI&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=17](https://www.youtube.com/watch?v=OkaUMOH6CSI&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=17)
(18 min)
Push button control of LEDs in Micropython
[https://www.youtube.com/watch?v=oztHWvrhKNk&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=18](https://www.youtube.com/watch?v=oztHWvrhKNk&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=18)
(20 min)

The next tutorial by Paul McWhorter can be skipped:
Push Button Control of RGB LED in Micropython
[https://www.youtube.com/watch?v=3CiBd7sW5KE&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=19](https://www.youtube.com/watch?v=3CiBd7sW5KE&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=19)
(43 min)

The Raspberry Pi Pico RP2040 includes built-in internal pull-up resistors, typically ranging from 50 kΩ to 80 kΩ.
These simplify circuit design by eliminating the need for external resistors in many input configurations.

{{< spoiler text="Original PDF page 11" >}}

[![Original Lab 3, page 11, including all figures and original layout](source-pages/page-11.webp)](source-pages/page-11.webp)

{{< /spoiler >}}

<!-- Source page 12 -->

When reading input from a button switch, care must be taken to account for signal instability. As shown in Figure
7, pressing the button (switch S1) produces noticeable signal _bounce (or instability) —rapid fluctuations_
between high and low states—before settling. This behavior can lead to unreliable readings if not properly
managed.

![Original diagram on source page 12](images/page-12-figure-01.png)

**[Figure 7. Bounce from a switch.](https://www.nuvation.com/resources/article/switch-debouncing-electronic-product-designs)**

Switch bounce occurs when a mechanical button fails to make a clean electrical contact during actuation. As
the metal contacts inside the switch collide, they can momentarily separate and reconnect—similar to how a
basketball bounces before settling. These rapid fluctuations, though brief (typically under 1 millisecond), are
easily detected by sensitive microcontrollers like the Raspberry Pi Pico.

In the signal diagram in Figure 7, grid lines are spaced at 0.1 ms (100 μs) intervals. The bounce duration is
approximately 0.15 ms, as shown by the unstable signal following the button press.

To mitigate this, the Raspberry Pi Pico can sample the input signal at intervals longer than the bounce duration.
For example, sampling every 0.2 ms (as shown in red in the figure) yields the sequence:

1, 1, 0, 0, 0

This sequence reflects a clean transition without bounce artifacts.

This technique is known as debouncing—a method for filtering out transient noise caused by mechanical contact
instability. For additional approaches to switch debouncing, including hardware and software strategies, you
can explore Nuvation Engineering’s guide on electronic product design:
[https://www.nuvation.com/resources/article/switch-debouncing-electronic-product-designs](https://www.nuvation.com/resources/article/switch-debouncing-electronic-product-designs)

### 3.1 Logic probes

_Logic probes are essential tools for diagnosing and verifying digital circuits. They allow you to quickly determine_
whether a specific connection carries a high voltage (3.3v) or low voltage (ground), making them especially
useful when assembling or troubleshooting circuits on a breadboard.

{{< spoiler text="Original PDF page 12" >}}

[![Original Lab 3, page 12, including all figures and original layout](source-pages/page-12.webp)](source-pages/page-12.webp)

{{< /spoiler >}}

<!-- Source page 13 -->

Figure 8 shows two basic logic probe configurations:

- The left probe detects a low voltage level, indicated by a green LED.

- The right probe detects a high voltage level, indicated by a red LED.

These visual indicators provide immediate feedback, helping confirm signal integrity and proper wiring during

![Original diagram on source page 13](images/page-13-figure-01.png)

**Figure 8. Two logic probes: the left probe indicates low voltage, and the right probe indicates high voltage.**

[Video demonstration: https://youtube.com/shorts/bnyNhq1KFWY?feature=share](https://youtube.com/shorts/bnyNhq1KFWY?feature=share)

## 4 DHT11 Temperature and Humidity Sensor

We introduce the DHT11 sensor (see Figure 9), a compact and practical device for measuring both humidity and
temperature. It interfaces with the Pico W microcontroller through a combination of parallel-to-serial and serial-to-parallel data transfer mechanisms.

![Original diagram on source page 13](images/page-13-figure-02.png)

**Figure 9. DHT11 humidity and temperature sensor device.**

Do Task 4 to understand how to use this device.

**Task 4: Do the following tutorial.**
Use the DHT11 Temperature and Humidity Sensor in Micropython
[https://www.youtube.com/watch?v=KYEidJFYPto&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=20 (21](https://www.youtube.com/watch?v=KYEidJFYPto&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=20)
min)

The DHT11 interacts with the Pico W using an interface. The interface specifies

{{< spoiler text="Original PDF page 13" >}}

[![Original Lab 3, page 13, including all figures and original layout](source-pages/page-13.webp)](source-pages/page-13.webp)

{{< /spoiler >}}

<!-- Source page 14 -->

- How to connect electrically and mechanically

- How to transfer data.

Here’s a link to the English version of the documentation. Look it over. We will discuss it in detail later.
[https://www.mouser.com/datasheet/2/758/DHT11-Technical-Data-Sheet-Translated-Version-1143054.pdf](https://www.mouser.com/datasheet/2/758/DHT11-Technical-Data-Sheet-Translated-Version-1143054.pdf)

### 4.1 DHT11 Hardware

The DHT11 is shown in Figure 10, and the following table is a description of its pins. In the figure, the “MCU” is
short for micro-controller unit, which in our case is the Pico W.

| Pin | Name | Description |
| --- | --- | --- |
| 1 | Power (VCC) |  |
| 2 | Data | • Transfers data bits from the MCU (MicroController Unit) to the DHT11 and<br>vice versa. In our case, the MCU is the Pico W.<br>• This connection is known as half duplex because bits can be sent in one<br>direction or the other but not both at the same time. (A full duplex<br>connection can send bits in both directions at the same time.) |
| 3 | Unused (unconnected) |  |
| 4 | Ground (GND) |  |

![Original diagram on source page 14](images/page-14-figure-02.png) ![Original diagram on source page 14](images/page-14-figure-01.png)

**Figure 10. DHT11.**

To implement the Data connection, the MCU and DHT11 use the Open Drain circuit configuration. Open drain
refers to a transistor as shown in Figure 11 (on the left) which has three ports: gate, drain, and source. The
transistor can be used as an electronic switch, where

- The source and drain ports are closed (connected or closed), if the input is 1

- The source and drain ports are open (disconnected or open), if the input is 0.

![Original diagram on source page 14](images/page-14-figure-04.png)

![Original diagram on source page 14](images/page-14-figure-03.png)

**Figure 11. Transistor circuit symbol and a transistor with a pullup resistor.**

{{< spoiler text="Original PDF page 14" >}}

[![Original Lab 3, page 14, including all figures and original layout](source-pages/page-14.webp)](source-pages/page-14.webp)

{{< /spoiler >}}

<!-- Source page 15 -->

Figure 11 (on the right) has a circuit configuration that has a pull up resistor:

- If Input = 0 then the Output is pulled up to 1.

- If Input = 1 then the Output is pulled down to 0.

Figure 12 shows multiple transistors connected to each other to form a single output with multiple inputs. This
is known as the open drain configuration:

- If all the inputs are 0 then the Output is 1 (VCC) because all the transistors are open, and the output is
only connected to the pullup resistors.

- If at least one input is 1 then the Output is 0 (GND) because at least one transistor is closed.

![Original diagram on source page 15](images/page-15-figure-01.png)

**Figure 12. Open Drain.**

The output of the DT11 has an open drain configuration. A Pico W pin can configure as open drain, e.g.:

```python
from machine import Pin
pin = Pin(15, Pin.OPEN_DRAIN)
```

The configurations are internal to the DT11 and Pico W.

The transistor shown in Figure 11 is the field effect transistor (FET). Another of transistor is the bipolar junction
_transistor (BJT). The three ports of a BJT are called base, collector, and emitter. Sometimes a BJT is used instead_
of an FET, and then the output is called open collector rather than open drain.

Figure 13 illustrates a half-duplex data connection between the Pico W and the DHT11 sensor. In a half-duplex
setup, data transmission occurs in only one direction at a time—either sending or receiving, but not
simultaneously. Both the Pico W and the DHT11 use a shared Data pin that alternates between input and output
modes depending on the phase of communication.

| Connection type | Description |
| --- | --- |
| Output | • Open drain circuit |
| Input | • The input has a digital buffer component, which is shown as a triangle. The digital buffer will<br>output the value on its input. Therefore, if its input is 0 then its output is 0, and if its input is 1<br>then its output is 1.<br>• Digital buffers draw negligible input electrical current, so it isolates the electrical current of the<br>Data connection from the internal Pico W and DHT11 circuits. The isolation helps to keep all<br>the circuits working even when connecting an arbitrary number of them together. |

{{< spoiler text="Original PDF page 15" >}}

[![Original Lab 3, page 15, including all figures and original layout](source-pages/page-15.webp)](source-pages/page-15.webp)

{{< /spoiler >}}

<!-- Source page 16 -->

![Original diagram on source page 16](images/page-16-figure-01.png)

**Figure 13. Half duplex Data connection with the Pico W and DHT11.**

Why are open-drain outputs essential for half-duplex communication? Consider a hypothetical scenario where
both the Pico W and the DHT11 use ordinary outputs connected directly to each other. If both devices normally
drive the Data line low (logic 0), and the Pico W suddenly switches its output to high (logic 1) while the DHT11
continues driving low, a direct conflict occurs—creating a short circuit between high and low outputs. This
results in excessive current flow, which can damage one or both devices. Open-drain outputs prevent this by
allowing devices to pull the line low actively but only release it to float high, avoiding simultaneous high/low
drive conditions.

### 4.2 DHT11 Signal Protocol

The DHT11 sensor continuously monitors temperature and humidity. When prompted by the microcontroller
(MCU), it transmits the measured values as a stream of bits over a single Data line. This Data line is the sole
connection between the DHT11 and the MCU—there is no separate clock signal. Instead, binary values are
encoded using timing: short and long pulses represent logical 0s and 1s, respectively, as we’ll examine in detail.

The protocol that the MCU and DHT11 follow is

- The MCU initiates the interaction by sending a “start” signal.

- The DHT11, upon sensing the “start” signal then sends bits to the MCU, which are the following 8-bit
numbers:

- Integral RH (humidity) data: This is the humidity value, which ranges from 0 to 100.
- Decimal RH data: This value is used by DHT22 sensor, not the DHT11 sensor, so we can ignore
it.

- Integral T (temperature) data: This is the temperature value in Celsius
- Decimal T data: This value is used by DHT22 sensor, not the DHT11 sensor, so we can ignore it.
- _Checksum, which will be explained later_

The bits of an 8-bit number are sent with the most significant bits first. For example, to transfer the 8-bit number
11100010, the bits are sent in the following order 1, 1, 1, 0, 0, 0, 1, 0.

The checksum is sum of the four 8-bit values:

{{< spoiler text="Original PDF page 16" >}}

[![Original Lab 3, page 16, including all figures and original layout](source-pages/page-16.webp)](source-pages/page-16.webp)

{{< /spoiler >}}

<!-- Source page 17 -->

- Integral RH data – Integer value

- Decimal RH data – Decimal value with a decimal point

- Integral T data – Integer value

- Decimal T data – Decimal value with a decimal point

Adding these values may lead to a 9 or 10-bit sum. The checksum is the least significant 8 bits, i.e., the ninth
and tenth bit are truncated. For example, suppose the four numbers are 123 + 56 + 166 + 4 = 349. The binary
representation of 349 is 101011101, a 9-bit value. After truncating the ninth bit, we have the checksum
01011101, which is 93.

The check sum is used to detect errors. If the four 8-bit numbers do not sum to the checksum, then there is an
error, e.g., if the checksum were 91 rather than 93 then there is an error.

Figure 14 shows the overall communication between the MCU and DHT11:

- The MCU commences the communication by pulling down the Data connection for at least 18 ms. Then
it releases the Data connection and waits for the DHT11’s response.

- The DHT11 pulls down the Data connection for at least 80 μs. This acknowledges that the DHT11 will
commence sending the five 8-bit numbers.

- The DHT11 sends the bits of the 8-bit numbers serially over the Data connection as a sequence of short
and long pulses:

- a short pulse of 26-28 μs for “0”
- a long pulse of 70 μs for “1”.

The pulses are separated by 50 μs.

![Original diagram on source page 17](images/page-17-figure-01.png)

**Figure 14. Overall communication between the MCU and DHT11.**

The MCU and DHT11 have internal clocks that are used to measure the length of each pulse. The clocks don’t
have to be very accurate because the pulse widths are quite different: 26-28 μs for “0”, and 70 μs for “1”. Thus,
if the pulse is shorter than 50 μs then it’s a 0, and if it’s longer then it’s a 1. Note that the clock rates can be off
by 10% and the communication will still work. By transmitting data this way, no common clock signal is needed,
and there is one less pin.

{{< spoiler text="Original PDF page 17" >}}

[![Original Lab 3, page 17, including all figures and original layout](source-pages/page-17.webp)](source-pages/page-17.webp)

{{< /spoiler >}}

<!-- Source page 18 -->

Figure 15 shows how communication starts:

- MCU pulls down the Data connection for at least 18 ms

- MCU releases the Data connection and waits 20-40 μs for a reply from the DHT11.

- DHT11 replies by pulling down the Data connection for 80 μs.

- DHT11 releases the Data connection and waits 80 μs for the MCU to start transmitting.

Subsequently, the MCU transmits 40 bits as short and long pulses separated by 50 μs. The pulses are at high
voltage which are separated by 50 μs of 0 voltage. The transmission of 0 and 1 bits are shown in Figures 16 and
17, respectively.

![Original diagram on source page 18](images/page-18-figure-01.png)

**Figure 15. MCU commences the communication.**

![Original diagram on source page 18](images/page-18-figure-02.png)

**Figure 16. DHT11 sends bit 0.**

{{< spoiler text="Original PDF page 18" >}}

[![Original Lab 3, page 18, including all figures and original layout](source-pages/page-18.webp)](source-pages/page-18.webp)

{{< /spoiler >}}

<!-- Source page 19 -->

![Original diagram on source page 19](images/page-19-figure-01.png)

**Figure 17. DHT11 sends bit 1.**

### 4.3 Bit Banging for the Raspberry Pi Pico

_Bit banging or bit bashing refers to a method that uses software to transmit or receive data in place of dedicated_
hardware. In the case of MCUs such as the Pico W, bit banging drives the GPIO pins. An example of bit banging
for the DHT11 for Raspberry Pi can be found in

[https://docs.circuitpython.org/projects/dht/en/latest/_modules/adafruit_dht.html](https://docs.circuitpython.org/projects/dht/en/latest/_modules/adafruit_dht.html)

The example is in CircuitPython rather than MicroPython, you can’t just cut and paste it for use in the Pico W.
Nonetheless, it’s useful to examine this production-level code. Production-level code refers to software that is
written, tested, and maintained to meet the standards required for deployment in real-world environments—
where reliability, performance, and maintainability are critical. It’s the difference between a quick prototype
and something people depend on every day.

We will describe the general idea of the code rather than understanding the exact details. The code begins with
the following:

```python
import array
import time
from os import uname
from digitalio import DigitalInOut, Pull, Direction
_USE_PULSEIO = False
try:
    from pulseio import PulseIn
    _USE_PULSEIO = True
except (ImportError, NotImplementedError):
            pass  # This is OK, we'll try to bitbang it
try:
    # Used only for typing
    from typing import Union
    from microcontroller import Pin
except ImportError:
    pass
```

{{< spoiler text="Original PDF page 19" >}}

[![Original Lab 3, page 19, including all figures and original layout](source-pages/page-19.webp)](source-pages/page-19.webp)

{{< /spoiler >}}

<!-- Source page 20 -->

It uses try-except statements to check the availability of libraries `pulseio`, `typing`, and `microcontroller`.

The library `digitalio` is used to control GPIO pins. It can cause the pin to be in one of the following
configurations:

- Input only, output only, or input and output

- Pullup or pulldown, which means that the pin is connected to an internal pullup or pulldown resistor.

[For your convenience, here is a review of try-except statements: https://pythonbasics.org/try-except/](https://pythonbasics.org/try-except/)

The code also sets variable __USE_PULSEIO to True if pulseio is available, and False otherwise.

Next is a class that is the interface with DHT, either DHT11 or DHT22.

```python
class DHTBase:
    __hiLevel = 51
    def __init__(
        self,
        dht11: bool,         # Is the device DHT11 rather than DHT22?
        pin: Pin,
        trig_wait: int,      # Length of time to hold trigger in Low state (microseconds)
        use_pulseio: bool,   # False forces bit banging; True uses the pulseio library
        *,
        max_pulses: int = 81
    ):
        self._dht11 = dht11
        self._pin = pin
        self._trig_wait = trig_wait
        self._max_pulses = max_pulses
        self._last_called = 0
        self._humidity = None
        self._temperature = None
        self._use_pulseio = use_pulseio
        if "Linux" not in uname() and not self._use_pulseio:
            raise ValueError("Bitbanging is not supported when using CircuitPython.")
        # We don't use a context because linux-based systems are sluggish
        # and we're better off having a running process
        if self._use_pulseio:   # Use the pulseio library
            self.pulse_in = PulseIn(self._pin, maxlen=self._max_pulses, idle_state=True)
            self.pulse_in.pause()
```

The class has the following functions:

- `_get_pulses_bitbang(self) -> array.array:`

- The function requests the DHT11 to send data. As shown in Figure 12, it does this by pulling the Data
channel down for prescribed time given by the input _trig_wait, which is 18 ms.

- Then the function monitors the Data channel for transitions, i.e., it looks at the GPIO pin connected to
the DHT11 for positive transitions (low-to-high) or negative transitions (high-to-low). If it detects a
transition, it records the time it occurred and stores it in array called transitions.

- `monotonic() is a function (part of the time library) that returns the elapsed time in seconds`
(including fractions). The following is a link to its description.

[https://docs.python.org/3/library/time.html#time.monotonic](https://docs.python.org/3/library/time.html#time.monotonic)

{{< spoiler text="Original PDF page 20" >}}

[![Original Lab 3, page 20, including all figures and original layout](source-pages/page-20.webp)](source-pages/page-20.webp)

{{< /spoiler >}}

<!-- Source page 21 -->

- The function converts the “transitions” values into a sequence of period lengths, where a period occurs
between consecutive transitions.  For example, suppose transitions occur at time values 0.02, 0.03,
0.07, 0.09. Then the pulse lengths between consecutive transitions will be 0.01, 0.04, and 0.02. The
pulse lengths are returned in an array pulses.

- `_pulses_to_binary(self, pulses: array.array, start: int, stop: int) -> int:`

- The function inputs the pulses array from _get_pulses_bitbang(self) and returns an 8-bit
integer.

- `pulses` is a list of period lengths between consecutive transitions. The pulses for the 8 bits of data starts at index `start` and ends at index `stop`.

- The period lengths are for alternating periods of high and low values on the Data channel, where

- A high value represents a data bit, where a short period is 0, and a long period is a 1.

- A low value is used to space the bits from each other.

- measure(self) -> None:

- This function will return the temperature in Celsius and humidity value, from 0 to 100.

The rest of the python code shown below has been modified:

- Error checking has been crossed out or deleted

- Code related to DHT22 has been crossed out or deleted.

- New code and comments are added in red.

The functions use the Python’s `array.array` class. It’s an array data structure that will store a uniform data
type, such as an unsigned short int (which is a 16-bit integer) or an unsigned char byte. The data type is
[encoded by a “type code”, which is explained in the link https://docs.python.org/3/library/array.html](https://docs.python.org/3/library/array.html)

[The functions also have “annotations”: https://www.programiz.com/python-programming/property](https://www.programiz.com/python-programming/property)

```python
    def _get_pulses_bitbang(self) -> array.array:  # The annotations '-' say that the function
                                                   # returns an array.array object
        """_get_pulses implements the communication protcol for
        DHT11 and DHT22 type devices.  It sends a start signal
        of a specific length and listens and measures the
        return signal lengths.
        return pulses (array.array uint16) contains alternating high and low
        transition times starting with a low transition time.  Normally
        pulses will have 81 elements for the DHT11/22 type devices.
        """
        pulses = array.array("H")  # Type code 'H' is for a 16-bit unsigned integer.
        with DigitalInOut(self._pin) as dhtpin:  # dhtpin is the Data channel
            # we will bitbang if no pulsein capability
            transitions = []  # Stores all the timestamps of transitions
            # Signal by setting pin high, then low, and releasing
          # The MCU will now request the DHT11 to send the Humdity and Temperature values
            dhtpin.direction = Direction.OUTPUT
            dhtpin.value = True
            time.sleep(0.1)
            dhtpin.value = False
            # Using the time to pull-down the line according to DHT Model
            time.sleep(self._trig_wait / 1000000)
            timestamp = time.monotonic()  # take timestamp
            dhtval = True  # start with dht pin true because its pulled up
                    # dhtval is the last DHT11 pin value
```

{{< spoiler text="Original PDF page 21" >}}

[![Original Lab 3, page 21, including all figures and original layout](source-pages/page-21.webp)](source-pages/page-21.webp)

{{< /spoiler >}}

<!-- Source page 22 -->

```python
            dhtpin.direction = Direction.INPUT  # Wait for response from DHT11
            try:   # Set the dhtpin to have a pull up resistor
                dhtpin.pull = Pull.UP
            # Catch the NotImplementedError raised because
            # blinka.microcontroller.generic_linux.libgpiod_pin does not support
            # internal pull resistors.
            except NotImplementedError:
                dhtpin.pull = None
          # Wait for transitions on the Data channel, and record the time stamps
            while time.monotonic() - timestamp < 0.25:
                if dhtval != dhtpin.value:  # The Data channel changed value,
                                          # so there is a transition
                    dhtval = not dhtval  # we toggled   Update the dhtval
                    transitions.append(time.monotonic())  # save the timestamp
            # convert transtions to microsecond delta pulses:
            # use last 81 pulses
            transition_start = max(1, len(transitions) - self._max_pulses)
            for i in range(transition_start, len(transitions)):
                pulses_micro_sec = int(1000000 * (transitions[i] - transitions[i - 1]))
                pulses.append(min(pulses_micro_sec, 65535))
        return pulses
    def _pulses_to_binary(self, pulses: array.array, start: int, stop: int) -> int:
        """Takes pulses, a list of transition times, and converts
        them to a 1's or 0's.  The pulses array contains the transition times.
        pulses starts with a low transition time followed by a high transistion time.
        then a low followed by a high and so on.  The low transition times are
        ignored.  Only the high transition times are used.  If the high
        transition time is greater than __hiLevel, that counts as a bit=1, if the
        high transition time is less that __hiLevel, that counts as a bit=0.
        start is the starting index in pulses to start converting
        stop is the index to convert upto but not including
        Returns an integer containing the converted 1 and 0 bits
        The annotations say that 'pulses' is an array.array, 'start' is an int, and
        'stop' is an int.  It also says that it returns (->) an int.
        """
        binary = 0
        hi_sig = False  # This is used to ignore the low valued pulses
        for bit_inx in range(start, stop):
            if hi_sig:               # Only consider high valued pulses
                bit = 0
                if pulses[bit_inx] > self.__hiLevel:  # A long pulse has length greater than hiLevel
                    bit = 1
                binary = binary << 1 | bit  # Insert bit into "binary"
            hi_sig = not hi_sig      # Toggle to keep track of high valued pulses
        return binary
    def measure(self) -> None:
        """measure runs the communications to the DHT11/22 type device.
        if successful, the class properties temperature and humidity will
        return the reading returned from the device.
```

{{< spoiler text="Original PDF page 22" >}}

[![Original Lab 3, page 22, including all figures and original layout](source-pages/page-22.webp)](source-pages/page-22.webp)

{{< /spoiler >}}

<!-- Source page 23 -->

Annotated source listing, continued from the preceding page. The images below retain crossed-out lines and additions.

```text
        Raises RuntimeError exception for checksum failure and for insufficient
        data returned from the device (try again)
        """
        delay_between_readings = 2  # 2 seconds per read according to datasheet
        # Initiate new reading if this is the first call or if sufficient delay
        # If delay not sufficient - return previous reading.
        # This allows back to back access for temperature and humidity for same reading
        if (
            self._last_called == 0
            or (time.monotonic() - self._last_called) > delay_between_readings
        ):
            self._last_called = time.monotonic()
            new_temperature = 0
            new_humidity = 0
            if self._use_pulseio:
                pulses = self._get_pulses_pulseio()
            else:
                pulses = self._get_pulses_bitbang()
            # print(len(pulses), "pulses:", [x for x in pulses])
            pulses = self._get_pulses_bitbang()  # Request the DHT11 for measurement,
                                                 # and record pulse lengths
            if len(pulses) < 10:
                # Probably a connection issue!
                raise RuntimeError("DHT sensor not found, check wiring")
            if len(pulses) < 80:
                # We got *some* data just not 81 bits
                raise RuntimeError("A full buffer was not returned. Try again.")
            buf = array.array("B")   # Get the 5 bytes and store them in "buf"
                                     # The type code "B" means an 'unsigned char', which is basically
                                     # an 8-bit (1-byte) integer
            for byte_start in range(0, 80, 16):
                buf.append(self._pulses_to_binary(pulses, byte_start, byte_start + 16))
            if self._dht11:
                # humidity is 1 byte
                new_humidity = buf[0]
                # temperature is 1 byte
                new_temperature = buf[2]
            else:
                # humidity is 2 bytes
                new_humidity = ((buf[0] << 8) | buf[1]) / 10
                # temperature is 2 bytes
                # MSB is sign, bits 0-14 are magnitude)
                new_temperature = (((buf[2] & 0x7F) << 8) | buf[3]) / 10
                # set sign
                if buf[2] & 0x80:
                    new_temperature = -new_temperature
            # calc checksum
            chk_sum = 0
            for b in buf[0:4]:
                chk_sum += b
            # checksum is the last byte
            if chk_sum & 0xFF != buf[4]:
                # check sum failed to validate
                raise RuntimeError("Checksum did not validate. Try again.")
            if new_humidity < 0 or new_humidity > 100:
```

![Original source annotation on page 23](images/page-23-annotated-code-01.png)

![Original source annotation on page 23](images/page-23-figure-01.png)

![Original source annotation on page 23](images/page-23-annotated-code-02.png)

![Original source annotation on page 23](images/page-23-annotated-code-03.png)

![Original source annotation on page 23](images/page-23-figure-02.png)

{{< spoiler text="Original PDF page 23" >}}

[![Original Lab 3, page 23, including all figures and original layout](source-pages/page-23.webp)](source-pages/page-23.webp)

{{< /spoiler >}}

<!-- Source page 24 -->

Annotated source listing, continued.

```text
                # We received unplausible data
                raise RuntimeError("Received unplausible data. Try again.")
            self._temperature = new_temperature
            self._humidity = new_humidity
    @property
    def temperature(self) -> Union[int, float, None]:
        """temperature current reading.  It makes sure a reading is available
        Raises RuntimeError exception for checksum failure and for insufficient
        data returned from the device (try again)
        """
        self.measure()   # Take a measurement from the DHT11
        return self._temperature
    @property
    def humidity(self) -> Union[int, float, None]:
        """humidity current reading. It makes sure a reading is available
        Raises RuntimeError exception for checksum failure and for insufficient
        data returned from the device (try again)
        """
        self.measure()   # Take a measurement from the DHT11
        return self._humidity
```

![Original source annotation on page 24](images/page-24-annotated-code-01.png)

#### 4.4.1  ChatGPT version of bit banging

Appendix A for bit banging code for the DHT11 generated by ChatGPT.  It doesn’t work. It shows that ChatGPT
is an engineering tool that can make mistakes.

**Task 5: Binary Simon Game**

In this final and most substantial part of the lab, you'll implement a version of the classic electronic game Simon.
While this task is unrelated to the previous sections, it’s placed at the end of the document due to its complexity
and scope.

What Is Simon? The original Simon Says is a well-known children’s game. If you're unfamiliar with the game,
[Let's Play Simon Says | Follow Along Game for Kids offers a fun and interactive introduction to the basic rules.](https://www.youtube.com/watch?v=QRVTPFfOwcM)

In 1978, an electronic version of the game called Simon was released—a memory-based game featuring four
colored buttons: yellow, red, blue, and green.

![Original diagram on source page 24](images/page-24-figure-01.png)

Players must repeat increasingly complex sequences of button presses, testing their recall and attention. You
[can learn more about its history and design on Wikipedia’s Simon (game) page.](https://en.wikipedia.org/wiki/Simon_(game))

{{< spoiler text="Original PDF page 24" >}}

[![Original Lab 3, page 24, including all figures and original layout](source-pages/page-24.webp)](source-pages/page-24.webp)

{{< /spoiler >}}

<!-- Source page 25 -->

When the game begins, it randomly generates a fixed-length sequence of colors—typically eight. For example:

yellow, green, yellow, red, blue, green, blue, blue

The single player must guess the sequence. The game reveals the sequence as follows.

- It starts by displaying just the first color (yellow), then waits for the player to press the corresponding
button. If the player presses the wrong button, the game ends. Otherwise, it continues.

- It displays the first two colors in succession (yellow, green), then waits for the player to repeat the colors
in order. If the player presses the wrong button, the game ends. Otherwise, it continues.

- It displays the first three colors in succession (yellow, green, yellow), then waits for the player to repeat
the colors in order. If the player presses the wrong button, the game ends. Otherwise, it continues.

- This continues, with the sequence growing one color at a time. The player wins by successfully
reproducing the entire sequence.

[To see this in action, How To Play The Simon Game offers a quick tutorial with visual examples of gameplay](https://www.youtube.com/watch?v=PK7zc28IGPc)
progression and player interaction.

Task 5 is to build a simplified version of the classic Simon game, we will call Binary Simon. While the original
game uses four colored buttons, Binary Simon reduces the challenge to just two buttons: left and right buttons.
Each button has a red LED.

In the Binary Simon game,

- The player starts by pressing any button.

- The game chooses a random 8-bit integer value.

- The game proceeds as the Simon Game. It reveals the random 8-bit value bit-by-bit using the LEDs, and
the player must correctly follow the pattern by pressing the buttons.

- If the player wins then the LEDs alternate being on and off three times.

- If the player loses then the LEDs go on and off together three times.

This simplified game makes it ideal for beginner-level embedded systems work. An implementation is
demonstrated in the following video:

[https://youtube.com/shorts/oFEdHNezpfs?feature=share](https://youtube.com/shorts/oFEdHNezpfs?feature=share)

We will build the Binary Simon game using incremental development, which is the process of constructing a
system piece by piece. You start with a _minimal, functional core—something simple that works and can be_
tested. Then, you add new features or capabilities gradually, validating each addition before moving on. This
approach ensures that:

- Each stage is testable and verifiable

- Errors are caught early

- The system evolves in a controlled and predictable way

{{< spoiler text="Original PDF page 25" >}}

[![Original Lab 3, page 25, including all figures and original layout](source-pages/page-25.webp)](source-pages/page-25.webp)

{{< /spoiler >}}

<!-- Source page 26 -->

Note that it takes some thought to design the incremental development stages, where each of the stages can
be tested.

For this Task 5, the stages will be subtasks.

**Subtask 5.1. Implement alternately blinking LEDs**

Hardware:

- Two red LEDs

- Two 220 Ω resistors

- Raspberry Pi Pico W

Two GPIO pins are used:

| GPIO | Physical Pin | Description |
| --- | --- | --- |
| GPIO15 | 20 | Left LED |
| GPIO14 | 19 | Right LED |

Do the following:

- Attach the VCC and GND of the Pico W board to the VCC and ground rails of the breadboard. Use the
colors to keep things organized. For example, choose Red to be VCC and Blue to be GND.

- Attach the LEDs with their 220 Ω resistors to the VCC and GND rails to verify that they work.

- Attach the LEDs to the GPIO14 and GPIO15, which should be Pin.OUT.

- Open Thonny then write test code to check that the LEDs are attached and working.

Delete your test code.

Type the following program into Thonny, which will cause the left and right LEDs to blink alternately 3 times.
Type the code rather than copy and paste so you can understand how it works.

```python
from machine import Pin
from time import sleep
leftLED=Pin(15,Pin.OUT)
rightLED=Pin(14,Pin.OUT)
# Player wins:  LEDs blink alternately
def blink_win(left,right,delay_sec,cycles):
    left.value(0)  # Initialize both LEDs to off
    right.value(0)
    for i in range(2*cycles):  # Blink the LEDs alternately for number of cycles
        if i%2==0:
            left.value(1)
            right.value(0)
        else:
            left.value(0)
            right.value(1)
        sleep(delay_sec)
    left.value(0)  # Turn both LEDs off
```

{{< spoiler text="Original PDF page 26" >}}

[![Original Lab 3, page 26, including all figures and original layout](source-pages/page-26.webp)](source-pages/page-26.webp)

{{< /spoiler >}}

<!-- Source page 27 -->

```python
    right.value(0)
    print("Win")  # Used in debugging
leftLED=Pin(15,Pin.OUT)
rightLED=Pin(14,Pin.OUT)
# The next statement will cause the left and right LEDs to blink alternately for
# 3 cycles, where each transition takes 0.2 seconds.  The total time will be
# 3 x 0.2 sec = 0.6 sec
blink_win(leftLED,rightLED,0.2,3)
```

**Subtask 5.2. Implement blinking LEDs simultaneously**

Delete the following statements from the code in Subtask 5.1 shown in green:

```python
# The next statement will cause the left and right LEDs to blink alternately for
# 3 cycles, where each transition takes 0.2 seconds.  The total time will be
# 3 x 0.2 sec = 0.6 sec
blink_win(leftLED,rightLED,0.2,3)
```

Add the following code into Thonny, which will cause the left and right LEDs to blink simultaneously 3 times.

```python
# Player lost:  LEDs blink at the same time
def blink_lose(left,right,delay_sec,cycles):
    left.value(0)  # Initialize both LEDs to off
    right.value(0)
    for i in range(2*cycles):  # Blink the LEDs together for number of cycles
        if i%2==0:
            left.value(1)
            right.value(1)
        else:
            left.value(0)
            right.value(0)
        sleep(delay_sec)
    left.value(0)   # Turn both LEDs off
    right.value(0)
    print("Lose")
blink_lose(leftLED,rightLED,0.2,3)
```

**Subtask 5.3. Bit value of a variable**

Delete the following code from Subtask 5.2 shown in green:

```text
blink_lose(leftLED,rightLED,0.2,3)
```

Add the following function and test it.

```python
# Returns bit value in 'value'
def bit_value(value,bit):
    return (value>>bit)&1
```

**Subtask 5.4. Attach two push button switches.**

{{< spoiler text="Original PDF page 27" >}}

[![Original Lab 3, page 27, including all figures and original layout](source-pages/page-27.webp)](source-pages/page-27.webp)

{{< /spoiler >}}

<!-- Source page 28 -->

Hardware:

- Two push button switches

Two GPIO pins are used:

| GPIO | Physical Pin | Description |
| --- | --- | --- |
| GPIO13 | 17 | Left Button Switch |
| GPIO12 | 16 | Right Button Switch |

Store the current program in Thonny, and call it Lab3.

Disconnect the Pico W from your computer so that the Pico W’s power is off. Attach the buttons to the GPIO
pins and ground. The following code will configure the pins to have internal pullup resistors. Reconnect the
Pico W to your computer.

Delete the test code you have from Subtask 5.3, which is in green. Enter the following code in program Lab3
and run it. It first configures GPIO12 and GPIO13 pins so that they are inputs and attached to internal pullup
resistors: Pin.In, and Pin.PULL_UP.

```python
leftButton=Pin(13,Pin.IN,Pin.PULL_UP)  # Button is 0 when it's pushed
rightButton=Pin(12,Pin.IN,Pin.PULL_UP)
# Test left button
while leftButton.value()==1:
    pass
print('Left button pressed')
# Test right button
while rightButton.value()==1:
    pass
print('Right button pressed')
```

**Subtask 5.5. Get a random value.**

Delete the test code in Subtask 5.4 which is in blue.

Add the following code that gets a random value in variable random_num as follows: It clears the variable,
then repeatedly increments it until either the left or right button is pressed then released. Then the value of
the variable is displayed.

```python
# Wait for the player to push either button
# When a button is pushed, both LEDs are ON
# Variable random_num keeps incrementing until the player completely
# pushes and releases a button.  This leads to a random value
random_num=0
while leftButton.value()==1 and rightButton.value()==1:  # Wait for a button push
    random_num = random_num+1
    sleep(0.01)  # To debounce switch
```

{{< spoiler text="Original PDF page 28" >}}

[![Original Lab 3, page 28, including all figures and original layout](source-pages/page-28.webp)](source-pages/page-28.webp)

{{< /spoiler >}}

<!-- Source page 29 -->

```python
leftLED.value(1)  # When a button is pushed, turn the LEDs on
rightLED.value(1)
# Wait for the button to be released
while leftButton.value()==0 or rightButton.value()==0:
    random_num = random_num+1
leftLED.value(0)  # Turn LEDs off
rightLED.value(0)
print("random number:",random_num)  # Useful for debugging
```

**Subtask 5.6. Display the random bit.**

Add the following code, which displays the random bit generated in Subtask 5.5. It checks if bit 0 of

```python
random_num is 0 or 1.
sleep(0.5) # Pause before starting the game
# Display the left or right LED depending on bit 0 of random_num
if bit_value(random_num,0) ==0:
  leftLED.value(1)
  sleep(1)
  leftLED.value(0)
else:
  rightLED.value(1)
  sleep(1)
  rightLED.value(0)
```

**Subtask 5.7. Wait for a button to be pressed and record if the button was left or right.**

Add the following code:

```python
# Wait for the player to press either button
# Note button pressed means button.value() = 0
left_last=leftButton.value()
right_last=rightButton.value()
while left_last==1 and right_last==1:
    sleep(0.01)  # Debouncing
    left_last=leftButton.value()
    right_last=rightButton.value()
print("left last:", left_last, "right last", right_last)  # Debugging
# Wait for the button to be released
left_temp=leftButton.value()  # Check the state of the buttons
right_temp=rightButton.value()
while left_temp==0 or right_temp==0: # Continue loop if button is still pressed
    if left_temp==0:   # Update the LEDs according to the state of the buttons
        leftLED.value(1)
    else:
        leftLED.value(0)
    if right_temp==0:
        rightLED.value(1)
    else:
```

{{< spoiler text="Original PDF page 29" >}}

[![Original Lab 3, page 29, including all figures and original layout](source-pages/page-29.webp)](source-pages/page-29.webp)

{{< /spoiler >}}

<!-- Source page 30 -->

```python
        rightLED.value(0)
    left_temp=leftButton.value()   # Check the state of the buttons
    right_temp=rightButton.value()
leftLED.value(0)
rightLED.value(0)
```

**Subtask 5.8. Display if the player won or lost.**

Add the following code:

```python
# Display if the player won or lost
sleep(0.5)
if left_last==1 and bit_value(random_num,0)==0:
    blink_lose(leftLED,rightLED,0.2,3)
elif right_last==1 and bit_value(random_num,0)==1:
    blink_lose(leftLED,rightLED,0.2,3)
else:
    blink_win(leftLED,rightLED,0.2,3)
```

That completes the simplified Binary Simon game.

For your reference, Appendix B has the complete code for the game.

**Subtask 5.9. Binary Simon game for two random bits**

Modify the Simplified Binary Simon game so that the player must guess two random bits rather than just one.

**Subtask 5.10. Binary Simon game for 8 random bits.**

Finally, modify the code so that a player must guess 8 random bits. This completes the task.

**Optional Subtask 5.11. Binary Simon game with sound.**

Appendix C has Micropython code for a Binary Simon Game with sound. Adding sound is optional.

You can add sound by using a passive buzzer. The following link describes passive and active buzzers.

[https://docs.sunfounder.com/projects/kepler-kit/en/latest/component/component_buzzer.html#cpn-buzzer](https://docs.sunfounder.com/projects/kepler-kit/en/latest/component/component_buzzer.html#cpn-buzzer)

The discussion in the link describes how to use a buzzer using a transistor. However, the implementation in
Appendix C is simpler because it only uses the passive buzzer and doesn’t use a transistor or resistor. The
configuration directly connects an output GPIO pin to the “+” side of the buzzer, while the other side is
connected to ground.  The buzzer will have a softer tone because the GPIO has limited power.

The buzzer makes a tone when it’s driven by a periodic signal. The higher the frequency, the higher the tone.

A passive buzzer is made of a piezoelectric, which is a material that converts mechanical energy to electrical
energy and vice versa. They are used in audio microphones (which converts mechanical energy in the form of
airwaves to electrical current) and speakers (which converts electrical current to airwaves).

{{< spoiler text="Original PDF page 30" >}}

[![Original Lab 3, page 30, including all figures and original layout](source-pages/page-30.webp)](source-pages/page-30.webp)

{{< /spoiler >}}

<!-- Source page 31 -->

[https://en.wikipedia.org/wiki/Piezoelectricity](https://en.wikipedia.org/wiki/Piezoelectricity)

{{< spoiler text="Original PDF page 31" >}}

[![Original Lab 3, page 31, including all figures and original layout](source-pages/page-31.webp)](source-pages/page-31.webp)

{{< /spoiler >}}

<!-- Source page 32 -->

**Appendix A. CHATGPT bit banging for DHT11**

The following is a CHATGPT bit banging solution for DHT11. One may get a better solution if the prompting were more
effective.

This won’t work due to some issues, so you can’t just cut-and-paste. However, it does give an outline of what needs to be
done.

The biggest problem is highlighted in red. The code assumes that by sampling the pin, it gets the next bit from the DHT11,
and it does not account for the fact that the DHT11 is sending its bits by pulse lengths. Another problem is shown in green
where the conversion from DHT11 data to temperature and humidity values is incorrect.

```python
from machine import Pin
import time
# Define the GPIO pin connected to the DHT11 data pin
DHT_PIN = 22
def read_dht11():
    data = []
    pin = Pin(DHT_PIN, Pin.OUT)
    # Send start signal to the sensor
    pin.low()
    time.sleep_ms(20)
    pin.high()
    time.sleep_us(40)
    # Read response from the sensor
    pin.init(Pin.IN)
    while pin.value() == 1:
        pass
    while pin.value() == 0:
        pass
    while pin.value() == 1:
        pass
    # Read data bits
    for _ in range(40):
        bit = 0
        while pin.value() == 0:
            pass
        while pin.value() == 1:
            bit += 1
        data.append(bit)
    # Parse data
    humidity = data[0] + data[1] / 10
    temperature = data[2] + data[3] / 10
    return temperature, humidity
while True:
    temp, hum = read_dht11()
    print(f"Temperature: {temp:.2f} °C")
    print(f"Humidity: {hum:.2f} %")
```

{{< spoiler text="Original PDF page 32" >}}

[![Original Lab 3, page 32, including all figures and original layout](source-pages/page-32.webp)](source-pages/page-32.webp)

{{< /spoiler >}}

<!-- Source page 33 -->

```text
    time.sleep(2)
AI-generated code. Review and use carefully. More info on FAQ.
```

In this code:

![Original diagram on source page 33](images/page-33-figure-01.png)

![Original diagram on source page 33](images/page-33-figure-02.png)

[More info on FAQ.](https://www.bing.com/new#faq) (link shown in the preceding source screenshot)

{{< spoiler text="Original PDF page 33" >}}

[![Original Lab 3, page 33, including all figures and original layout](source-pages/page-33.webp)](source-pages/page-33.webp)

{{< /spoiler >}}

<!-- Source page 34 -->

**Appendix B Binary Simon Game for One Random Bit**

```python
# This is a simplified version of the binary Simon game.
# Instead of the player guessing a random 8-bit number,
# the player guesses a random 1-bit number.
from machine import Pin
from time import sleep
# Player wins:  LEDs blink alternately
def blink_win(left,right,delay_sec,cycles):
    left.value(0)  # Initialize both LEDs to off
    right.value(0)
    for i in range(2*cycles):  # Blink the LEDs alternately for number of cycles
        if i%2==0:
            left.value(1)
            right.value(0)
        else:
            left.value(0)
            right.value(1)
        sleep(delay_sec)
    left.value(0)  # Turn both LEDs off
    right.value(0)
    print("Win")
# Player lost:  LEDs blink at the same time
def blink_lose(left,right,delay_sec,cycles):
    left.value(0)  # Initialize both LEDs to off
    right.value(0)
    for i in range(2*cycles):  # Blink the LEDs together for number of cycles
        if i%2==0:
            left.value(1)
            right.value(1)
        else:
            left.value(0)
            right.value(0)
        sleep(delay_sec)
    left.value(0)   # Turn both LEDs off
    right.value(0)
    print("Lose")
# Returns bit value in 'value'
def bit_value(value,bit):
    return (value>>bit)&1
leftLED=Pin(15,Pin.OUT)
rightLED=Pin(14,Pin.OUT)
leftButton=Pin(13,Pin.IN,Pin.PULL_UP)  # Button is 0 when it's pushed
rightButton=Pin(12,Pin.IN,Pin.PULL_UP)
# Wait for the player to push either button
# When a button is pushed, both LEDs are ON
# Variable random_num keeps incrementing until the player completely
# pushes and releases a button.  This leads to a random value
random_num=0
while leftButton.value()==1 and rightButton.value()==1:  # Wait for a button push
    random_num = random_num+1
    sleep(0.01)  # To debounce switch
leftLED.value(1)  # When a button is pushed, turn the LEDs on
```

{{< spoiler text="Original PDF page 34" >}}

[![Original Lab 3, page 34, including all figures and original layout](source-pages/page-34.webp)](source-pages/page-34.webp)

{{< /spoiler >}}

<!-- Source page 35 -->

```python
rightLED.value(1)
# Wait for the button to be released
while leftButton.value()==0 or rightButton.value()==0:
    random_num = random_num+1
leftLED.value(0)  # Turn LEDs off
rightLED.value(0)
print("random number:",random_num)  # Useful for debugging
sleep(0.5)  # Pause before starting the game
# Display the left or right LED depending on bit 0 of random_num
if bit_value(random_num,0) ==0:
    leftLED.value(1)
    sleep(1)
    leftLED.value(0)
else:
    rightLED.value(1)
    sleep(1)
    rightLED.value(0)
# Wait for the player to press a button
left_last=leftButton.value()
right_last=rightButton.value()
while left_last==1 and right_last==1:
    sleep(0.01)  # Debouncing
    left_last=leftButton.value()
    right_last=rightButton.value()
print("left last:", left_last, "right last", right_last)  # Debugging
# Wait for the button to be released
left_temp=leftButton.value()  # Check the state of the buttons
right_temp=rightButton.value()
while left_temp==0 or right_temp==0:
    if left_temp==0:   # Update the LEDs according to the state of the buttons
        leftLED.value(1)
    else:
        leftLED.value(0)
    if right_temp==0:
        rightLED.value(1)
    else:
        rightLED.value(0)
    left_temp=leftButton.value()   # Check the state of the buttons
    right_temp=rightButton.value()
leftLED.value(0)
rightLED.value(0)
# Display if the player won or lost
sleep(0.5)
if left_last==1 and bit_value(random_num,0)==0:
    blink_lose(leftLED,rightLED,0.2,3)
elif right_last==1 and bit_value(random_num,0)==1:
    blink_lose(leftLED,rightLED,0.2,3)
else:
    blink_win(leftLED,rightLED,0.2,3)
```

{{< spoiler text="Original PDF page 35" >}}

[![Original Lab 3, page 35, including all figures and original layout](source-pages/page-35.webp)](source-pages/page-35.webp)

{{< /spoiler >}}

<!-- Source page 36 -->

**Appendix C Binary Simon Game**

```python
from machine import Pin, PWM
from time import sleep
class Buzzer:
    def __init__(self, gpio_num):
        self.buzzer=PWM(Pin(gpio_num))
        self.buzzer.freq(1000)
        self.buzzer.duty_u16(0)
    def left_tone(self):
        self.buzzer.freq(200)
        self.buzzer.duty_u16(30000)
    def right_tone(self):
        self.buzzer.freq(500)
        self.buzzer.duty_u16(30000)
    def stop_tone(self):
        self.buzzer.freq(1000)
        self.buzzer.duty_u16(0)
# Player wins:  LEDs blink alternately
def blink_win(left,right,delay_sec,cycles,buzzer):
    left.value(0)
    right.value(0)
    for i in range(2*cycles):
        if i%2==0:
            left.value(1)
            right.value(0)
            buzzer.left_tone()
        else:
            left.value(0)
            right.value(1)
            buzzer.right_tone()
        sleep(delay_sec)
    left.value(0)
    right.value(0)
    buzzer.stop_tone()
    print("You Win!")
# Player lost: LEDs blink at the same time
def blink_lose(left,right,delay_sec,cycles,buzzer):
    left.value(0)
    right.value(0)
    for i in range(2*cycles):
        if i%2==0:
            left.value(1)
            right.value(1)
            buzzer.left_tone()
        else:
            left.value(0)
            right.value(0)
        sleep(delay_sec)
        buzzer.stop_tone()
    left.value(0)
    right.value(0)
    print("You Lose :(")
```

{{< spoiler text="Original PDF page 36" >}}

[![Original Lab 3, page 36, including all figures and original layout](source-pages/page-36.webp)](source-pages/page-36.webp)

{{< /spoiler >}}

<!-- Source page 37 -->

```python
# Returns bit value in 'value'
def bit_value(value,bit):
    return (value>>bit)&1
def get_random_num(leftButton,
               rightButton,
               leftLED,
               rightLED,
               buzzer):
    random_num=0
    while leftButton.value()==1 and rightButton.value()==1:
        random_num = random_num+1
        sleep(0.01)  # To debounce switch
    leftLED.value(1)
    rightLED.value(1)
    buzzer.left_tone()
    while leftButton.value()==0 or rightButton.value()==0:
        random_num = random_num+1
    leftLED.value(0)
    rightLED.value(0)
    buzzer.stop_tone()
    print("random number:",random_num)
    return random_num
def display_sequence(leftLED,
                     rightLED,
                     buzzer,
                     num_bits,
                     random_num):
    for k in range(num_bits):
        if bit_value(random_num,k) ==0:
            leftLED.value(1)
            buzzer.left_tone()
            sleep(0.2)
            leftLED.value(0)
            buzzer.stop_tone()
        else:
            rightLED.value(1)
            buzzer.right_tone()
            sleep(0.2)
            rightLED.value(0)
            buzzer.stop_tone()
        sleep(0.2)
def get_button_value(
    leftButton,
    rightButton,
    buzzer):
    # Get button values when any button is pressed
    left_last=leftButton.value()
    right_last=rightButton.value()
    while left_last==1 and right_last==1:
        sleep(0.01)  # Debouncing
        left_last=leftButton.value()
        right_last=rightButton.value()
    # Play tone of the button that was pressed
    if left_last==0:
```

{{< spoiler text="Original PDF page 37" >}}

[![Original Lab 3, page 37, including all figures and original layout](source-pages/page-37.webp)](source-pages/page-37.webp)

{{< /spoiler >}}

<!-- Source page 38 -->

```python
        buzzer.left_tone()
    elif right_last==0:
        buzzer.right_tone()
    # Wait until no button is pressed.
    # Update the LEDs according to the buttons that are still pressed
    left_temp=leftButton.value()
    right_temp=rightButton.value()
    while left_temp==0 or right_temp==0:
        if left_temp==0:
            leftLED.value(1)
        else:
            leftLED.value(0)
        if right_temp==0:
            rightLED.value(1)
        else:
            rightLED.value(0)
        left_temp=leftButton.value()
        right_temp=rightButton.value()
        sleep(0.1)
    # Turn off LEDs and buzzer
    leftLED.value(0)
    rightLED.value(0)
    buzzer.stop_tone()
    return left_last, right_last
def print_bits_from_first_bit(value): # Useful for testing
    bit_string=''
    for i in range(8):
        if bit_value(value,i) == 0:
            bit_string=bit_string+'0'
        else:
            bit_string=bit_string+'1'
    print('Random sequence:',bit_string)
# Main routine
leftLED=Pin(15,Pin.OUT)
rightLED=Pin(14,Pin.OUT)
leftButton=Pin(13,Pin.IN,Pin.PULL_UP)
rightButton=Pin(12,Pin.IN,Pin.PULL_UP)
buzzer=Buzzer(16)
# Player pushes either button to start the game.
random_num = get_random_num(leftButton,
                           rightButton,
                           leftLED,
                           rightLED,
                           buzzer)
print_bits_from_first_bit(random_num)  # Good for testing
# Let's play Simon
playing=True
for num_bits in range(1,9):
    sleep(0.5)
    display_sequence(leftLED,
                     rightLED,
```

{{< spoiler text="Original PDF page 38" >}}

[![Original Lab 3, page 38, including all figures and original layout](source-pages/page-38.webp)](source-pages/page-38.webp)

{{< /spoiler >}}

<!-- Source page 39 -->

```python
                     buzzer,
                     num_bits,
                     random_num)
    # Check if player follows the sequence up to num_bits bits
    for k in range(num_bits):
        left_value, right_value = get_button_value(leftButton,
                                                 rightButton,
                                                 buzzer)
        if bit_value(random_num,k)==0 and left_value==1:
            playing=False
        elif bit_value(random_num,k)==1 and right_value==1:
            playing=False
        if playing==False:
            break  # Break out of the for-loops
    if playing==False:
        break  # Break out of the for-loop
# Display if the player won or lost
sleep(0.1)
if playing==False:
    blink_lose(leftLED,rightLED,0.1,8,buzzer)
else:
    blink_win(leftLED,rightLED,0.1,8,buzzer)
```

{{< spoiler text="Original PDF page 39" >}}

[![Original Lab 3, page 39, including all figures and original layout](source-pages/page-39.webp)](source-pages/page-39.webp)

{{< /spoiler >}}
