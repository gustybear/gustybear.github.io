# Lab 3: Design and Verify FPGA PWM

**ECE x396/x496 SpiderX workbook. Weeks 3-4.** Plan for 6-8 hours per week, including scheduled lab time. Team: __________ Student names: __________ Date: __________

Build one pulse-width-modulation (PWM) channel that can be tested without moving a joint. Your goal is a measured, explainable timing circuit, ready for Linux integration in Lab 4. A successful simulation is the first checkpoint; an isolated electrical measurement is the second.

This is a planning release. The instructor must validate the installed reference design, electrical connections, and operating limits before hardware use. The activities below have not been physically validated on your assigned robot.

## Objectives and preparation

By the end of this lab, you should be able to:

- Convert a documented clock frequency, frame period, and pulse width into integer counter values.
- Design a PWM channel with bounded commands, frame-boundary updates, and explicit reset and rearm behavior.
- Write a self-checking testbench that checks timing and invalid-command behavior.
- Interpret timing constraints and implementation reports, then compare simulation with measured output.

Complete Labs 1 and 2 first. Bring your baseline version record and joint-calibration limits. Use a supported workstation, the instructor-approved Quartus project and simulator, source control, an oscilloscope or logic analyzer, and the instructor's isolated-output test fixture. The SpiderX reference system uses FPGA-generated commands for its 18 servos; this lab replaces only a test channel, not the complete robot controller.

**Hardware rule:** Disconnect the test signal from all actuators during development. Do not modify the servo motor card's protection circuitry. A low PWM output is a signal state, not proof of power removal or a guaranteed mechanical stop. Support the robot and preserve access to its power disconnect whenever an actuator is later connected.

## Before lab

Answer these questions before editing RTL:

1. What determines the difference between PWM frame period and high-pulse duration?
2. Why can changing the active pulse width halfway through a frame create an unintended pulse?
3. How can a counter that counts from zero introduce an off-by-one error?
4. What does a passing static timing report establish? What mechanical behavior does it leave untested?
5. Where, in your verified baseline, are the clock source, output pin, electrical standard, and allowable pulse bounds defined?

Record actual values from the instructor-approved configuration. Never substitute a generic servo pulse range or an assumed frame rate.

| Configuration item | Verified value and unit | Source file or record |
| --- | --- | --- |
| FPGA clock frequency | __________ | __________ |
| Frame period and period ticks | __________ | __________ |
| Minimum and maximum pulse ticks | __________ | __________ |
| Approved initial pulse ticks | __________ | __________ |
| Isolated test output and I/O standard | __________ | __________ |
| Instrument timing uncertainty | __________ | __________ |

Use `period_ticks = round(frame_seconds * clock_hz)` and `pulse_ticks = round(pulse_seconds * clock_hz)` as conversion rules. Report the resulting quantization error. Check that all permitted pulse counts are positive and smaller than the period count. Select counter width to represent every required count without overflow; document the calculation.

## Part A: Write the interface contract

1. Create a branch and a new PWM module. Retain the instructor's working project and bitstream for recovery. Record the baseline revision and your starting commit.
2. Define inputs for clock, synchronized reset, inhibit, arm request, command-valid, and requested pulse ticks. Define outputs for PWM, armed status, and a command-error indication. These are lab design signals, not claims about the vendor register interface.
3. Specify command behavior: a valid request updates a pending width; an invalid request leaves the pending and active widths unchanged and raises an error indication. When several valid requests arrive before the next frame, the latest accepted request wins. A request coincident with a frame boundary takes effect at the following boundary; use this rule consistently in the testbench.
4. Specify the stop path: reset or inhibit forces PWM low and clears armed status and any pending arm request on the next clock edge. After inhibit is released, latch a fresh arm-request strobe until the next frame boundary; restore operation there using a verified valid pending width. Reset initializes that width to the approved value. Ignore arm strobes while inhibited. Holding an old external arm control high must not automatically restart operation; the wrapper must require a new release-and-press event.
5. Document how the instructor's test wrapper synchronizes external controls and creates single-cycle request strobes. Do not connect asynchronous switches directly to the PWM state machine.

**Checkpoint A:** Explain the timing contract to a partner. Draw one normal frame and one inhibited frame, labeling edges, active width, pending width, and rearm. Partner initials: __________

## Part B: Implement and simulate

1. Implement a free-running frame counter that counts `0` through `period_ticks - 1` and then returns to zero. Use one clock domain; use enables rather than creating a new clock in ordinary logic.
2. Generate the high interval from the active width and counter. Keep active and pending widths separate. Apply reset and inhibit with higher priority than arming or PWM generation. Use explicit widths and unsigned comparisons for tick counters.
3. Add a self-checking testbench. Count high clock intervals and frame intervals directly; do not rely only on visually plausible waveforms. Use deliberately small legal simulation parameters for fast corner-case tests, then repeat with the approved hardware parameters.
4. Exercise the matrix below. Include commands one tick before, exactly at, and one tick after a boundary. Test minimum, midpoint, and maximum permitted widths. Submit assertion messages and a waveform for one deliberately injected RTL defect, followed by the corrected result.
5. Run at least 100 consecutive armed frames for each legal width, plus at least 20 changes at different frame phases. Save the test seed if randomized stimulus is used.

| Test case | Required result | Observed evidence |
| --- | --- | --- |
| Reset during a high pulse | PWM low and disarmed by next edge | __________ |
| Inhibit during a high pulse | Low by next edge; no automatic restart | __________ |
| Fresh arm after inhibit | First complete pulse starts at boundary | __________ |
| Three legal widths | Exactly requested high ticks each full frame | __________ |
| Mid-frame valid update | Current pulse unchanged; contract obeyed | __________ |
| Below/above permitted range | Error; active and pending values unchanged | __________ |
| Multiple pending requests | Latest valid request wins | __________ |
| Long run and counter rollover | Exact period; no extra or missing edges | __________ |

For intentionally interrupted frames, check the stop rule instead of demanding a full pulse. For all uninterrupted frames, the pass criterion is zero tick-count mismatches and zero failed assertions. A testbench that never arms the module is not a valid pass.

## Part C: Compile and measure one isolated output

1. Connect your module only to the instructor-approved test wrapper and isolated output. Review the top-level port, pin assignment, I/O voltage standard, and return-ground connection with the instructor. Keep every servo disconnected from this signal.
2. Verify the clock constraint matches the actual clock. Inspect unconstrained paths, clock warnings, reset handling, and resource use. Explain every remaining warning. Do not apply false-path constraints simply to make a report pass.
3. Compile and record the timing result and logic/register usage. The design must meet the selected clock requirement with no unexplained unconstrained functional paths. Receive instructor signoff before programming.
4. Measure at least 20 frames at each of the three legal widths. Record period, high duration, and observed spread. Convert ticks back to time with the verified clock. Declare a measurement tolerance from clock accuracy and instrument uncertainty before comparing results.
5. Exercise inhibit and fresh rearm at the isolated output. Capture both traces. Do not claim that this establishes joint stopping time or servo position accuracy.

| Width setting | Expected high time | Measured range | Pass and trace ID |
| --- | --- | --- | --- |
| Minimum | __________ | __________ | __________ |
| Midpoint | __________ | __________ | __________ |
| Maximum | __________ | __________ | __________ |

**Checkpoint B:** Simulation passed: __________ Timing reviewed: __________ Pin/fixture reviewed: __________ Electrical measurements passed: __________

Actuator testing is optional and requires instructor approval, the Lab 2 limits, a supported robot, and one joint only. Completing the isolated-output experiment fully satisfies this lab's hardware requirement.

## Analysis and troubleshooting

Explain your counter-width choice, maximum timing quantization error, and why pending registers prevent mid-pulse changes. Compare simulation tick accuracy with instrument uncertainty. Explain why a measured command pulse does not establish the actual joint angle. Describe what additional interface information Lab 4 will need.

If no pulse appears, check armed status and inhibit before changing pins. If every duration is consistently scaled, inspect the clock frequency and constraint. If one cycle is too long or short, inspect counter rollover and comparison endpoints. If updates distort pulses, inspect assignment priority and active/pending separation. Resolve simulation defects before repeating hardware tests.

## Submission and assessment

Submit RTL, testbench and run instructions; configuration worksheet; annotated waveforms; implementation and timing reports; electrical measurements; short analysis; and individual contributions. Include the final commit identifier and recovery instructions.

If an AI assistant helped, identify the files or suggestions used, explain what you changed, and attach independent test evidence. Never treat generated pin assignments or pulse bounds as authoritative.

| Assessed work | Points |
| --- | --- |
| Interface contract and tick calculations | 15 |
| RTL correctness and controlled restart | 25 |
| Self-checking coverage and defect demonstration | 25 |
| Constraints, compilation, and isolated measurements | 20 |
| Analysis, reproducibility, and contributions | 15 |
| **Total** | **100** |

**x496 extension:** Implement two isolated channels sharing a frame counter with independent pending widths. Compare resource use with two complete single-channel instances and demonstrate that simultaneous updates preserve channel independence. Keep actuator wiring unchanged.

## Reference material

- [Terasic SpiderX resources and source package](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=4#contents).
- [Terasic Spider Programming Guide](https://www.terasic.com.tw/cgi-bin/page/archive_download.pl?Language=English&No=1334&FID=df828d3309665f13eb1da625a1eb4d2a). Consult the reference PWM architecture; this lab's interface contract is a teaching design, not a quotation of the vendor implementation.
