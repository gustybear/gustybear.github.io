---
title: "Lab 7 Multitasking"
subtitle: "Raspberry Pi Pico W laboratories"
date: 2026-12-29
type: book
draft: false
commentable: false
summary: "Complete converted source handout: Lab 7 Multitasking."
weight: 7
tags:
  - teaching
  - picow
  - labs
---

[All Pico W labs](../) · [Original PDF](original.pdf)

[Markdown source](https://github.com/gustybear/gustybear.github.io/blob/main/content/docs/labs/picow/lab_07/index.md)

<!-- Source page 1 -->

**Lab 7 Multitasking**
Galen Sasaki October 22, 2025

**Content:**

- Introduction

- A program multitask.py which is a clock with a temperature sensor

- Interrupts

- Timers

  - Implementing PWM objects with timers

- Multiple Cores

- Mutual Exclusion Locks

**Components and Parts:**

- Raspberry Pi Pico W

- 1306 OLED Display

- DHT11

- Breadboard

**Tasks:**

- Task 1: Run multitask.py and make sure it works.

- Task 2: Upgrade the method inc_sec() in the class MyClock so that it increments the military time
by 1 second properly.

- Task 3: Use periodic timers and global flags.

- Task 4: Collect temperature and humidity data from the DHT11.

- Task 5: Make the server run on the other core.

- Task 6: Use the OLED display rather than the Thonny shell to display the data.

- Task 7: Make it portable and battery powered.

{{< spoiler text="Original PDF page 1" >}}

[![Original Lab 7, page 1, including all figures and original layout](source-pages/page-01.webp)](source-pages/page-01.webp)

{{< /spoiler >}}

<!-- Source page 2 -->

## 1 Introduction

Computers are capable of running multiple tasks concurrently, and we will explore technologies that enable
this:

Interrupts:  Interrupts enable a running main program to pause temporarily when an external hardware
signal is received. These signals typically indicate events requiring immediate attention, such as
emergencies or tasks with time constraints. Once the event is handled, the main program resumes.

Timers: A timer-based interrupt event occurs when a hardware timer triggers a signal, similar to how a
kitchen timer works. These timers are integrated into the computer's hardware.

Multiple Core: The Raspberry Pi Pico processor (RP2040) features two cores (CPUs). Up until now, only
one core has been utilized. On processors like the RP2040, multiple cores perform separate tasks. For
instance, one core could act as an internet server while the other collects data.

Mutual Exclusion Locks: Both cores of the RP2040 share a common global memory, which can lead to
conflicts. For example, consider a global variable list[] containing two text characters. If both cores
write to list[] simultaneously—say, one core writes “ab” and the other writes “yz” —the expected
result would be either "ab" or "yz". However, the writes are accomplished by writing one character
at a time. Therefore, if one core completes writing “a”, the other core writes a “y” then “z”, and finally
the original core writes “b”. Then the list becomes “yb”,which is unexpected.

The resulting list depends on the timing of the writes as shown in the following table.

|  | Scenario 1 | Scenario 2 | Scenario 3 | Scenario 4 | Scenario 5 | Scenario 6 |
| --- | --- | --- | --- | --- | --- | --- |
| Write 1 | list[0]=’a’ | list[0]=’a’ | list[0]=’a’ | list[0]=’y’ | list[0]=’y’ | list[0]=’y’ |
| Write 2 | list[1]=’b’ | list[0]=’y’ | list[0]=’y’ | list[1]=’z’ | list[0]=’a’ | list[0]=’a’ |
| Write 3 | list[0]=’y’ | list[1]=’b’ | list[1]=’z’ | list[0]=’a’ | list[1]=’z’ | list[1]=’b’ |
| Write 4 | list[1]=’z’ | list[1]=’z’ | list[1]=’b’ | list[1]=’b’ | list[1]=’b’ | list[1]=’z’ |
| Result | list[]=”yz” | list[]=”yz” | list[]=”yb” | list[]=”ab” | list[]=”ab” | list[]=”az” |


Outputs for Scenarios 1, 2, 4, and 5 are what we would expect, which is either list[] = “ab” or “yz”.
However, Scenarios 3 and 6 lead to unexpected outcomes: list[] = “yb” or “az”

Since the output is dependent on the timing of the cores, this is known as a race condition. Mutual
_exclusion locks are used to avoid this problem._

In the next section, we will discuss a program called `multitask.py`, which is attached. Currently, this program
does not feature multitasking. However, in subsequent sections, we will apply multitasking technologies to
enhance it. Ultimately, we will transform it into a 'super clock', which

- Keeps military time.

- Periodically synchronizes its clock with world time using the Internet.

{{< spoiler text="Original PDF page 2" >}}

[![Original Lab 7, page 2, including all figures and original layout](source-pages/page-02.webp)](source-pages/page-02.webp)

{{< /spoiler >}}

<!-- Source page 3 -->

- Keeps temperature and humidity using the DHT11, and periodically updates this data.

- Provides the time, temperature and humidity through the Internet.

- Provides the time, temperature and humidity on the OLED display.

[Link to an implementation of a super clock: PXL 20251021 000714695 - YouTube](https://www.youtube.com/shorts/PMtWvwadWzs)

## 2 Interrupts

_Interrupts are mechanisms that allow a CPU to temporarily suspend its main task in order to respond to an_
external event. This response is managed by a dedicated block of code known as an _interrupt handler, or_
_interrupt service routine (ISR), which executes immediately when the event occurs. Once the interrupt handler_
is completed, the CPU resumes its main task.

For instance, imagine you’re an engineer in a company that develops medical devices. You’re responsible for
designing a compact, battery-powered pill dispenser to assist elderly users in managing multiple prescriptions—
a task that can be difficult to track consistently.

The device monitors time and issues reminders at scheduled intervals to prompt the user to take their
medication. A physical button on the dispenser is connected to an interrupt: when pressed, it immediately
triggers an interrupt service routine that logs the confirmation and resets the reminder timer, ensuring accurate
tracking and timely alerts.

You decide to prototype the device using a Pico W. The button that resets the reminder button is attached to
the Pico’s GPIO15 pin. The button is a switch button configured with a pull-up resistor.

- When the button is pressed, the pin reads as a logic "0".

- When the button is not pressed, the pin reads as a logic "1."

The design ensures that pressing the button triggers an interrupt due to a FALLING edge on the pin.

You write test code to check that the button is working with the Pico W. The code has

- Interrupt handler: It’s named irq_handler:

  - It’s written as a function that

    - Initializes a variable num_secs to 5

    - Prints “Reset!”.

  - It has only input only parameter, which is the pin that caused the interrupt. In general, an
interrupt handler only has this input parameter.

  - Interrupt handlers do not return a value.

- Main routine: This is the rest of the code. Every second it

  - Decrements seconds_remaining
![Pill-dispenser example illustration from source page 3.](images/Pico-W-Lab-7-Multitasking.pdf-2-0.png)

{{< spoiler text="Original PDF page 3" >}}

[![Original Lab 7, page 3, including all figures and original layout](source-pages/page-03.webp)](source-pages/page-03.webp)

{{< /spoiler >}}

<!-- Source page 4 -->

- Prints “Seconds Remaining” and the value of seconds_remaining

Here’s the code (read the comments):
```python
from machine import Pin 
import utime 
 
buttonPin=15   # Set GPIO pin 15 as the interrupt 
button=Pin(buttonPin,Pin.IN,Pin.PULL_UP) # Create a pin object for GPIO 15. 
         # It is an input pin with an internal pullup resistor. 
         # This means we can attach our button switch directly to the pin 
 
INIT_SECS = 5 
 
def irq_handler(pin):  # Interrupt handler.  It has exactly one input parameter,  
                       # which is the interrupt pin object. 
    global num_secs  # Reference to global variable 
    num_secs = INIT_SECS 
    print("RESET: Seconds Remaining =", num_secs) 
 
button.irq(trigger=Pin.IRQ_FALLING, handler=irq_handler)   
 
num_secs = INIT_SECS 
print("Seconds Remaining =",num_secs) 
while True:  # Constantly displaying the current time in seconds. 
    utime.sleep(1) 
    if num_secs > 0:  # Update num_secs 
        num_secs -= 1 
    elif num_secs < 0: 
        print("Error: num_secs =", num_secs) 
    if num_secs == 0:  # Alert user 
        print("Take your pill!!!") 
    else: 
        print("Seconds Remaining =",num_secs)
```
The push button can cause bouncing on the interrupt signal. You rewrite your code to avoid these affects by

- Keeping track of the delay since the last interrupt occurred.

- If the delay is less than 200 ms then it’s a bounce and should be ignored.

Here’s the code (read the comments, new code is highlighted in yellow):
```python
from machine import Pin 
import utime 
 
buttonPin=15 
button=Pin(buttonPin,Pin.IN,Pin.PULL_UP)  
DEBOUNCE_MS = 200 
INIT_SECS = 5 
 
def irq_handler(pin):  
    global old_time, num_secs             
    curr_time=utime.ticks_ms()  # Current time in ms
```

{{< spoiler text="Original PDF page 4" >}}

[![Original Lab 7, page 4, including all figures and original layout](source-pages/page-04.webp)](source-pages/page-04.webp)

{{< /spoiler >}}

<!-- Source page 5 -->

```python
    diff=utime.ticks_diff(curr_time,old_time)  # Delay since the last interrupt 
    if diff>DEBOUNCE_MS:          # The delay was more than 100 ms. 
        num_secs = INIT_SECS 
        print("RESET: Seconds Remaining =", num_secs) 
    old_time=curr_time     # Update old_time 
       
old_time=utime.ticks_ms()  # Initialize the variable. 
button.irq(trigger=Pin.IRQ_FALLING, handler=irq_handler)   
 
num_secs = INIT_SECS 
print("Seconds Remaining =",num_secs) 
while True:  # Constantly displaying the current time in seconds. 
    utime.sleep(1) 
    if num_secs > 0:  # Update num_secs 
        num_secs -= 1 
    elif num_secs < 0: 
        print("Error: num_secs =", num_secs) 
    if num_secs == 0:  # Alert user 
        print("Take your pill!!!") 
    else: 
        print("Seconds Remaining =",num_secs)
```
You may have noticed that while the interrupt handler is being executed, another interrupt signal could occur,
i.e., the interrupt handler is reentered before completing. This can lead to unexpected consequences.

You consult one of your engineering colleagues, and she tells you that a common practice is to temporarily
disable the interrupt when executing the interrupt handler. Here’s how you incorporate that into your interrupt
handler (read the comments, new code is highlighted in yellow):
```python
def irq_handler(pin): 
    button.irq(handler=None)  # Disable interrupt   
    global old_time, num_secs             
    curr_time=utime.ticks_ms()   
    diff=utime.ticks_diff(curr_time,old_time)   
    if diff>DEBOUNCE_MS:          
        num_secs = INIT_SECS 
        print("RESET: Seconds Remaining =", num_secs) 
    old_time=curr_time      
    button.irq(trigger=Pin.IRQ_FALLING,handler=irq_handler) # Enable interrupt
```
You run it, then press the reset button twice, and it works!:
```text
Seconds Remaining = 5 
Seconds Remaining = 4 
Seconds Remaining = 3 
Seconds Remaining = 2 
Seconds Remaining = 1 
Take your pill!!! 
Take your pill!!! 
RESET: Seconds Remaining = 5
```

{{< spoiler text="Original PDF page 5" >}}

[![Original Lab 7, page 5, including all figures and original layout](source-pages/page-05.webp)](source-pages/page-05.webp)

{{< /spoiler >}}

<!-- Source page 6 -->

```text
Seconds Remaining = 4 
Seconds Remaining = 3 
RESET: Seconds Remaining = 5 
Seconds Remaining = 4 
Seconds Remaining = 3 
Seconds Remaining = 2 
Seconds Remaining = 1 
Take your pill!!! 
Take your pill!!!
```
The Pico W can handle multiple interrupts, as every GPIO pin is capable of serving as an interrupt source.
Additionally, there are interrupts generated by timers, which will be covered shortly.

Another type of interrupt originates from the CPU whenever it encounters a processing error, such as an illegal
math operation (e.g., dividing by zero). In such cases, the CPU will invoke a handler that records the error, which
is useful for debugging.

View the following tutorial which has two types of interrupts. The first is from a push button attached to a GPIO
pin. The second is with respect to the keyboard key Control-C, which causes an interrupt that is caught by the
try-except statements.:
Tutorial Using Methods in MicroPython (41 min)
[https://www.youtube.com/watch?v=GxtQJmvhsvs](https://www.youtube.com/watch?v=GxtQJmvhsvs)

Pro Tip: Keep interrupt handlers as short and fast as possible.  Long or complex handlers can lead to:

- One interrupt handler being interrupted by another

- Interrupt signals being blocked or lost if interrupts are disabled too long

To demonstrate good interrupt design, let’s explore by starting with a simple program that uses interrupts, but
it can be improved:

- The main routine continuously prints:

"Main routine is running"

- A button is connected to GPIO15. When pressed, it triggers the interrupt handler
```python
irq_handler_OLED()
```
  - The handler updates the OLED display with the current temperature.

- A temperature sensor is connected to GPIO16. When it signals, it triggers the interrupt handler
```python
irq_handler_temp()
```
  - The handler reads the temperature from the sensor.
```python
from machine import Pin 
import utime 
 
button_pin=15 
button=Pin(button_pin,Pin.IN,Pin.PULL_UP)  
 
temp_sensor_pin=16 
temp_sensor=Pin(temp_sensor_pin,Pin.IN,Pin.PULL_UP) 
 
temperature = 0
```

{{< spoiler text="Original PDF page 6" >}}

[![Original Lab 7, page 6, including all figures and original layout](source-pages/page-06.webp)](source-pages/page-06.webp)

{{< /spoiler >}}

<!-- Source page 7 -->

```python
def irq_handler_OLED(pin):  
    global temperature 
    display_on_OLED(temperature) 
 
def irq_handler_temp(pin): 
    global temperature 
    temperature = get_temperature() 
       
button.irq(trigger=Pin.IRQ_FALLING, handler=irq_handler_OLED)  
temp_sensor.irq(trigger=Pin.IRQ_FALLING, handler=irq_handler_temp)  
 
while True:   
    print(“Main routine is running”)
```
Interrupt handlers should be fast and lightweight. Ideally, they should complete in under 1 millisecond to avoid
blocking other system tasks. However, operations like updating an OLED display over I²C can take tens of
milliseconds, which is far too long for an interrupt context.

To solve this, we use a flag-based approach:

- Each interrupt handler sets a global flag to indicate that an event occurred.

- The handler does not perform the full task (like reading sensors or updating the display).

- Instead, the main loop checks these flags and performs the necessary actions outside the interrupt
context.

This method ensures that time-consuming operations are handled safely and cooperatively, without
compromising system responsiveness.

Here’s a solution:
```python
from machine import Pin 
import utime 
 
button_pin=15 
button=Pin(button_pin,Pin.IN,Pin.PULL_UP)  
button_pressed = False  # Flag indicating that the button has been pressed 
 
temp_sensor_pin=16 
temp_sensor=Pin(temp_sensor_pin,Pin.IN,Pin.PULL_UP) 
sensor_ready = False  # Flag indicating that the sensor is ready 
 
temperature = 0 
 
def irq_handler_OLED(pin):  
    global button_pressed 
    button_pressed = True 
 
def irq_handler_temp(pin): 
    global sensor_ready 
    sensor_ready = True
```

{{< spoiler text="Original PDF page 7" >}}

[![Original Lab 7, page 7, including all figures and original layout](source-pages/page-07.webp)](source-pages/page-07.webp)

{{< /spoiler >}}

<!-- Source page 8 -->

```python
button.irq(trigger=Pin.IRQ_FALLING, handler=irq_handler_OLED)  
temp_sensor.irq(trigger=Pin.IRQ_FALLING, handler=irq_handler_temp)  
 
while True:   
    print(“Main routine is running”) 
    if button_pressed: 
        display_on_OLED(temperature) 
        button_pressed = False 
    if sensor_ready: 
        temperature = get_temperature() 
        sensor_ready = False 
    utime.sleep(0.01)
```
In the main loop, there is added a small delay:  utime.sleep(0.01).  This has three advantages:

Advantage 1: Allows interrupts to run smoothly.

If your loop runs at full speed without any pause, it can:

- Hog the CPU

- Delay or interfere with interrupt handling

- Cause missed or jittery responses to GPIO events

Adding a short sleep (10 ms) gives the interpreter time to process:

- Interrupt callbacks

- Background tasks (e.g., Wi-Fi stack, garbage collection)

Advantage 2: Reduces CPU load and power consumption.

Without sleep, your loop executes thousands of times per second, consuming unnecessary power. A short
sleep:

- Lowers CPU usage

- Reduces heat

- Extends battery life (if applicable)

Advantage 3: Improves system stability.

Especially when using peripherals like OLEDs, ADCs, or networking, a tight loop can cause:

- Flickering displays

- Delayed sensor reads

- Network instability

A cooperative pause helps maintain timing integrity.

## 3 Timers

{{< spoiler text="Original PDF page 8" >}}

[![Original Lab 7, page 8, including all figures and original layout](source-pages/page-08.webp)](source-pages/page-08.webp)

{{< /spoiler >}}

<!-- Source page 9 -->

The Raspberry Pi Pico W has a 64 bit hardware timer circuit that increments once every microsecond. The circuit
behaves like an integer variable is read-only, i.e., you can read-from but you can’t write-to (can’t store a value).

The Pico has a Timer library that uses the hardware time to cause interrupts. They trigger calls to callback
_functions, which are similar to interrupt handlers. Note that the timer fires independently of your main code._

In MicroPython, you can configure a timer to be a:

- _One-Shot Timer: Fire once after a delay (mode=Timer.ONE_SHOT)_

- _Periodic Timer: Fire repeatedly at fixed intervals (mode=Timer.PERIODIC)_

These timers operate in milliseconds.

Example 1: One-Shot:
```python
from machine import Timer 
import time 
 
def fire_once(timer):  # Callback function needs a single input parameter. 
                       # It can be “timer” or “Source”.  It refers to the 
                       # calling object. 
    print("One-shot timer fired!") 
 
# Create a one-shot timer that fires after 1500 ms (1.5 seconds) 
one_shot = Timer() 
one_shot.init(mode=Timer.ONE_SHOT, period=1500, callback=fire_once) 
                       # Delay period is in milliseconds. 
 
print("Waiting for timer...") 
time.sleep(6)
```
The following is the output. The timer fires after 1.5 seconds, and only once in six seconds.
```text
Waiting for timer... 
One-shot timer fired!
```
Example 2: Periodic:
```python
from machine import Timer 
import time 
 
def fire_periodic(timer):   
    print("Periodic timer fired!") 
 
# Create a periodic timer that fires every 1500 ms (1.5 seconds) 
periodic = Timer() 
periodic.init(mode=Timer.PERIODIC, period=1500, callback=fire_periodic) 
 
print("Waiting for timer...")
```

{{< spoiler text="Original PDF page 9" >}}

[![Original Lab 7, page 9, including all figures and original layout](source-pages/page-09.webp)](source-pages/page-09.webp)

{{< /spoiler >}}

<!-- Source page 10 -->

```python
time.sleep(7) 
periodic.deinit()  # Stop the timer
```
The following is the output. The timer fires every 1.5 seconds for seven seconds, before being disabled.
```text
Periodic timer fired! 
Periodic timer fired! 
Periodic timer fired! 
Periodic timer fired!
```
Example 3: Mixed One-Shot and Periodic:

This is an example that has a mix of one-shot and periodic timers:
```python
from machine import Timer 
import time 
 
def fire_periodic(timer):   
    print("Periodic timer fired!") 
 
def fire_once(timer):  
    print("One-shot timer fired!") 
 
one_shot = Timer()  # One-shot after 2 sec 
one_shot.init(mode=Timer.ONE_SHOT, period=2000, callback=fire_once) 
 
periodic = Timer()  # Periodic every 1 sec 
periodic.init(mode=Timer.PERIODIC, period=1000, callback=fire_periodic) 
 
print("Waiting for timer...") 
while True: 
    print("Main is running") 
    time.sleep(0.5) 
periodic.deinit()  # Stop the timer
```
This is the output:
```text
Waiting for timer... 
Main is running 
Main is running 
Periodic timer fired! 
Main is running 
Main is running 
One-shot timer fired! 
Periodic timer fired! 
Main is running 
Main is running 
Periodic timer fired! 
Main is running 
Main is running 
Periodic timer fired!
```

{{< spoiler text="Original PDF page 10" >}}

[![Original Lab 7, page 10, including all figures and original layout](source-pages/page-10.webp)](source-pages/page-10.webp)

{{< /spoiler >}}

<!-- Source page 11 -->

The program is terminated by entering Control-C on the keyboard. This works but it doesn’t terminate
gracefully. For example, after Control-C, the program will terminate in the middle of the while loop. But the
periodic timer object will continue to run because the program wasn’t able to execute “deinit()”.

To fix this, you can change the while loop:
```python
try: 
    while True: 
        print("Main is running") 
        time.sleep(0.5) 
except KeyboardInterrupt:  # Exit by typing Control-C 
    periodic.deinit() 
    time.sleep(0.1)  # Wait for Pico W to terminate timer. 
    print("Program Exits")
```
Now when there is a Control-C, the Pico W will check if there is an except statement. In our case, the except
is for the KeyBoardInterrupt, which is for Control-C. The code for the except statement will be executed
and the program will terminate gracefully. “except” statements can be used to terminate programs gracefully
and record data for debugging.

References:

- [Overview of timers: https://electrocredible.com/micropython-timers-tutorial/](https://electrocredible.com/micropython-timers-tutorial/)

- [Overview of try-except: Python Try Except: Examples And Best Practices • Python Land Tutorial](https://python.land/deep-dives/python-try-except#What_is_an_exception)

Pro Tip: Exceptions are interrupts caused by the processor itself. Examples:

- The processor attempts an illegal math operation (e.g., divide by 0).

- The processor tries to execute an instruction that doesn’t exist.

Here is a link to a list of errors that try-except will pick up:
[https://docs.micropython.org/en/latest/library/builtins.html](https://docs.micropython.org/en/latest/library/builtins.html)

Here’s another simple example demonstrating try-except:
```python
try: 
    n=10/0 
    print("Division worked!") 
except ZeroDivisionError: 
    print("Divide by zero")
```
This is the output:
```text
Divide by zero
```
Pro Tip: Consider the following program which collects data from

- A temperature sensor device, every 10 seconds

- An API at a weather data server on the Internet, every 17 seconds

{{< spoiler text="Original PDF page 11" >}}

[![Original Lab 7, page 11, including all figures and original layout](source-pages/page-11.webp)](source-pages/page-11.webp)

{{< /spoiler >}}

<!-- Source page 12 -->

```python
num_secs = 0 
while True: 
    utime.sleep(1) 
    num_sec = num_sec+1 
    if num_secs % 10 == 0:  # num_secs is a multiple of 7 
        temp = get_temperature() 
    if num_secs % 17 == 0:  # num_secs is a multiple of 17 
        weather = get_weather()
```
This won’t work because the num_sec variable increases forever. So we reset it at an appropriate value:
```python
num_secs = 0 
while True: 
    utime.sleep(1) 
    if num_secs+1 == 10*17: 
        num_sec = 0 
    else: 
        num_sec = num_sec+1 
    if num_secs % 10 == 0:   
        temp = get_temperature() 
    if num_secs % 17 == 0:   
        weather = get_weather()
```
However, this method won’t work if the program collects temperature sensor data every 5.6 seconds, and
weather data every 8.7 seconds.

Timers are a natural solution:
```python
from machine import Timer 
 
temp_timer = Timer() 
weather_timer = Timer() 
 
temp_timer.init(period=5600, mode=Timer.PERIODIC, callback=get_temperature())         
weather_timer.init(period=8700, mode=Timer.PERIODIC, callback=get_weather())
```
Timer callback functions behave like interrupt handlers, so they should execute quickly—ideally within 1
millisecond. However, some callbacks (especially those involving network access) can take tens or even
hundreds of milliseconds, which risks blocking other time-sensitive operations.

To avoid this, treat timer callbacks like interrupts:

  - Use global flags to signal that work needs to be done
  - Let the main routine handle the heavy lifting

This approach keeps your system responsive and avoids timing conflicts, especially in multitasking
environments.
```python
from machine import Timer 
 
temp_timer = Timer() 
weather_timer = Timer()
```

{{< spoiler text="Original PDF page 12" >}}

[![Original Lab 7, page 12, including all figures and original layout](source-pages/page-12.webp)](source-pages/page-12.webp)

{{< /spoiler >}}

<!-- Source page 13 -->

```python
update_temp = False 
update_weather = False 
 
def temp_callback(Source): 
    global update_temp 
    update_temp = True 
 
def weather_callback(Source): 
    global update_weather 
    update_weather = True 
 
temp_timer.init(period=5600, mode=Timer.PERIODIC, callback=get_temperature())         
weather_timer.init(period=8700, mode=Timer.PERIODIC, callback=get_weather()) 
 
while True:   
    if update_temp: 
        get_temperature() 
        update_temp = False 
    if update_weather: 
        get_weather() 
        update_weather = False 
    utime.sleep(0.01)
```
### 3.1 PWM implementation with one-shot timers

Let’s implement pulse width modulation (PWM) objects using one-shot timers. Note that the PWM signal on
the pin has a period during which it’s ON and OFF:

- `on_time = period x (duty cycle / 100.0)`

- `off_time = period – on_time`

The function that is the work horse for this implementation is named _toggle:

- If the PWM pin is OFF then _toggle turns it ON and calls itself after a delay of on_time

- If the PWM pin is ON then _toggle turns it OFF and calls itself after a delay of off_time

Here’s the implementation:
```python
from machine import Pin, Timer 
import time 
 
class myPWM: 
    def __init__(self, pin, period, duty): 
        self.pin = Pin(pin, Pin.OUT) 
        self.timer = Timer(-1)  # -1 is a software timer 
        self.period = period  # Milliseconds 
        self.duty = duty      # Percentage from 0% to 100% 
        self.on_time = int(self.period*(self.duty/100.0)) 
        self.off_time = self.period - self.on_time 
     
    def _toggle(self, dummy):
```

{{< spoiler text="Original PDF page 13" >}}

[![Original Lab 7, page 13, including all figures and original layout](source-pages/page-13.webp)](source-pages/page-13.webp)

{{< /spoiler >}}

<!-- Source page 14 -->

```python
        if self.pin.value()==0: 
            self.pin.value(1) 
            self.timer.init(period=self.on_time, mode=Timer.ONE_SHOT, 
callback=self._toggle) 
        else: 
            self.pin.value(0) 
            self.timer.init(period=self.off_time, mode=Timer.ONE_SHOT, 
callback=self._toggle) 
         
    def start(self): 
        self.pin.value(1) 
        self.timer.init(period=self.on_time, mode=Timer.ONE_SHOT, 
callback=self._toggle) 
     
    def stop(self): 
        self.timer.deinit() 
        self.pin.value(0) 
 
myLED = myPWM('LED',1000,30) # Use the LED on the Pico W board.   
                             # Period = 1 sec, Duty cycle = 30% 
myLED.start() 
time.sleep(10)  # Let the PWM run for 10 sec 
myLED.stop() 
print("Finished")
```
In this implementation, the timer is created when timer = Timer(-1): the “-1” parameter value means that
the timer is a software timer. A software timer uses the single 64-bit hardware timer of the Pico W. By using
software, the hardware timer can implement a large number of software timers. However, there is a practical
limitation due to limited memory capacity.

A peculiar issue to note is that the function _toggle has an input parameter “dummy”, which is unused in the
function. This is necessary because the function is a callback function for a Timer object, and such a function is
required to have two input parameters, where the first is “self” and the second is usually the Timer object.
Therefore, even though we don’t need a second parameter, we have a dummy input parameter to conform to
the input parameter requirements.

Pro tip:  Function _toggle() has an underscore, making the function more private to the object. See the
following for an explanation of naming conventions:
[https://peps.python.org/pep-0008/#descriptive-naming-styles](https://peps.python.org/pep-0008/#descriptive-naming-styles)

### 3.2 PWM with a mix of periodic and one-shot timers

Let’s implement PWM objects using both periodic and one-shot timers:

- A periodic timer creates a train of pulses with the following function:
  - `start()`: Starts a train of pulses; it’s callback function is `_pulse()`.
- A one-shot timer creates a pulse with the following functions:
  - `_pulse()`: Creates a single pulse; it’s callback function is `_pin_off()`
  - `_pin_off()`: Turns a pulse off

```python
from machine import Pin, Timer
```

{{< spoiler text="Original PDF page 14" >}}

[![Original Lab 7, page 14, including all figures and original layout](source-pages/page-14.webp)](source-pages/page-14.webp)

{{< /spoiler >}}

<!-- Source page 15 -->

```python
import time 
 
class myPWM: 
    def __init__(self, pin, period, duty): 
        self.pin = Pin(pin, Pin.OUT) 
        self.pin.value(0) 
        self.timer_pwm = Timer(-1)  # -1 is a software timer 
        self.timer_pulse = Timer(-1) 
        self.period = period 
        self.duty = duty 
        self.on_time = int(self.period*(self.duty/100.0)) 
     
    def _pin_off(self,t):  # Turns the pulse OFF; 't' is the dummy input 
        self.pin.value(0) 
     
    def _pulse(self,t):    # Creates a single pulse 
        self.pin.value(1)  # Turn the pulse ON 
        self.timer_pulse.init(period=self.on_time, mode=Timer.ONE_SHOT, 
callback=self._pin_off) 
         
    def start(self):  # Initiates a train of pulses 
        self._pulse(self.timer_pulse)  # Start the first pulse 
        # Start the subsequent train of pulses 
        self.timer_pwm.init(period=self.period, mode=Timer.PERIODIC, 
callback=self._pulse) 
     
    def stop(self): 
        self.timer_pwm.deinit() 
        self.timer_pulse.deinit() 
        self.pin.value(0) 
 
myLED = myPWM('LED',1000,30) 
myLED.start() 
time.sleep(3.0)  # Let the PWM run for 3 sec 
myLED.stop() 
print("Finished")
```
The period of the PWM is 1000 ms or 1 sec. The program will run for 3 sec, so it is expected that the LED will go
on 3 times. However, sometimes it actually goes on 4 times, though at the fourth time, it is cut off almost
immediately. The reason is that time.sleep(3.0) can start a little after the PWM begins. Then the PWM
runs a little longer than 3 sec before it is terminated with myLED.stop().

## 4 Multiple Cores

View four tutorials about the two cores in the Raspberry Pi Pico:

Tutorial: Use Both Cores on Your Pi Pico with MicroPython (30 min):
[https://www.youtube.com/watch?v=mm1EoNqjd4c&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=67](https://www.youtube.com/watch?v=mm1EoNqjd4c&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=67)

Tutorial: MicroPython Multicore Threading Example with LEDs and Servo (27 min):
[https://www.youtube.com/watch?v=n2eQTw9axHg&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=68](https://www.youtube.com/watch?v=n2eQTw9axHg&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=68)

{{< spoiler text="Original PDF page 15" >}}

[![Original Lab 7, page 15, including all figures and original layout](source-pages/page-15.webp)](source-pages/page-15.webp)

{{< /spoiler >}}

<!-- Source page 16 -->

Tutorial: Cleanly Exit MicroPython Threads When Program Terminates (27 min):
[https://www.youtube.com/watch?v=mcXxqx0lZYo&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=69](https://www.youtube.com/watch?v=mcXxqx0lZYo&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=69)

Tutorial: Example of Cleanly Exiting Dual Core Program in MicroPython (29 min):
[https://www.youtube.com/watch?v=UHbboCxIOYE&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=70](https://www.youtube.com/watch?v=UHbboCxIOYE&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=70)

Here’s a simple program that will run on two cores.
```python
import time 
import _thread  # Library to manage programs on the other core 
 
def other_core():  # The program running on the other core 
    while True: 
        print("Core 1") 
        time.sleep(0.2) 
         
_thread.start_new_thread(other_core,())  # Launch a program on the other core 
    # There are two input parameters: 
    #    First parameter = program to run on the other core: "other_core" 
    #    Second parameter = list of parameters for the program, but in this 
    #        case there are no parameters so the list is empty. 
 
while True:  # Main program running on the primary core 
    print("Main") 
    time.sleep(0.5)
```
From reading the code, we would expect that at every second:

- `other_core()` prints “Core 1” five times, while

- main routine will print “Main” two times.

The following is the output, which meets our expectations. During the program’s execution, the Control-C key
was pressed to stop the program. It stopped the main routine but the other core continued which is highlighted
in yellow.
```text
Core 1 
Core 1 
Main 
Core 1 
Core 1 
Main 
Core 1 
Core 1 
Core 1 
Main 
Core 1 
Core 1 
Main 
Core 1 
Core 1 
Core 1 
Main
```

{{< spoiler text="Original PDF page 16" >}}

[![Original Lab 7, page 16, including all figures and original layout](source-pages/page-16.webp)](source-pages/page-16.webp)

{{< /spoiler >}}

<!-- Source page 17 -->

```text
Core 1 
Core 1 
Main 
Core 1 
Core 1 
Core 1 
Main 
Core 1 
Core 1 
Main 
Core 1 
Traceback (most recent call last): 
  File "<stdin>", line 13, in <module> 
KeyboardInterrupt:  
>Core 1 
Core 1 
Core 1 
Core 1 
Core 1
```
To terminate both cores when there is a Control-C, we can modify the code as follows (highlighted in yellow):
```python
import time 
import _thread 
 
def other_core(): 
    global other_core_running 
    other_core_running = True 
    while other_core_running: 
        print("Core 1") 
        time.sleep(0.2) 
         
other_core_running = False         
_thread.start_new_thread(other_core,()) 
 
try: 
    while True: 
        print("Main") 
        time.sleep(0.5) 
except KeyboardInterrupt:  # Control-C 
    other_core_running=False 
    time.sleep(0.1)  # Delay to ensure other_core will terminate 
                     # before the main routine destroys variable 
                     # "other_core_running"
```
A global variable “other_core_running” was introduced which is a flag that controls the running of
other_core().  Function other_core() stops if the flag is False.  
 
try-except statements are used to terminate both cores when there is a control-C, indicated by the use of 
KeyboardInterrupt.  The exception occurs when there is a control-C, then other_core_running becomes 
False.

{{< spoiler text="Original PDF page 17" >}}

[![Original Lab 7, page 17, including all figures and original layout](source-pages/page-17.webp)](source-pages/page-17.webp)

{{< /spoiler >}}

<!-- Source page 18 -->

The short delay of time.sleep(0.1) allows the other core to properly terminate before the main routine.
Without this delay, the main routine might terminate before the other core does, leading to the destruction of
the global variable other_core_running while the other core is still running, which would result in an error.

Note that though programs run on different cores, they share the same memory, e.g., global variables such as
`other_core_running.`
## 5 Super Clock Project: Putting it All Together

The goal is to create a “super clock” which has the following features:

- Data

  - Military time, updated every second

    - Automatically initialized using the API at timeapi.io

  - Weather data from DHT11, updated every 7.5 seconds

    - Temperature

    - Humidity

- Displays data concurrently on

  - OLED display
  - Web server

- Portable

  - Powered by a rechargeable battery

The attached program, `multitask.py`, serves as a simplified foundation compared to the more advanced
super-clock. It shares structural similarities with the code from Lab 6, making it a familiar starting point. From
here, we’ll incrementally enhance its functionality—layer by layer—until it evolves into a fully featured super-clock.

Current features of multitask.py:

- Data

  - Military time. Updates seconds but not minutes or hours

    - Automatically initialized using the API at timeapi.io

  - Weather data from built-in temperature sensor on the Pico W (reference ADC(4)). The sensor is
inaccurate, so later it will be replaced by the DHT11, used in Lab 3.  No humidity data for now.

- Displays data on one of the following, but not both at the same time:

  - Thonny
  - Web server

The following is multitask.py.  Go over the code, much of which you’ve seen before. The code has classes
for

- Weather: It has the temperature data but is designed to have humidity data too.

- Clock: Initialized by the timeapi.io time api. It is incremented every second in the main loop.

- Server: Web server that shows weather data and the clock. It also provides a count of the number of
web downloads which is useful for debugging.

{{< spoiler text="Original PDF page 18" >}}

[![Original Lab 7, page 18, including all figures and original layout](source-pages/page-18.webp)](source-pages/page-18.webp)

{{< /spoiler >}}

<!-- Source page 19 -->

- The user will choose whether to run the server or main loop. If the server is chosen, the main
loop will not run, and as a consequence the clock will not increment every second, i.e., the clock
will remain frozen.

- Thonny Shell: Displays the weather data and clock on the Thonny shell.
```python
import machine 
from machine import Timer, Pin, I2C, ADC 
import network, socket, utime, urequests 
from secrets import secrets 
from do_connect import do_connect 
 
class MyWeather: 
    def __init__(self): 
        self.sensor = ADC(4)  # Internal temperature sensor on the Pico W 
        self.CONVERSION_FACTOR = 3.3/65535  # 16-bit ADC resolution 
        self.TEMP_OFFSET = 0.706 # Voltage at 27 degrees C 
        self.TEMP_SLOPE = 0.001721 # Volts per degree C 
        self.fahrenheit = 0.0 
        self.humidity = 0.0 
 
    def update(self): 
        try: 
            raw = self.sensor.read_u16() 
            voltage = raw * self.CONVERSION_FACTOR 
            celsius = 27 - (voltage - self.TEMP_OFFSET) / self.TEMP_SLOPE 
            self.fahrenheit = celsius * 9 / 5 + 32 
 
        except Exception as e: 
            print("temp sensor error:", e) 
 
    def get_fahrenheit(self): 
        return f"{self.fahrenheit:03.1f}F" 
 
    def get_humidity(self): 
        return f"{self.humidity:03.1f}%" 
 
class MyClock: 
    def __init__(self): 
        self.hours = 0 
        self.minutes = 0 
        self.seconds = 0 
        self.changed = False 
 
    def init(self): 
        try: 
            url = "https://timeapi.io/api/Time/current/zone?timeZone=Pacific/Honolulu" 
            response = urequests.get(url) 
            data = response.json() 
            self.hours = data["hour"] 
            self.minutes = data["minute"] 
            self.seconds = data["seconds"] 
        except Exception as e: 
            print("Clock init error:", e)
```

{{< spoiler text="Original PDF page 19" >}}

[![Original Lab 7, page 19, including all figures and original layout](source-pages/page-19.webp)](source-pages/page-19.webp)

{{< /spoiler >}}

<!-- Source page 20 -->

```python
    def inc_sec(self): 
        self.seconds += 1 
        if self.seconds >= 60: 
            self.seconds = 0 
 
    def get_time(self): 
        current_time = f"{self.hours:02}:{self.minutes:02}:{self.seconds:02}" 
        return current_time 
 
# Thonny shell display 
class MyShellDisplay: 
    def __init__(self, my_clock, my_weather): 
        self.clock = my_clock 
        self.weather = my_weather 
        self.ip = "" 
         
    def setup_ip(self, my_ip): 
        self.ip = my_ip 
         
    def show(self): 
        print("IP:", self.ip) 
        print("Time:", self.clock.get_time()) 
        print("Temperature:", self.weather.get_fahrenheit()) 
        print("Humidity:", self.weather.get_humidity()) 
 
# Web Server 
class MyServer: 
    def __init__(self, ip, clock, weather): 
        self.ip = ip 
        self.port = 80 
        self.clock = clock 
        self.weather = weather 
        self.location = "Honolulu" 
        self.web_downloads = 0 
 
        self.connection = socket.socket() 
        self.connection.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1) 
        self.connection.bind((self.ip, self.port)) 
        self.connection.listen(1) 
        print("Web server listening on", self.ip) 
 
    def start(self): 
        while True: 
            client = self.connection.accept()[0] 
            request = str(client.recv(1024)) 
            if request[7] == ' ': 
                self.web_downloads += 1 
            self.weather.update() 
            html = self.webpage() 
            client.send(html) 
            client.close() 
 
    def webpage(self): 
        return f"""\
```

{{< spoiler text="Original PDF page 20" >}}

[![Original Lab 7, page 20, including all figures and original layout](source-pages/page-20.webp)](source-pages/page-20.webp)

{{< /spoiler >}}

<!-- Source page 21 -->

```text
HTTP/1.1 200 OK 
 
<!DOCTYPE html> 
<html> 
<body> 
<p> 
Aloha<br> 
Location: {self.location}<br> 
Time: {self.clock.get_time()}<br> 
Temp: {self.weather.get_fahrenheit()}<br> 
Humidity: {self.weather.get_humidity()}<br> 
Count: {self.web_downloads}<br> 
</p> 
</body> 
</html> 
""" 
 
# Main Setup 
try: 
    ip = do_connect() 
except KeyboardInterrupt: 
    machine.reset() 
 
weather = MyWeather() 
 
clock = MyClock() 
clock.init() 
 
if input("Run web server?(Y/N):") == "Y": 
    server = MyServer(ip, clock, weather) 
    server.start() 
else: 
    my_shell = MyShellDisplay(clock, weather) 
    my_shell.setup_ip(ip) 
    try: 
        while True: 
            clock.inc_sec() 
            weather.update() 
            my_shell.show() 
            utime.sleep(1) 
    except KeyboardInterrupt: 
        print("Shutting down...")
```
Task 1: Run multitask.py and make sure it works. Note that the clock is initialized by using TimeAPI. It can
take time for TimeAPI to respond, as long as a few tens of seconds.

Task 2: Upgrade the method inc_sec() in the class MyClock so that it increments the military time by 1
second properly, i.e., update the minutes and hours. Therefore, if the military time is 23:59:59 then
incrementing it by one second will leave the military time at 00:00:00.

Task 3: Use periodic timers and global flags to

- Increment the military time every second

{{< spoiler text="Original PDF page 21" >}}

[![Original Lab 7, page 21, including all figures and original layout](source-pages/page-21.webp)](source-pages/page-21.webp)

{{< /spoiler >}}

<!-- Source page 22 -->

- Update the temperature every 7.5 seconds

As a reminder, in the main routine, the loop should have a small delay, e.g., time.sleep(0.05). Without this
delay, the loop will run as fast as the CPU will allow, e.g., it will loop multiple times before global flags change.

Task 4: Collect temperature and humidity data from the DHT11 rather than the temperature from ADC(4).

Make sure that your DHT11 is connected properly to your Pico W. You can use the following test code.
```python
from machine import Pin 
import dht 
import time 
 
# Initialize DHT11 sensor on GPIO15 
sensor = dht.DHT11(Pin(14)) 
 
print("hello") 
while True: 
    try: 
        sensor.measure() 
        temp = sensor.temperature()  # Temperature in celsius 
        humidity = sensor.humidity() 
        print("Tmp:", temp, "C") 
        print("Hum:", humidity, "%") 
    except Exception as e: 
        print("Sensor error:", e) 
    time.sleep(2)
```
Task 5: Make the server run on the other core. At this point the weather data and current time should be
available on both the Thonny shell and web server.

Task 6: Use the OLED display rather than the Thonny shell to display the data. Then we have

- From the primary core, data is displayed on the OLED display, not on Thonny.

- From the other core, data is accessible from an Internet server.

Make sure that your OLED display is connected properly to your Pico W. You can use the following test code.
```python
# oled.py 
from machine import Pin, I2C 
from ssd1306 import SSD1306_I2C 
import utime 
 
# Create I2C bus (GP0 = SDA, GP1 = SCL) 
try: 
    i2c = I2C(0, sda=Pin(0), scl=Pin(1), freq=400000) 
except Exception as err: 
    print("Unable to instantiate i2c:", err) 
    raise 
 
# Initialize display
```

{{< spoiler text="Original PDF page 22" >}}

[![Original Lab 7, page 22, including all figures and original layout](source-pages/page-22.webp)](source-pages/page-22.webp)

{{< /spoiler >}}

<!-- Source page 23 -->

```python
try: 
    dsp = SSD1306_I2C(128, 64, i2c)  # 128 cols, 64 rows 
except Exception as err: 
    print("Unable to initialize OLED:", err) 
    raise 
 
while True: 
    dsp.fill(0) 
    dsp.text("128.255.123.227", 0, 0)  # IP address 
    line = 16 
    dsp.text("07-22-2024", 0, line)    # Date 
    dsp.text("12noon", 0, line + 10)   # Time 
    dsp.text("T: 100", 0, line + 20)   # Temperature 
    dsp.text("H: 100%", 0, line + 30)  # Humidity 
    dsp.show() 
    utime.sleep(1)
```
Task 7: Make it portable and battery powered. Now you have a ‘super cool clock’ that displays the temperature
and humidity as well as the time. Its data is accessible through the OLED display and as a web server.

[Link to an implementation of a super clock: PXL 20251021 000714695 - YouTube](https://www.youtube.com/shorts/PMtWvwadWzs)

Appendix A has a solution.

## 5 Mutual Exclusion Lock (Optional)

A computer thread is when a processor executes a program. The Pico W has two processor cores, so it can run
two threads. These threads execute the same program, or different parts of the same program, but share some
or all of the same memory and resources. The shared memory are often global variables.

If threads do not coordinate access to shared variables, there can be unintended consequences. The following
code is an example.

There are two threads: the main thread running on the primary core, and the secondary thread running on the
other core. The main thread repeatedly prints “hello”, and the secondary thread repeatedly prints “aloha”.
They print their message by calling the function

- `prn_buffer(msg)`: The function will copies a ‘msg’ into a memory buffer called `buffer[]`, which
holds five text characters. Then it prints the contents of the buffer.

The buffer is accessible to both threads, so if both threads access it at the same time, it can cause unexpected
consequences.

When the function copies ‘msg’ into the buffer it introduces random delays. These delays are introduced just
to make it more likely that that the unexpected consequences will occur.

The random delays realized by using a function `random.uniform(0.01,0.1)`, which returns a random value
between the values 0.01 and 0.1. This models the randomness in computation in larger processors. Actually, this is a

{{< spoiler text="Original PDF page 23" >}}

[![Original Lab 7, page 23, including all figures and original layout](source-pages/page-23.webp)](source-pages/page-23.webp)

{{< /spoiler >}}

<!-- Source page 24 -->

_pseudo random value. The distinction between a random and pseudo random value is beyond the scope of this lab, and_
will be discussed in future courses.

Here’s the code:
```python
import time 
import _thread 
 
oth_core_running = False 
buffer=[' ']*5  # Creates a char list of length 5 
 
def prn_buffer(msg): 
    import random 
    import time 
    global buffer 
    for i in range(len(msg)): 
        time.sleep(random.uniform(0.01,0.1)) 
        buffer[i]=msg[i] 
    print(buffer_to_string()) 
 
def oth_core(): 
    import time 
    global oth_core_running 
    aloha_msg = 'aloha' 
    oth_core_running = True 
    while oth_core_running: 
        prn_buffer(aloha_msg) 
        time.sleep(0.1) 
         
def buffer_to_string(): # Returns a text string of the buffer contents 
    global buffer 
    result = "" 
    for i in range(len(buffer)): 
        result=result+buffer[i] 
    return result 
 
_thread.start_new_thread(oth_core,()) 
 
try: 
    while True: 
        hello_msg="hello" 
        prn_buffer(hello_msg) 
        time.sleep(0.2) 
 
except KeyboardInterrupt:  # Control-C 
    oth_core_running=False 
    time.sleep(0.1)   # Wait for the other core to exit
```
We would expect the program will repeatedly print “hello” and “aloha” in some order, perhaps even a
random order, e.g.,
```text
aloha 
hello 
aloha
```

{{< spoiler text="Original PDF page 24" >}}

[![Original Lab 7, page 24, including all figures and original layout](source-pages/page-24.webp)](source-pages/page-24.webp)

{{< /spoiler >}}

<!-- Source page 25 -->

```text
hello 
aloha 
aloha 
hello 
hello
```
However, the actual output looks like this:
```text
aloha 
alolo 
heoha 
hello 
aloha 
aello 
aloha 
alolo 
aloha 
heoha
```
The output appears this way because "hello" and "aloha" are being written into the buffer simultaneously by
the two cores. Additionally, the timing of these writes is random, making the outcome unpredictable.

To correct this problem, we will modify the code in prn_buffer(msg)to ensure that only one core will write
into the buffer at any time. This will be accomplished using a mutual exclusion lock, or mutex lock.

A mutex lock (short for mutual exclusion lock) is a programming tool used to prevent multiple threads from
accessing a shared resource—like a variable, buffer, or file—at the same time. It ensures that only one thread
can enter a critical section of code at a time, avoiding race conditions and data corruption. In our example, the
critical section is when the cores write their ‘msg’ into the buffer.

You can think of a mutex lock as a “baton”, such as used in relay races. In a relay team, only the runner who has
the baton can run in the race. All the other runners are prevented from running. Since there is only one baton,
only one runner can run at a time.

The following code presents how prn_buffer(msg) is modified, shown in yellow. It uses a mutex lock, which
is called baton. The code demonstrates how the baton is acquired and released. Between the acquisition and
release is the critical section, which is a for-loop that writes into the buffer. This ensures that only one thread
can completely write a message into the buffer at any time.
```python
baton = _thread.allocate_lock()  # Create a baton 
 
def prn_buffer(msg): 
    import random 
    import time 
    global baton 
    global buffer 
    baton.acquire()  # Grab the baton when it becomes available 
    for i in range(len(msg)):  # Start of the critical section 
        time.sleep(random.uniform(0.01,0.1)) 
        buffer[i]=msg[i]        
    print(buffer_to_string())  # End of the critical section
```

{{< spoiler text="Original PDF page 25" >}}

[![Original Lab 7, page 25, including all figures and original layout](source-pages/page-25.webp)](source-pages/page-25.webp)

{{< /spoiler >}}

<!-- Source page 26 -->

```python
    baton.release()  # Release the baton
```
Now when the program is run, the output works properly:
```text
aloha 
hello 
aloha 
hello 
aloha 
hello 
aloha 
hello 
aloha
```
The critical section can be in different parts of the program, as shown below. Here, the function prn_buffer()
is removed, and replaced by its for-loop and print statements. The changes are shown in color.
```python
import time 
import _thread 
 
baton = _thread.allocate_lock() 
oth_core_running = False 
buffer=[' ']*5  # Creates a char list of length 5 
 
def oth_core(): 
    import time 
    import random 
    global buffer 
    global oth_core_running 
    aloha_msg = 'aloha' 
    oth_core_running = True 
    while oth_core_running: 
        baton.acquire() 
        for i in range(len(msg)):  # Start of the critical section 
            time.sleep(random.uniform(0.01,0.1)) 
            buffer[i]=aloha_msg[i] 
        print(buffer_to_string())  # End of the critical section 
        baton.release() 
        time.sleep(0.1) 
         
def buffer_to_string(): # Returns a text string of the buffer contents 
    global buffer 
    result = "" 
    for i in range(len(buffer)): 
        result=result+buffer[i] 
    return result 
 
_thread.start_new_thread(oth_core,()) 
 
try: 
    while True: 
        hello_msg="hello" 
        baton.acquire()
```

{{< spoiler text="Original PDF page 26" >}}

[![Original Lab 7, page 26, including all figures and original layout](source-pages/page-26.webp)](source-pages/page-26.webp)

{{< /spoiler >}}

<!-- Source page 27 -->

```python
        for i in range(len(msg)):  # Start of the critical section 
            time.sleep(random.uniform(0.01,0.1)) 
            buffer[i]=hello_msg[i] 
        print(buffer_to_string())  # End of the critical section 
        baton.release() 
        time.sleep(0.2) 
 
except KeyboardInterrupt:  # Control-C 
    oth_core_running=False 
    time.sleep(0.1)   # Wait for the other core to exit
```
View the following tutorial
Tutorial: Allow Thread to Complete Task (25 min)
[https://www.youtube.com/watch?v=Xm3chr1-hkY&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=71](https://www.youtube.com/watch?v=Xm3chr1-hkY&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=71)
It covers mutex locks.

Optional Task 8: Use mutual exclusion locks so that only one function can update the clock at any time.

See Appendix B which has an answer to Task 8.

{{< spoiler text="Original PDF page 27" >}}

[![Original Lab 7, page 27, including all figures and original layout](source-pages/page-27.webp)](source-pages/page-27.webp)

{{< /spoiler >}}

<!-- Source page 28 -->

## Appendix A Answer to Task 7
```python
import machine 
from machine import Timer, Pin, I2C 
import network, socket, dht, utime, urequests, _thread 
from ssd1306 import SSD1306_I2C 
from secrets import secrets 
from do_connect import do_connect 
 
# DHT11 Sensor Wrapper 
class MyWeather: 
    def __init__(self, pin_num): 
        self.sensor = dht.DHT11(Pin(pin_num)) 
        self.fahrenheit = 0.0 
        self.humidity = 0.0 
        self.changed = False 
        self.timer = Timer(-1) 
 
    def update(self): 
        try: 
            self.sensor.measure() 
            c = self.sensor.temperature() 
            self.fahrenheit = c * 9 / 5 + 32 
            self.humidity = self.sensor.humidity() 
        except Exception as e: 
            print("DHT11 error:", e) 
 
    def get_fahrenheit(self): 
        return f"{self.fahrenheit:03.1f}F" 
 
    def get_humidity(self): 
        return f"{self.humidity:03.1f}%" 
 
    def callback(self, t): 
        self.changed = True 
 
    def start(self): 
        self.timer.init(period=15000, mode=Timer.PERIODIC, callback=self.callback) 
 
    def stop(self): 
        self.timer.deinit() 
 
# Clock with Honolulu Time 
class MyClock: 
    def __init__(self): 
        self.hours = 0 
        self.minutes = 0 
        self.seconds = 0 
        self.changed = False 
        self.timer = Timer(-1) 
 
    def init(self): 
        try:
```

{{< spoiler text="Original PDF page 28" >}}

[![Original Lab 7, page 28, including all figures and original layout](source-pages/page-28.webp)](source-pages/page-28.webp)

{{< /spoiler >}}

<!-- Source page 29 -->

```python
            url = "https://timeapi.io/api/Time/current/zone?timeZone=Pacific/Honolulu" 
            response = urequests.get(url) 
            data = response.json() 
            self.hours = data["hour"] 
            self.minutes = data["minute"] 
            self.seconds = data["seconds"] 
        except Exception as e: 
            print("Clock init error:", e) 
 
    def inc_sec(self): 
        self.seconds += 1 
        if self.seconds >= 60: 
            self.seconds = 0 
            self.minutes += 1 
            if self.minutes >= 60: 
                self.minutes = 0 
                self.hours = (self.hours + 1) % 24 
 
    def get_time(self): 
        return f"{self.hours:02}:{self.minutes:02}:{self.seconds:02}" 
 
    def callback(self, t): 
        self.changed = True 
 
    def start(self): 
        self.timer.init(period=1000, mode=Timer.PERIODIC, callback=self.callback) 
 
    def stop(self): 
        self.timer.deinit() 
 
# OLED Display Manager 
class MyOLED: 
    def __init__(self, channel, sda_pin, scl_pin, clock, weather): 
        self.clock = clock 
        self.weather = weather 
        self.ip = "" 
 
        try: 
            i2c = I2C(channel, sda=Pin(sda_pin), scl=Pin(scl_pin), freq=400000) 
            self.dsp = SSD1306_I2C(128, 64, i2c) 
        except Exception as e: 
            print("OLED init error:", e) 
            raise 
 
    def set_ip(self, ip): 
        self.ip = ip 
 
    def update(self): 
        self.dsp.fill(0) 
        self.dsp.text(self.ip, 0, 0) 
        line = 16 
        self.dsp.text(self.clock.get_time(), 0, line) 
        self.dsp.text("T: " + self.weather.get_fahrenheit(), 0, line + 10) 
        self.dsp.text("H: " + self.weather.get_humidity(), 0, line + 20)
```

{{< spoiler text="Original PDF page 29" >}}

[![Original Lab 7, page 29, including all figures and original layout](source-pages/page-29.webp)](source-pages/page-29.webp)

{{< /spoiler >}}

<!-- Source page 30 -->

```python
        self.dsp.show() 
 
# Web Server 
class MyServer: 
    def __init__(self, ip, clock, weather): 
        self.ip = ip 
        self.port = 80 
        self.clock = clock 
        self.weather = weather 
        self.location = "Honolulu" 
        self.web_downloads = 0 
 
        self.connection = socket.socket() 
        self.connection.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1) 
        self.connection.bind((self.ip, self.port)) 
        self.connection.listen(1) 
        print("Web server listening on", self.ip) 
 
    def start(self): 
        while True: 
            client = self.connection.accept()[0] 
            request = str(client.recv(1024)) 
            if request[7] == ' ': 
                self.web_downloads += 1 
            html = self.webpage() 
            client.send(html) 
            client.close() 
 
    def webpage(self): 
        return f"""\ 
HTTP/1.1 200 OK 
 
<!DOCTYPE html> 
<html> 
<body> 
<p> 
Aloha<br> 
Location: {self.location}<br> 
Time: {self.clock.get_time()}<br> 
Temp: {self.weather.get_fahrenheit()}<br> 
Humidity: {self.weather.get_humidity()}<br> 
Count: {self.web_downloads}<br> 
</p> 
</body> 
</html> 
""" 
 
# Main Setup 
try: 
    ip = do_connect() 
except KeyboardInterrupt: 
    machine.reset() 
 
weather = MyWeather(14) 
weather.start()
```

{{< spoiler text="Original PDF page 30" >}}

[![Original Lab 7, page 30, including all figures and original layout](source-pages/page-30.webp)](source-pages/page-30.webp)

{{< /spoiler >}}

<!-- Source page 31 -->

```python
clock = MyClock() 
clock.init() 
clock.start() 
 
oled = MyOLED(0, 0, 1, clock, weather) 
oled.set_ip(ip) 
 
server = MyServer(ip, clock, weather) 
_thread.start_new_thread(server.start, ()) 
 
# Main Loop 
try: 
    while True: 
        change_oled = False 
        if clock.changed: 
            clock.inc_sec() 
            clock.changed = False 
            change_oled = True 
        if weather.changed: 
            weather.update() 
            weather.changed = False 
            change_oled = True 
        if change_oled: 
            oled.update() 
        utime.sleep(0.1) 
except KeyboardInterrupt: 
    print("Shutting down...") 
    weather.stop() 
    clock.stop()
```
## Appendix B Answer to Task 8

This answer assumes Appendix A. Within the MyClock class, we use a mutual exclusion lock to ensure that only
one thread will access the clock at any time.
```python
    def inc_sec(self): 
        self.baton.acquire() 
        self.seconds += 1 
        if self.seconds >= 60: 
            self.seconds = 0 
            self.minutes += 1 
            if self.minutes >= 60: 
                self.minutes = 0 
                self.hours = (self.hours + 1) % 24 
        self.baton.release() 
 
    def get_time(self): 
        self.baton.acquire( 
        return f"{self.hours:02}:{self.minutes:02}:{self.seconds:02}" 
        self.baton.release()
```
If we neglect this, there is some chance that the clock will become corrupted, and thereafter will remain
incorrect, or the clock will be read while it’s being updated.

---

[All Pico W labs](../) · [Original PDF](original.pdf)

{{< spoiler text="Original PDF page 31" >}}

[![Original Lab 7, page 31, including all figures and original layout](source-pages/page-31.webp)](source-pages/page-31.webp)

{{< /spoiler >}}


## Conversion notes (editorial)

This is a faithful transcription of Galen Sasaki’s handout, including its solution appendices. Code has not been tested on a Pico W. The original examples contain these inconsistencies:

- The debounce constant is 200 ms, while one comment says 100 ms (page 5).
- Some examples contain curly quotation marks, inconsistent `num_sec`/`num_secs` names, and timer initializations that call functions instead of passing callback references (pages 7–13).
- The DHT11 comment says GPIO15 while the code uses GPIO14 (page 22); Appendix A uses a 15-second weather timer although Task 3 asks for 7.5 seconds (page 28).
- The expanded mutex example refers to an undefined `msg`, and the main routine uses `random` without importing it there (pages 26–27).
- Appendix B has an incomplete `self.baton.acquire(` call, no shown initialization of `self.baton`, and a release statement after a return (page 31).

These source issues are retained for traceability. Line wrapping, code indentation, and table layout were repaired during conversion without changing the source algorithms.
