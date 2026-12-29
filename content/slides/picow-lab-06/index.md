---
title: "Pico W Lab 6: Internet and Performance"
summary: "Classroom overview: a remote weather station, modular code, recursion, and measured algorithm performance."
date: 2026-12-29
type: slides
draft: false
slides:
  theme: white
---

# Lab 6 · Internet and Performance

## Laboratory overview

G. Sasaki · Raspberry Pi Pico W laboratories

Build a connected device, then examine how its software uses time and memory.

---

## Two goals for this laboratory

- Tasks 1–3: turn Internet data into a remote weather station.
- Tasks 4–5: understand recursion through small examples.
- Tasks 6–7: compare algorithms using measured runtimes.

**Discuss:** Can two correct programs have very different costs?

---

## Prepare the workspace

- Pico W, breadboard, and the lab’s rechargeable battery setup.
- Reuse the OLED display for the remote station.
- Prepare Wi-Fi access, Thonny, and the supplied Python files.
- Keep Wi-Fi and OpenWeather credentials in local `secrets.py`.

Published examples retain `YOUR_WIFI_SSID`, `YOUR_WIFI_PASSWORD`, and `YOUR_OPENWEATHER_API_KEY`.

---

## Task 1 · Astronaut warmup

- Complete the Internet-connection tutorial.
- Request astronaut data and parse the JSON response.
- Display each person’s name and spacecraft.
- Compare the response structure with the time data from Lab 5.

**Checkpoint:** Confirm the network connection before examining the data.

---

## Task 2 · Build a sensorless weather station

- Set up your own OpenWeather account and API key.
- Create `weather.py` and request weather for the chosen location.
- Extract date, time, temperature, and humidity.
- Explain why this station needs no local temperature sensor.

**Check:** Distinguish the observation timestamp from the request time.

---

## Task 2 · Turn working code into modules

- Store local settings in `secrets.py`.
- Put reusable Wi-Fi connection logic in `do_connect.py`.
- Test the connection module with a short program.
- Rewrite the weather program to use the module.

**Discuss:** Which responsibility belongs in each file?

---

## Task 3 · Make the station independent

- Use battery power and start automatically without Thonny.
- Show the IP address and weather information on the OLED.
- Serve a weather page on port 80.
- Integrate the supplied weather, server, and display modules.

**Checkpoint:** Demonstrate a start after disconnecting from the laptop.

---

## Task 3 · Follow one browser request

- A client requests the station’s web page.
- The station requests updated weather data.
- It updates the OLED and returns a web page.
- A request counter helps confirm that the server is active.

**Predict:** Why might two requests show identical weather readings?

---

## Task 4 · Compare factorial functions

- Run the supplied `factorial.py`.
- Compare the iterative and recursive versions.
- Locate the base cases for 0 and 1.
- Trace how each call returns its result to the previous call.

**Try:** Explain the call sequence for the factorial of 4.

---

## Task 5 · Generate balanced parentheses

![Recursive branches that generate balanced parentheses](../../docs/labs/picow/lab_06/images/figure-p20-01.png)

- Run the supplied `recursion.py`.
- Follow a branch from the empty string to one complete result.

---

## Task 5 · Count, generate, and check

- Compare the number of results with the counting function.
- Identify when another opening parenthesis is allowed.
- Identify when a closing parenthesis is allowed.
- Explain why a branch must eventually stop.

**Check:** What prevents an invalid prefix such as `)(`?

---

## Task 6 · Improve integer multiplication

- Compare repeated addition with addition-and-shift methods.
- Verify that every method produces the same product.
- Improve `smart_mult2()` by stopping when its remaining multiplier is zero.
- Use the operand-order optimization described in the handout.

The supplied download is named `multipy.py`; the handout calls it `multiply.py`.

---

## Task 6 · Measure the work

Excerpt from the handout’s timing helper:

```python
start = time.ticks_us()
result = algorithm(x, y)
end = time.ticks_us()
elapsed = time.ticks_diff(end, start)
```

- Time the same inputs for each algorithm.
- Check the result as well as the elapsed time.
- Use `ticks_diff()` to handle timer wraparound.

---

## Task 7 · Compare sorting algorithms

![Quicksort partitioning example from the Lab 6 handout](../../docs/labs/picow/lab_06/images/figure-p28-01.png)

- Run `sorting.py`: selection sort, bubble sort, and quicksort.
- Compare runtimes on the program’s 1,000 generated values.
- Verify that each result is sorted before comparing speed.

---

## Performance includes memory

- Input lists occupy memory, even before processing starts.
- Each active function call needs a stack frame.
- Deep recursion can exhaust the available stack.
- Debug connection, data, display, and algorithm issues separately.

**Discuss:** When might a faster approach need more memory?

---

## Continue in the full handout

- [Full Lab 6 handout](../../docs/labs/picow/lab_06/): requirements, modules, exercises, and solutions.
- [Original PDF](../../docs/labs/picow/lab_06/original.pdf): complete source with published credential placeholders.
- [Supplied Python files](../../docs/labs/picow/code-files/): original programs and filenames.
- Demonstrate the remote station and explain one measured algorithm comparison.

Overview based on G. Sasaki’s October 8, 2025 handout.
