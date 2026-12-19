# Lab 2: Calibrate Servo Commands and Joint Motion

**ECE x396/x496 | Week 2 | Planned effort: 6–8 hours**

Build a measured relationship between commands and joint motion. You will identify all 18 channels, establish conservative operating ranges, and test a command wrapper that refuses requests outside those ranges. Later labs will use your calibration file rather than scattered constants.

**Planning release:** The instructor must supply a verified channel map, initial command bounds, and operating procedure. This lab does not establish the servo's full mechanical travel or load capability.

Team: ____________________  Robot: ____________________  Date: __________

## 1. What you will learn

- Trace an FPGA control channel to a physical leg and joint.
- Measure joint configuration with an external reference and distinguish it from a requested angle.
- Represent neutral positions, direction conventions, and conservative limits in one configuration file.
- Reject invalid commands and quantify repeatability over a bounded motion range.

SpiderX's 18 MG996R servos receive commands through the FPGA and servo motor card. A commanded value is not an exposed joint-position measurement. In this lab, angles come from a protractor, a fixed camera with a reference scale, or another instructor-approved measurement method. Software acknowledgements are recorded separately.

## 2. Preparation and materials

Complete Lab 1 and retain its recovery procedure. Bring the robot, approved stand and power equipment, verified reference controller, instructor-approved calibration utility or source wrapper, external angle/position reference, and a worksheet or CSV editor. A camera may document measurements but is not assumed to be installed on SpiderX.

Before the session, answer:

1. Why can the same command produce different physical angles on two installed servos?
2. Why should a calibration routine avoid searching for a hard stop?
3. What happens to your angle convention on mirrored left and right legs?
4. What is the difference between rejecting a command and silently clipping it?

The instructor provides an initial safe envelope based on the actual kit. Never apply a generic hobby-servo pulse range, guessed neutral value, or someone else's channel numbering. Do not disconnect or reconnect servo wiring while powered.

## 3. Define conventions before motion

Adopt physical labels such as left/right and front/middle/rear, with the robot's forward direction marked. Name each joint by a convention the team can explain. These are physical labels; do not assume they match vendor array order.

| Definition | Agreed value |
| --- | --- |
| Robot forward direction/reference |  |
| Joint angle zero definition |  |
| Positive angle direction |  |
| Command units and conversion source |  |
| Measurement tool and resolution |  |
| Allowed step size and dwell |  |
| Repeatability tolerance, approved before testing |  |

Allocate roughly one hour for preparation, four hours for supervised mapping/calibration, and one to three hours for software checks and analysis. Teams can divide recording and measurement roles but must rotate control of the procedure.

## 4. Procedure

### A. Confirm one joint and the stop path

1. Restore the Lab 1 baseline. Support the robot so the selected joint can move without the chassis falling or a leg contacting a bench. Check clearance over the entire instructor-approved test region.
2. Review how the reference controller starts and which channels it initializes. Obtain approval before launching it. Identify the operator, observer, and reachable disconnect.
3. Select one channel from the verified map. Have the instructor confirm its initial neutral command and permitted small step. Hold all other channels in their approved state.
4. Issue one bounded step, wait the assigned dwell, record the observed joint, and return using the approved procedure. If a different joint moves, stop and correct the mapping before continuing. Do not explore by issuing large commands to unknown channels.

**Checkoff A:** First channel, direction, command units, and stop procedure verified. Initials/date: ____________________

### B. Map and measure the installed joints

5. At the selected joint, record an external measurement at three or more commands within the approved range. Approach each target slowly. Do not force the leg by hand while the servo is energized.
6. Compare increasing and decreasing approaches to the same command. Note backlash, delayed settling, or measurement uncertainty. A servo that does not move after a small command change may show deadband; it does not justify increasing the command beyond the approved envelope.
7. Choose a conservative neutral and usable limits from the verified, collision-free region. Limits must account for the installed linkage and neighboring parts, not only the servo's advertised travel. The instructor approves the bounds; you do not search for hard stops or stall points.
8. Repeat the identification and bounded measurements for all 18 channels. Use the table below as an inventory. Rows A–R are worksheet entries, not hardware channel numbers. Add a units legend and store precise values in the configuration file.

| Entry and physical leg/joint | Actual channel ID | Neutral command | Approved lower/upper commands | Positive direction |
| --- | --- | --- | --- | --- |
| A: |  |  |  |  |
| B: |  |  |  |  |
| C: |  |  |  |  |
| D: |  |  |  |  |
| E: |  |  |  |  |
| F: |  |  |  |  |
| G: |  |  |  |  |
| H: |  |  |  |  |
| I: |  |  |  |  |
| J: |  |  |  |  |
| K: |  |  |  |  |
| L: |  |  |  |  |
| M: |  |  |  |  |
| N: |  |  |  |  |
| O: |  |  |  |  |
| P: |  |  |  |  |
| Q: |  |  |  |  |
| R: |  |  |  |  |

Keep raw measurements linked to the corresponding entry. Record both command values and measured angles; do not replace measurements with the desired angles.

### C. Implement bounded commands

9. Store the 18 records in a documented configuration format with robot ID, units, date, measurement convention, and revision. Validate that every channel appears exactly once and that lower < neutral < upper for the selected interior neutral.
10. Implement or adapt a wrapper around the existing single-joint API. Reject unknown channels, malformed values, non-finite numbers, and requests beyond the calibrated bounds. Check configuration validity before enabling actuation. Log the request, validation decision, and issued command.
11. For an approximately linear calibrated interval, compute a command from two measured pairs using `u = u1 + (theta - theta1) * (u2 - u1) / (theta2 - theta1)`. Here `u` uses the documented command units and `theta` uses measured angle units. Reject a zero denominator and requests outside the measured interval. Do not extrapolate.
12. Test the wrapper with a mock output function first. The mock records commands without touching hardware. Confirm that every rejected input produces zero actuator writes. Add a bounded slew or step mechanism using the instructor-approved maximum increment and dwell.
13. Review the wrapper with the instructor before running it on a supported robot. Never use invalid-input tests to deliberately drive a physical joint beyond its limits.

**Checkoff B:** Complete mapping, calibration file, mock tests, and bounded-step behavior reviewed. Initials/date: ____________________

### D. Measure repeatability

14. Select one representative joint and an interior test target. Starting from the same approved initial configuration, approach that target five times, returning through the same bounded path between trials. Keep the support, measurement reference, and dwell unchanged.
15. Repeat from the opposite approach direction if time permits. Record a limitation if you cannot distinguish mechanical variation from the resolution of your measurement tool.

| Trial | Requested angle | Issued command | Measured angle | Error and observation |
| --- | --- | --- | --- | --- |
| 1 |  |  |  |  |
| 2 |  |  |  |  |
| 3 |  |  |  |  |
| 4 |  |  |  |  |
| 5 |  |  |  |  |

Compute mean signed error, maximum absolute error, and measured range `max(angle) - min(angle)`. State your measurement resolution and the tolerance agreed before testing.

## 5. Acceptance tests

| Test | Pass evidence |
| --- | --- |
| Mapping completeness | 18 unique channel records; each physical joint identified |
| Configuration validity | Units, bounds, neutral, direction, robot ID, and revision present |
| Valid boundary requests | Mock accepts both approved boundaries and interior values |
| Invalid requests | Unknown channel, non-finite/malformed input, and each out-of-range case rejected; zero writes |
| Bounded transitions | Every emitted step within the approved increment and range |
| Repeatability | Five measured trials compared with the predeclared tolerance |

A repeatability result outside tolerance must be reported and investigated. It is not repaired by changing the tolerance after seeing the results. An instructor-approved explanation and corrective plan may be necessary before later motion labs.

## 6. Analysis and troubleshooting

1. Which joints required a reversed sign, and how did you verify it?
2. How do neutral offsets and slope errors affect a foot position?
3. Compare systematic angle error with trial-to-trial variation. Which can calibration reduce?
4. What measurements would be required to claim closed-loop joint control?

If the wrong joint moves, stop and inspect the mapping. If motion is jerky, inspect step size, dwell, wiring, supply condition, and mechanical clearance with the instructor. If a joint buzzes, stalls, overheats, or triggers protective shutdown, stop; do not increase commands or bypass the motor card protection. If measurements vary, check the reference fixture before changing the controller.

## 7. Submit and demonstrate

Submit the 18-channel configuration, raw measurements, reference photos or sketches, wrapper source and mock tests, five-trial results, analysis, and an individual contribution statement. Demonstrate one instructor-selected channel and explain its physical label, units, bounds, and direction.

| Assessment | Points |
| --- | ---: |
| Complete verified mapping and conservative calibration | 30 |
| Bounded wrapper and invalid-input tests | 25 |
| Repeatability measurements and uncertainty | 20 |
| Demonstration and reproducible records | 15 |
| Analysis and individual explanation | 10 |
| **Total** | **100** |

**x496 extension:** Compare a two-point linear calibration with a piecewise-linear calibration using held-out interior measurements. Report maximum error and explain whether the improvement exceeds measurement uncertainty. Keep the approved motion envelope unchanged.

**Optional AI use:** Record any assistant-generated parser, interpolation code, or test suggestions. Review units, sign conventions, integer conversion, and rejection behavior yourself. Submit the tests that established correctness.

## References

- [Terasic SpiderX resources](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=4#contents).
- [Terasic Spider Programming Guide](https://www.terasic.com.tw/cgi-bin/page/archive_download.pl?Language=English&No=1334&FID=df828d3309665f13eb1da625a1eb4d2a).
