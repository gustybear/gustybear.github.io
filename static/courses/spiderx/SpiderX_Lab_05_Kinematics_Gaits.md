# Lab 5: Leg Geometry and Conservative Gaits

ECE x396/x496 SpiderX Laboratory Workbook

Weeks 7-8. Plan for 12-16 hours total, including scheduled laboratory time. Complete Labs 1-4 first.

**Planning release, December 18, 2026.** The instructor must commission the robot, approve the calibrated workspace, and check the initial gait on a support stand. This workbook reports no completed hardware testing.

Team: __________  Students: __________  Robot ID: __________  Date: __________

## Your task

Predict a leg's foot position, check it with measurements, and make SpiderX walk slowly. Compare two conservative gait settings using repeated trials and report measurement uncertainty.

SpiderX has six three-servo legs; consult the [Terasic programming guide](https://www.terasic.com.tw/cgi-bin/page/archive_download.pl?Language=English&No=1334&FID=df828d3309665f13eb1da625a1eb4d2a) for reference software. The formulas below are a teaching model. Adapt them when their assumptions do not match the measured geometry.

## Learning objectives

- Define a consistent coordinate frame and calibrate command-to-angle signs and offsets.
- Calculate forward kinematics and compare predicted foot positions with external measurements.
- Implement a conservative wave gait while respecting joint and clearance limits.
- Compare gait settings using repeatable speed, drift, and completion measurements.

## Equipment and preparation

Use the commissioned SpiderX, approved power arrangement, stand, Lab 2 calibration, and Lab 4 application. Bring a ruler or calipers, protractor, floor tape, timer or timestamped video, and level test surface. Stock servo commands do not provide measured joint angles.

Pre-lab questions:

1. What are the differences among commanded angle, measured angle, and predicted foot position?
2. Why should the origin be at a joint axis rather than the edge of a plastic housing?
3. What happens to the support region when one foot lifts?
4. Why can a robot satisfy static geometry checks and still slip or tip during motion?

Pre-lab notes: __________________________________________________________

## Part A: Define the geometry

1. Support the robot and disable motion using the established procedure. Identify three joint axes on one leg. Draw them, label their rotation directions, and record the channel-to-joint mapping from Lab 2.
2. Define a local frame: origin at the first joint axis; x radially outward; y tangentially in the chosen positive direction; z upward. Draw the body frame. Record each leg's mounting position and orientation for conversion to body coordinates.
3. Measure joint-axis separations: horizontal first-axis-to-hip offset L1, upper link L2, lower link L3. Record uncertainty and non-collinear offsets. Use a transform model or measured lookup table if the axes violate these assumptions.
4. Establish geometric zero positions and positive directions with a protractor and small approved motions. Represent each modeled angle as `q = s * (a - a0)`, where `a` is the estimated physical angle obtained from the Lab 2 calibration, `a0` is its geometric zero offset, and `s` is +1 or -1. A raw API angle or pulse value is not automatically `a`. This remains a command-based estimate; load, backlash, and calibration error can change the physical angle.

| Parameter | Measured value | Units | Uncertainty or convention |
| --- | --- | --- | --- |
| L1, first-axis-to-hip offset | | | |
| L2, upper link | | | |
| L3, lower link | | | |
| q1 zero and sign | | | |
| q2 zero and sign | | | |
| q3 zero and sign | | | |

## Part B: Predict and measure foot position

5. Implement forward kinematics on the host first. For a yaw joint q1, a hip pitch q2 measured upward from horizontal, and a relative knee pitch q3 with the same positive sense, use:

```text
r = L1 + L2*cos(q2) + L3*cos(q2 + q3)
x = r*cos(q1)
y = r*sin(q1)
z = L2*sin(q2) + L3*sin(q2 + q3)
```

Use radians and consistent length units. The last two axes must be parallel with links in one pitch plane. Correct missing fixed offsets in the model without redefining measurements after testing.

For a level body with vertically oriented mounting yaw axes, convert each foot to the common body frame using `p_body = t_leg + Rz(mount_angle) * p_local`, where `t_leg` is that leg's mounting translation and `Rz` rotates about body z. Use the measured full mounting rotation if this assumption fails. Construct the support polygon from these common-frame foot coordinates, not six different local frames.

6. Test zero angles, a small yaw change, and a small hip change in software. Mathematical zero need not be mechanically reachable. Check signs and units against the sketch.
7. Select five reachable, well-separated but conservative poses within the instructor-approved calibration. Move slowly on the stand, allow the leg to settle, and measure each foot position relative to your marked frame. Repeat each measurement twice without changing the frame.
8. Compute the Euclidean position error e = sqrt((xm-xp)^2 + (ym-yp)^2 + (zm-zp)^2). Report mean error, maximum error, and ruler/protractor uncertainty. Agree on an acceptance tolerance with the instructor before examining the results. If a pose exceeds it, investigate geometry, zero offsets, backlash, and measurement setup before enlarging the workspace.

| Pose ID | Command angles | Predicted x,y,z | Measured x,y,z | Error and uncertainty |
| --- | --- | --- | --- | --- |
| P1 | | | | |
| P2 | | | | |
| P3 | | | | |
| P4 | | | | |
| P5 | | | | |

Predeclared tolerance and justification: _________________________________

**Checkoff A:** Show the frame sketch, software checks, five measured poses, and an explained error budget. A working forward model is required; inverse kinematics is optional.

## Part C: Build a safe leg trajectory

9. Create calibrated poses for lift, swing, lower, and stance. For forward travel, swing advances a foot relative to the body; stance sweeps it backward while supporting the body. Coordinate stance motion across grounded legs. Check the path with your model. Limit every command, increment, and rate. Reject limit violations and collisions.
10. Interpolate small steps using the Lab 4 interface. Check every generated pose offline. Joint interpolation does not guarantee a straight foot path; plot its predicted x,y,z coordinates.
11. Run at least three lift/swing/lower cycles on the stand. Measure clearance and check repeatability. Set a conservative lift height supported by the measurements. Do not infer floor contact from a command alone; without contact sensors, touchdown remains a timed assumption.

| Trajectory requirement | Predeclared limit | Measured/verified result | Pass and evidence |
| --- | --- | --- | --- |
| Joint range and step size | | | |
| Foot clearance | | | |
| Body/leg collision clearance | | | |
| Three supported cycles | | | |

## Part D: Coordinate a wave gait

12. Label six legs on a top-view sketch. Choose an instructor-reviewed sequence with one leg swinging and others in stance. Start from the supplied gait's pose table or trajectory routine, mapping it through your verified calibration. During forward travel, stance feet move backward relative to the body while approximately remaining fixed relative to the floor; lifting legs in sequence alone does not propel the robot. Preserve and inspect that coordinated stance motion as you shorten the stride and slow the cycle. Tabulate phases, dwell times, stride, start pose, and stop pose before implementation.
13. Draw the support polygon from the feet expected to contact the ground. Check that the estimated center-of-mass projection remains inside it with a positive margin during each quasi-static phase. Record how you estimated the center of mass. This is an approximate stability check: unknown mass distribution, slips, compliance, and acceleration remain limitations.
14. Inspect a complete gait cycle offline and then on the stand. Check transitions from rest, between cycles, and into the stop state. A timeout or normal stop must not create a new abrupt pose. Keep the body supported before intentionally removing servo power, which may release the legs.

**Checkoff B:** The instructor observes the supported cycle, checks limits and clearances, and approves a bounded floor test. No floor walking begins before this check.

## Part E: Compare two settings

15. Use one conservative wave gait with two stride amplitudes, A and B. Keep phase timing, surface, payload, start pose, and stopping rule the same. A second gait is optional; tripod walking requires separate instructor validation and is not required for this lab.
16. Mark a short lane and choose a fixed number of cycles per trial. Define success before testing: no intervention, collision, fall, limit violation, or departure from the marked area. Start at the same line and orientation. Alternate A/B order and run at least three trials per setting, recording battery condition and any interruption.
17. Measure elapsed time, forward displacement, and lateral drift with floor markings and a fixed camera or ruler. Compute mean forward speed as displacement/time and report success count out of three. Include failed trials rather than silently rerunning them. Compare spreads and measurement uncertainty; three trials do not establish broad reliability.

| Trial | Setting | Time (s) and forward distance (m) | Lateral drift (m) | Success/reason |
| --- | --- | --- | --- | --- |
| 1 | A | | | |
| 2 | B | | | |
| 3 | A | | | |
| 4 | B | | | |
| 5 | A | | | |
| 6 | B | | | |

**Checkoff C:** Present six trial records and demonstrate the normal stop. A failed trial is valid evidence when you diagnose it; unsafe repetition is not required.

## Analysis and submission

Explain which error source dominated the kinematic comparison; why predicted stance motion differs from floor displacement; how stride affected speed and drift; and which observations challenge your stability assumptions. Propose one next experiment that changes only one variable.

Submit the geometry sketch, measurements, forward-model code, bounded trajectory generator, gait state table, calibration revision, raw trial data, plots, short demonstration record, build/run instructions, and individual contributions. Disclose optional AI-assisted work and identify the tests used to validate it.

| Criterion | Points |
| --- | --- |
| Frames, calibration, and measured geometry | 20 |
| Forward model and error analysis | 25 |
| Bounded trajectory and gait checkoffs | 25 |
| Repeatable trials and interpretation | 20 |
| Reproducibility and individual explanation | 10 |
| Total | 100 |

For x496, add inverse kinematics with unreachable-target rejection and branch selection, or compare a second approved gait. Validate against the measured forward model; the same assessment criteria apply.

## Troubleshooting

- **Foot moves in the wrong direction:** recheck frame orientation, sign, zero offset, and degree/radian conversion on the stand.
- **Prediction works at one pose only:** inspect link-axis measurements and omitted fixed offsets.
- **Legs fight the floor:** reduce stride, inspect phase timing, and verify the assumed contact pattern.
- **Robot slips or tips:** stop, secure the body, and review support geometry and floor conditions before another trial.

Obtain the reference package and hardware documentation from the [Terasic resources page](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=4#contents).
