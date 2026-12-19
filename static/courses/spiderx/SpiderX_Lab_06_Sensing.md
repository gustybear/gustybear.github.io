# Lab 6: Sensing and Conservative Motion Supervision

**SpiderX student workbook | Weeks 9-10 | ECE x396/x496**

Team: ____________________  Members: ____________________  Date: ____________________

Convert DE10-Nano accelerometer readings into stationary or slow-motion tilt estimates, then use them to request a conservative halt. Demonstrate measured supervision; do not claim dynamic balance control.

**Planning release:** The instructor must commission the sensor interface and approve motion limits. Budget 12-16 hours, including scheduled labs: static calibration in Week 9; filtering, supervision, and evaluation in Week 10.

## Learning objectives

- Trace raw sensor readings through axis mapping, units, bias correction, filtering, and a decision.
- Quantify repeatability and error against independently measured static poses.
- Explain why walking acceleration can corrupt an accelerometer-only tilt estimate.
- Implement hysteresis, dwell time, invalid-data handling, and a bounded halt request.
- Separate sensing accuracy, software response time, and physical stopping behavior.

## Preparation and equipment

Complete Labs 1-5; retain the working image, joint calibration, gait controller, and recovery procedure. Use SpiderX, its onboard I2C accelerometer, approved power, stand, console, and an independent angle reference. Document the reference resolution. No additional robot sensor is required.

The instructor supplies the verified sensor model, orientation, interface, scale settings, and sampling method. Do not copy another board's addresses or scale factors. Keep servo-card protections active; begin with motion inhibited and the body supported.

## Prelab questions

1. Draw the sensor axes and robot body axes. Which signs or permutations connect them?
2. What does an accelerometer measure while stationary? What additional contribution appears during walking?
3. Explain why commanding a servo angle does not measure its actual joint angle.
4. Predict how a low-pass filter changes noise and response delay.
5. Propose separate enter and exit thresholds for a tilt event. Explain the need for dwell time and explicit operator rearming.

| Configuration item | Verified value | Evidence or file |
| --- | --- | --- |
| Sensor model and interface | __________ | __________ |
| Raw format and configured range | __________ | __________ |
| Conversion to m/s^2 | __________ | __________ |
| Body-axis mapping | __________ | __________ |
| Sample interval and stale-data bound | __________ | __________ |

## Procedure A: Acquire and validate static data

1. Locate the approved accelerometer reader, its range setting, return values, and error handling. Preserve the unchanged version.
2. Log raw x/y/z, converted body-axis acceleration, monotonic target timestamps, and validity flags. Include units, sensor configuration, and application revision.
3. Collect 200 stationary samples. Compute mean, standard deviation, interval median, and largest interval. Nominal sample rate does not establish actual acquisition timing.
4. With motors inhibited, change one known body-axis orientation at a time. Confirm signs and dominant components before proceeding.
5. Perform the instructor-approved bias calibration. A level-only measurement cannot determine every axis scale and bias independently. Use multiple known orientations for calibration if permitted, or explicitly label the result a limited offset correction. Record the procedure and calibration coefficients.
6. Use a separate validation set of five stable poses: level, positive and negative roll, and positive and negative pitch, all within approved fixture angles. Acquire three repeated records per pose. Do not use the validation samples to choose calibration coefficients.

For the body-axis convention x forward, y left, and z upward, a common gravity-based estimate is `roll = atan2(ay, az)` and `pitch = atan2(-ax, sqrt(ay*ay + az*az))`. Confirm the signs against your sensor convention; accelerometer output conventions can differ. Convert radians to degrees when reporting degrees. These estimates assume acceleration is dominated by gravity and are unsuitable for unrestricted dynamic orientation.

| Pose and reference angle | Run 1 estimate | Run 2 estimate | Run 3 estimate | Mean error |
| --- | --- | --- | --- | --- |
| Level: ______ deg | ______ | ______ | ______ | ______ |
| Roll positive: ______ deg | ______ | ______ | ______ | ______ |
| Roll negative: ______ deg | ______ | ______ | ______ | ______ |
| Pitch positive: ______ deg | ______ | ______ | ______ | ______ |
| Pitch negative: ______ deg | ______ | ______ | ______ | ______ |

**Checkoff A:** Demonstrate all five poses, explain axis signs, and show fifteen independent records with units and timestamps. Agree on a static-error target with the instructor before evaluating the final data; this target is a course design requirement, not a manufacturer specification.

## Procedure B: Filter and define the supervisor

1. Implement a first-order low-pass filter using the measured sample interval: `alpha = dt/(tau + dt)`, then `filtered = previous + alpha*(sample - previous)`. Apply it consistently to the acceleration components before computing tilt. Record tau and initialization behavior.
2. Plot raw and filtered estimates for a slow fixture change. Measure the time to cross a chosen threshold and explain the noise-delay tradeoff. Do not tune solely for a smooth plot.
3. Write a decision table with NORMAL, HALT_REQUESTED, and LATCHED_HOLD states. An out-of-band estimate sustained for the selected dwell time requests a halt. The lower release threshold permits recovery evaluation, but returning in-band does not automatically resume walking.
4. Treat read failures, nonfinite values, implausible acceleration magnitude, and stale timestamps explicitly. Evaluate stale-data deadlines from a periodic monotonic timer even when no sample arrives; use bounded or nonblocking acquisition so a blocked read cannot suspend this check. Track the last confirmed new sample using a documented data-ready indication, sample counter, or verified driver behavior. Repeated register reads alone cannot prove sensor freshness. If freshness cannot be established, state that limitation and halt rather than claiming healthy sensing. Select limits from measured stationary behavior and the approved operating envelope. Invalid data must not silently become zero tilt.
5. Replay recorded data and synthetic boundary cases with motion disabled. Include threshold equality, repeated crossings, an isolated spike, a sustained excursion, a missing sample interval, and a sensor-read error.
6. Connect the supervisor to the Lab 5 gait controller. A request may finish a permitted short movement to an approved support configuration, but must meet a predeclared maximum halt delay. If the controller cannot reach that configuration within the bound, enter the defined fault response and require operator intervention.

Do not command an automatic stand-up sequence while the body is tipped or its support is uncertain. Cutting PWM may release support and collapse the robot. The operator must be able to support the body and use the physical power disconnect when required.

| Design parameter | Proposed value | Reason | Approved value |
| --- | --- | --- | --- |
| Filter time constant | ______ | ______ | ______ |
| Enter/exit tilt thresholds | ______ | ______ | ______ |
| Dwell time | ______ | ______ | ______ |
| Stale-data deadline | ______ | ______ | ______ |
| Maximum halt delay | ______ | ______ | ______ |

## Procedure C: Evaluate the response

1. Test the complete software path on the stand first. Inject a sensor event through a clearly marked test interface; do not physically tip a walking robot to create an event.
2. Perform three repetitions each of a valid threshold event, stale-data event, and ordinary operator halt. Record detection and halt acknowledgments on the same target clock. An acknowledgment proves controller state, not physical joint arrival.
3. After instructor checkoff, compare the same approved slow gait in shadow and active supervision modes, with logging enabled in both. Shadow mode records would-trigger events without changing motion; active mode requests the approved halt. Keep ordinary operator stopping and existing protections available in both. Use identical surface, stride, load, and observation method. Save at least three runs per condition. Label shadow false-trigger counts separately from active false-halt counts, using external observation and the declared event definition.
4. Report the maximum observed software halt delay, event-detection success count, false-halt count, and static-angle error. If measuring physical stopping time, define the external observation method and its timing uncertainty separately.

| Event or condition | Trials passed/total | Maximum delay | False halts | Evidence file |
| --- | --- | --- | --- | --- |
| Threshold event | ____ / 3 | ______ ms | ______ | ______ |
| Stale data | ____ / 3 | ______ ms | ______ | ______ |
| Operator halt | ____ / 3 | ______ ms | ______ | ______ |
| Slow gait, shadow supervisor | ____ / 3 | ______ ms | ______ false triggers | ______ |
| Slow gait, active supervisor | ____ / 3 | ______ ms | ______ false halts | ______ |

**Checkoff B:** All injected events must produce the specified response within the approved bound, with no automatic restart. Report failures rather than discarding them.

## Analysis, troubleshooting, and extension

Explain the worst static error and its reference uncertainty; identify whether filtering changes bias; compare halt delays with and without dwell time; and explain why a walking tilt spike may reflect translation rather than body rotation. If axes appear reversed, inspect the coordinate transform. If values saturate, check configured range and raw decoding. If the supervisor chatters, inspect validity, hysteresis, dwell timing, and filter lag before changing thresholds.

For x496, compare two supervisory designs using identical replay data and physical trials. Quantify detection delay and false halts, or move an independent stale-data monitor into FPGA logic. Document the additional interface and verify its failure behavior before enabling servos.

## Submission and assessment

Submit source and revision ID, configuration/calibration sheet, fifteen static records, raw-versus-filtered plots, replay tests, supervisor decision table, response measurements, a short demonstration, and individual contributions. If AI assisted development, include the relevant suggestion, your review, an identified risk or correction, and the actual test evidence; an AI explanation is not verification.

| Assessment | Points |
| --- | --- |
| Sensor configuration, calibration, and units | 20 |
| Static validation and uncertainty | 20 |
| Filter and supervisory logic | 25 |
| Fault tests and measured response | 20 |
| Reproducibility, analysis, and individual explanation | 15 |
| Total | 100 |

## Sources and local records

[Terasic SpiderX resources](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=4#contents) and the [Spider Programming Guide](https://www.terasic.com.tw/cgi-bin/page/archive_download.pl?Language=English&No=1334&FID=df828d3309665f13eb1da625a1eb4d2a) provide the baseline. Use the installed configuration and approved calibration. These are planned tests, not completed validation.
