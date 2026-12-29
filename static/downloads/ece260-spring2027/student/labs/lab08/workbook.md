# Lab 08 — Binary Simon: A Sequence-Game FSM

**Downloads:** [Starter ZIP](https://gustybear.github.io/downloads/ece260-spring2027/ece260-lab08-starter.zip) · [Markdown workbook](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab08/workbook.md) · [Report template](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab08/report-template.md)

**Editable RTL templates:** [`rtl/lab08_controller.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab08/rtl/lab08_controller.sv)  
**Testbench:** [`sim/tb_lab08.sv`](https://gustybear.github.io/downloads/ece260-spring2027/student/labs/lab08/sim/tb_lab08.sv)

[Setup and Basys 3 build flow](https://gustybear.github.io/docs/labs/ece260-spring2027/setup/) · [Week 8 lecture notes](https://gustybear.github.io/docs/lectures/course_ece260_2027_spring/week_08/) · [All lab workbooks](https://gustybear.github.io/docs/labs/ece260-spring2027/)

The starter ZIP contains this workbook, unfinished RTL solution templates, supplied support modules, self-checking testbenches, board constraints, build/export scripts and a blank report template. Completed solutions are not included. Unzip it and run commands from its `student` directory.

## Link to ECE 161

**Revisit:** [Pico W Lab 3: Digital Circuits and Objects](https://gustybear.github.io/docs/labs/picow/lab_03/) · [Pico W Lab 7: Multitasking](https://gustybear.github.io/docs/labs/picow/lab_07/).

A small interactive program tracks a phase and responds to buttons. The Binary Simon game makes those phases explicit as states and clocked transitions.

**Transfer checkpoint:** Translate one game phase into state, outputs and a transition condition; avoid treating elapsed waiting time as a blocking software delay.

[ECE 161: Introduction to Computer Engineering Laboratories](https://gustybear.github.io/teaching/course_ece161_proposed/) is proposed and is helpful preparation, not a prerequisite for this offering. Use [Pico W Lab 8: GitHub](https://gustybear.github.io/docs/labs/picow/lab_08/) to preserve a reproducible revision and [Pico W Lab 9: AI Tools](https://gustybear.github.io/docs/labs/picow/lab_09/) to document and independently check any AI assistance. Submit through the course's private submission channel; do not publish completed lab solutions in a public repository.

**ECE 260; March 2, 2027; One 165-minute meeting; 10 points**

## The engineering task

Build a memory-game controller adapted from the instructor's Pico W Lab 3. The FPGA shows **1, 0, 1, 1**, with gaps, then accepts four response bits. A correct sequence wins; an incorrect or ambiguous response loses. Display timing and button conditioning are supplied.

You will distinguish state from events, implement a transition table, and verify held-button and reset behavior. Edit only `rtl/lab08_controller.sv`. Supplied `lab08_core` creates edge events from debounced levels; the board wrapper connects Basys 3. Use the board clock, never a button or delay loop.

## Connection to ECE 161, without a prerequisite

Pico W Binary Simon displays a pattern and reads buttons in software. Here circuits retain state and update together on clock edges; a software loop iteration is not a clock cycle. No earlier lab or Pico W is needed. Trace: display 1011; enter 1, 0, 1, 1; index advances 0→1→2→3, then WIN. Entering 0 first instead causes immediate LOSE.

## Preparation — 30–45 minutes

1. Read the common **Start Here** guide and select its simulation/build route for your computer. Reopen the previous lab's clocked-register example.
2. Draw six boxes for IDLE, SHOW, GAP, INPUT_KEYS, WIN, and LOSE. Add the transitions in the table below.
3. Explain in two sentences why a level that stays high for ten clock cycles must not count as ten responses.
4. Predict the LED pattern for the first symbol, the following gap, and the input phase. Complete the expected column in the results table before running the simulator.

## Exact interface and timing contract

The core uses the 100 MHz board clock. `rst` is a synchronous, active-high reset; it takes priority over every request. Inputs to the core are synchronous and stable before the sampling edge. The board wrapper provides that conditioning for physical buttons. All core outputs describe the state **after** the most recent rising edge.

| Core signal | Meaning |
| --- | --- |
| `show_tick` | A one-clock enable advancing one SHOW or GAP interval; it is not a second clock |
| `start_level` | Debounced start-button level; its rising event requests a game |
| `zero_level`, `one_level` | Debounced response levels; only a new rising event can enter a bit |
| `show_on`, `show_bit` | When `show_on=1`, display the indicated bit; otherwise the symbol indicators are blank |
| `accepting` | High only in INPUT_KEYS |
| `won`, `lost` | Mutually exclusive terminal-state indicators |
| `step_index[1:0]` | Symbol or response index, zero through three |
| `state_code[2:0]` | IDLE=0, SHOW=1, GAP=2, INPUT_KEYS=3, WIN=4, LOSE=5 |
| `active` | High in SHOW, GAP, or INPUT_KEYS |

The event encoder remembers button levels on **every** clock, including SHOW/GAP. A key held into INPUT_KEYS cannot become a new response: release and press again. Starting while a key is held creates no later automatic response.

| Current state | Condition sampled at the edge | Next state / index action |
| --- | --- | --- |
| IDLE, WIN, or LOSE | New start event | SHOW, index=0 |
| IDLE, WIN, or LOSE | Otherwise | Hold |
| SHOW | `show_tick=1` | GAP, same index |
| SHOW | Otherwise | Hold |
| GAP | Tick and index<3 | SHOW, increment index |
| GAP | Tick and index=3 | INPUT_KEYS, index=0 |
| INPUT_KEYS | No new response event | Hold |
| INPUT_KEYS | Any response event while both levels are high | LOSE |
| INPUT_KEYS | A single new response that differs from expected bit | LOSE |
| INPUT_KEYS | Correct response and index<3 | Remain INPUT_KEYS; increment index |
| INPUT_KEYS | Correct response and index=3 | WIN |
| Any state | Reset | IDLE, index=0 |

A start event during SHOW, GAP, or INPUT_KEYS is ignored and is not queued. Response events during SHOW/GAP are ignored. WIN and LOSE persist until a new start or reset. The sequence is the four-bit constant `1011`, most-significant bit first. Invalid state encodings recover to IDLE with index zero.

The board supplies a tick every 0.5 seconds. Each displayed symbol is followed by one blank interval, including the fourth symbol. The divider free-runs: the **first** visible interval after start may be shorter than 0.5 seconds; subsequent intervals are full-length. Simulation supplies ticks directly and does not wait real seconds. No arbitrary `#` delay belongs in the controller.

## In-lab procedure

1. **Establish a baseline — 15 minutes.** Find the controller, edge encoder, and wrapper. Run `tb_lab08` using the common runner. The template deliberately stays IDLE; its first-start test must fail. Save that diagnostic.
2. **Trace before coding — 20 minutes.** Trace start, four SHOW/GAP pairs, and four responses. List which registers change at each transition. Explain why index changes at the end of a GAP, not at the end of SHOW.
3. **Complete the controller — 45 minutes.** Fill the marked cases for `next_state` and `next_index`. Retain default assignments so no combinational latch is inferred. Keep reset and state-register updates in the supplied clocked process. The output decoding is supplied to focus the task on transitions.
4. **Verify — 35 minutes.** Run the provided tests and inspect a waveform containing state, index, events, and terminal outputs. Fix the first failure before continuing. Record the expected visible sequence independently of the source constant.
5. **Add an independent case — 15 minutes.** At the marked testbench location, reset while both response keys are held, release the keys, and complete a new game. State which edge counts as the first new press. Do not weaken or delete existing checks.
6. **Implement and demonstrate — 20 minutes.** Use the common build/program route. Confirm the selected top is `lab08_top`. Demonstrate a win, a loss, a held key, and reset during play. Reserve the remaining time for checkoff or recovery.

## Board operation

| Control / indicator | Function |
| --- | --- |
| Center button, `btn[0]` | Reset |
| Up button, `btn[1]` | Start or restart |
| Left button, `btn[2]` | Enter zero |
| Right button, `btn[3]` | Enter one |
| LED0 / LED1 | Displayed zero / one; both off during GAP |
| LED2 | Ready for player input |
| LED3 / LED4 | WIN / LOSE |
| LED6:5 | Current index in binary |
| LED10:8; LED11 | State code; active-game flag |
| Seven-segment display | Hex state and index, arranged as `00SI` |

Switches and the down button are unused. Wait until LED2 is on before responding. Press and release each key deliberately. Physical press times include the supplied debounce delay; the core simulation checks logical clock-edge behavior, not switch mechanics.

## Evidence and results

| Experiment | Expected | Observed / evidence |
| --- | --- | --- |
| Display sequence and gaps | 1, blank, 0, blank, 1, blank, 1, blank | |
| Responses 1011 | WIN after exactly four new response events | |
| First response 0 | Immediate LOSE | |
| Both keys newly pressed together | LOSE | |
| Hold first correct key for several cycles | Index advances once | |
| Hold a key across display→entry | No response until release/repress | |
| Reset during SHOW and during INPUT_KEYS | IDLE and index zero | |
| Your added reset/held-key test | Write the expected trace | |

Submit the edited controller, testbench addition, complete checker output, one annotated waveform, and 150–250 words addressing the questions. Retain a meaningful source revision in the course repository; use the common beginner workflow if you have not used Git before.

## Questions, checkoff, and rubric

Explain: (1) Why is GAP a state rather than a software sleep? (2) What prevents a held button from counting repeatedly? (3) Why must the encoder continue observing keys during the display? (4) Which state/index transitions would a wrong sequence-bit ordering corrupt? If you used AI assistance, identify one suggestion and the independent test you used to evaluate it.

At checkoff, reproduce one failure from the initial template, show the final PASS, play the game, and explain one transition without reading the solution.

| Assessment | Points |
| --- | ---: |
| State table, trace, and complete transition logic | 3 |
| Existing tests, independent addition, and waveform evidence | 4 |
| Board demonstration or instructor-approved reproducible fallback | 2 |
| Explanation and reproducible source revision | 1 |

**Optional extension:** configure the sequence between games or add rounds. Specify acceptance timing and tests first. Random generation, sound, networking, and OLED work are not required.
