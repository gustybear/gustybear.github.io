# Lab 8: Build and Evaluate a Robotic System

**Weeks 13-15. ECE x396/x496. Planning edition, December 18, 2026.**

**Team:** ____________________ **Members:** ____________________

**Robot ID:** ____________________ **Baseline commit:** ____________________

Develop one useful improvement to SpiderX and show, through repeatable measurements, what it changes. Your final demonstration must connect a requirement to an implementation and then to evidence. A well-explained negative result is acceptable; an unsupported performance claim is not.

Complete Labs 1-7 first. Allow 6-8 hours per week, including scheduled lab time. Before physical testing, the instructor must commission the hardware, software image, calibration limits, and emergency procedure. Course arrangements remain provisional.

## Learning outcomes

By the end of this lab, you will be able to:

- Define a testable system requirement and select a meaningful baseline.
- Integrate Linux software, FPGA logic, motion, and sensing within a bounded scope.
- Design matched experiments and distinguish electrical timing from physical behavior.
- Explain failures, uncertainty, design tradeoffs, and individual contributions.
- Hand another team a reproducible build and demonstration procedure.

## Equipment and starting evidence

Use the course SpiderX, its DE10-Nano, 18 servos, motor card, supported workstation, validated power arrangement, support stand, and clear test area. Use a ruler, floor markings, timer or recorded video for motion measurements; a shared logic analyzer or oscilloscope is needed only when electrical timing is your metric. No additional robot sensor is required.

Bring your calibration table, tested software and FPGA builds, interface map, gait bounds, sensor characterization, command-loss tests, and recovery instructions. Keep the motor card's protective functions enabled. Do not copy register addresses, pin assignments, or servo limits from a different board or an unverified example.

## Prelab: choose one question

Choose a scope that fits three weeks. Complete the proposal worksheet before changing the baseline.

| Direction | Example question | Primary evidence |
| --- | --- | --- |
| Gait tuning | Does reduced stride improve repeatability? | Traversal time, lateral drift, successful trials |
| Timing comparison | Does FPGA buffering reduce update variation? | Same-clock timing traces and FPGA resource use |
| Sensor supervision | Does hysteresis reduce false tilt alerts? | Stationary labeled poses and response records |
| Watchdog extension | Does an independent watchdog detect a stalled application? | Supported bench fault-injection traces |

The onboard accelerometer supports gravity-based tilt estimates under stationary or sufficiently slow conditions; it does not provide reliable full orientation during walking. Servo commands are not measured joint angles. A PWM transition is not evidence that a joint reached its target. State these limits wherever they affect your chosen metric.

| Proposal item | Team response |
| --- | --- |
| Question and predicted effect | |
| Baseline and exactly one main change | |
| Primary metric, units, and instrument | |
| Secondary cost or tradeoff | |
| Success threshold and reason | |
| Failure and early-stop conditions | |
| Controlled conditions and trial order | |
| Measurement uncertainty and limitations | |

Before review: What would contradict your hypothesis? Could your metric improve without improving the robot? What can you complete without the robot?

## Week 13: agree on a reproducible experiment

1. **Demonstrate the baseline.** Rebuild the last working revision and perform its relevant supported check. Record application, FPGA, configuration, and calibration identifiers. If the baseline fails, diagnose it before developing the extension.
2. **Define one primary requirement.** Write a numerical acceptance criterion using your measured baseline or an instructor-approved design requirement. Do not present a student-selected threshold as a manufacturer limit. Include a secondary metric that exposes a tradeoff, such as resource use, false alarms, drift, or response delay.
3. **Draw the system boundary.** Identify inputs, state, outputs, and the location of each change. Mark which measurements come from Linux, FPGA signals, an external instrument, or manual observation. Describe where a lost command or stalled process is detected.
4. **Specify the protocol.** Use at least five baseline trials and five modified trials under matched conditions. Alternate baseline and modified configurations when practical. Keep surface, route, start pose, approved speed limits, battery condition, sensor mounting, and measurement method comparable. Log departures rather than hiding them.
5. **Obtain the proposal checkoff.** Present the worksheet, test steps, allocation of responsibilities, recovery method, and a fallback scope. Freeze the protocol before collecting final results. Document any later change and its reason.

**Checkoff A:** Instructor initials ______ Date ______ Requirement and protocol accepted ______

## Week 14: implement and review the prototype

6. **Change one subsystem at a time.** Develop against mocks, saved sensor data, or RTL simulation first. Add tests for invalid inputs, boundary values, reset, and the failure relevant to your project. Review AI-assisted code as carefully as other code; retain the test that checks its intended behavior.
7. **Verify interfaces before actuation.** Compare generated headers, register widths, clock assumptions, units, and configuration bounds with the installed design. Measure newly generated signals without moving the robot first. Restore the baseline if the interface cannot be explained.
8. **Perform a supported prototype test.** Keep the body supported and disconnect reachable. Check the existing command-loss response and explicit rearming procedure. A Linux-only timeout does not protect against a crashed Linux control process; an independent FPGA watchdog must be tested separately if claimed.
9. **Review the first evidence.** Show one trace or trial record, including an unsuccessful case. Explain whether it establishes software behavior, electrical output, or mechanical performance. Do not use simulated data as a substitute for a claimed physical result.
10. **Freeze both revisions.** Tag or otherwise identify baseline and modified source revisions, builds, and parameter files. Record the chosen protocol and trial order. Save a recovery copy that another teammate can restore.

Do not assume that disabling PWM produces a safe standing robot: removing servo torque can collapse it. Use the locally validated stop behavior, support the body before power removal when feasible, and use the emergency disconnect when required. Do not command an automatic recovery posture from an unstable body position.

**Checkoff B:** Instructor initials ______ Date ______ Prototype and test readiness accepted ______

## Week 15: measure, explain, and hand over

11. **Run the matched trials.** Collect at least five trials per configuration. Record all attempts, including failures and aborted runs. Mark an excluded run and its reason; do not quietly replace unfavorable measurements. A safety stop ends that attempt and remains in the record.
12. **Summarize the evidence.** Report each trial, a mean or median, and a measure of spread such as range. Report success as a count with its denominator. Compute the change between configurations using consistent units. Compare its size with measurement resolution and trial variation; five trials do not establish broad reliability.
13. **Demonstrate and transfer.** Prepare a five-minute demonstration and a short report. Have a teammate who did not write the deployment instructions follow them. Record any missing step and fix it before submission. If hardware access prevents a physical experiment, label the result accordingly and document what remains untested.

| Pair | Baseline primary metric | Modified primary metric | Outcome or failure | Conditions or log ID |
| --- | --- | --- | --- | --- |
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |

| Acceptance item | Evidence location | Result |
| --- | --- | --- |
| Both revisions build from instructions | | |
| Required boundary and fault tests pass | | |
| At least 5 trials per configuration recorded | | |
| Primary and tradeoff metrics reported | | |
| Stop, recovery, and rearm demonstrated | | |
| Another teammate reproduces the procedure | | |

**Checkoff C:** Instructor initials ______ Date ______ Final demonstration completed ______

## Analysis and troubleshooting

Answer in the report: Did the evidence support the hypothesis? Which result is most sensitive to measurement error? What failed, and why? What would you test with another week? Which claims cannot be supported with the available sensors?

If results vary unexpectedly, inspect calibration, surface, supply condition, timing reference, and configuration before retuning. If a build cannot be reproduced, compare version records and generated files. If the robot becomes unstable, stop physical testing, restore the validated baseline, and continue diagnosis in simulation or on the stand.

## Submission and assessment

Submit source revisions and build instructions; system diagram; completed worksheets; configuration and calibration references; raw logs and analysis; a demonstration recording or live checkoff record; a 4-6 page report; and an individual contribution statement from every student. Include any AI tool used, its contribution, student corrections, and verification evidence. No AI subscription is required.

| Criterion | Points |
| --- | ---: |
| Question, requirement, and experiment plan | 15 |
| Implementation and interface correctness | 25 |
| Verification, stop behavior, and recovery | 20 |
| Matched measurements and honest analysis | 25 |
| Reproducibility, demonstration, and contributions | 15 |
| Total | 100 |

For x396, implement and evaluate a focused integrated feature. For x496, add a substantive architectural extension or comparison, such as independent FPGA supervision versus application-only supervision, and quantify its cost and limitations. Agree on the extension during Checkoff A; extra complexity without evidence earns no automatic credit.

## References

- [Terasic SpiderX resources: manuals, source package, and Linux image](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=4#contents).
- [Spider Programming Guide](https://www.terasic.com.tw/cgi-bin/page/archive_download.pl?Language=English&No=1334&FID=df828d3309665f13eb1da625a1eb4d2a). Use the actual installed package and verified DE10-Nano assignments where legacy guide names differ.
