# Lab 7: Teleoperation, Timing, and Command Loss

**SpiderX student workbook | Weeks 11-12 | ECE x396/x496**

Team: ____________________  Members: ____________________  Date: ____________________

Build an interface that permits motion only after deliberate arming while valid commands continue to arrive. Measure processing delay and investigate communication loss. Predictable failure behavior is the central result.

**Planning release:** The instructor must verify the command path and stop behavior. Budget 12-16 hours: parser and state tests in Week 11; timing and supported fault demonstrations in Week 12.

## Learning objectives

- Specify commands, acknowledgment messages, and telemetry with unambiguous units.
- Implement explicit arming, bounded commands, sequence checks, and timeout behavior.
- Distinguish a software communication timeout from an independent watchdog.
- Measure latency without subtracting timestamps from unsynchronized clocks.
- Demonstrate recovery that requires a deliberate operator action.

## Preparation and equipment

Complete Labs 1-6. Use SpiderX, approved power, stand, serial or Ethernet console, and existing motion/sensor interfaces. A laptop terminal suffices. Bluetooth through the kit's compatible USB adapter is an optional extension after the wired baseline works.

Retain joint, speed, and stride bounds, a reachable disconnect, and an operator ready to support the body. Electrical timing requires a shared scope or logic analyzer. Verify pin assignment, voltage, and signal ownership before probing or adding a marker output.

## Prelab questions

1. What should happen when a valid command is delayed, duplicated, or delivered after a reconnect?
2. Why should an invalid packet not refresh the motion-permission deadline?
3. What happens to the last FPGA PWM command if the Linux application stops executing?
4. Explain why removing servo pulses is not always a mechanically safe stop.
5. Draw the timestamps needed to distinguish parser delay, command-to-PWM delay, and physical motion delay.

## Procedure A: Specify a small protocol

1. Select serial or Ethernet. Document framing, maximum length, field types, units, and incomplete-message handling. Input parsing must not block timeout evaluation indefinitely.
2. Define ARM, MOTION, HEARTBEAT, HALT, STATUS, DISARM, and RESET requests. MOTION and HEARTBEAT carry the current session identifier and increasing sequence number. HEARTBEAT renews permission without changing motion. A fresh ARM establishes a new session. RESET clears an eligible fault into DISARMED; it never arms motion. Session fields establish application ordering, not authentication.
3. Acknowledge request ID, status, controller state, and reason. Distinguish requested and accepted values; define whether acknowledgment means parsed, queued, or applied.
4. Choose an application heartbeat period and timeout from measured transport behavior and the approved maximum motion interval without fresh permission. Require `timeout + maximum expiry-check delay + maximum halt-transition time <= approved motion-permission bound`. Measure the total interval from the last eligible receipt, not only from disconnect detection. Record the margin. These are course design requirements, not vendor limits.
5. Reject malformed, oversized, out-of-range, duplicate, old-session, and out-of-order motion requests. HALT must remain available independently of whether a previous motion sequence was accepted.

Define a maximum target-side queue residence, coalesce pending motion to the latest valid request, and prioritize HALT over queued motion. Expired queued requests cannot refresh permission or reach actuators. Flush pending motion and invalidate the old session on STOPPING, HOLD, DISARMED, FAULT, and rearming. Sequence numbers establish order, not the age of a delayed packet before target receipt; record unmeasured transport age as a limitation rather than claiming end-to-end freshness. Confirm that the selected transport's buffering does not defeat the intended stop policy.

| Protocol item | Definition | Units or bound | Evidence |
| --- | --- | --- | --- |
| Transport and framing | ______ | ______ | ______ |
| Motion fields | ______ | ______ | ______ |
| Sequence/session rules | ______ | ______ | ______ |
| Heartbeat period | ______ | ms | ______ |
| Timeout interval | ______ | ms | ______ |

## Procedure B: Implement and test the controller states

Use the following state names, then complete the transition conditions in your design. State changes must appear in the event log.

| State | Motion permission | Entry condition | Exit condition |
| --- | --- | --- | --- |
| DISARMED | No new motion | Startup, completed disarm, or accepted RESET | Fresh ARM after checks |
| ARMED | Bounded approved motion | Accepted ARM and healthy system | HALT, timeout, or DISARM to STOPPING; fault to FAULT |
| STOPPING | Only approved bounded stop transition; no new gait cycle | HALT, timeout, or DISARM | Stop complete: HOLD, or DISARMED for DISARM; failure: FAULT |
| HOLD | No new gait progression | Completed halt or timeout stop | Fresh ARM only after stop complete and checks pass |
| FAULT | No new motion | Controller/sensor fault or failed stop | Cleared cause plus RESET to DISARMED; fresh ARM still required |

1. Use a mock motion interface. Verify that startup, reconnect, and process restart never automatically resume a gait.
2. Update the motion-permission timestamp only after accepting an eligible valid heartbeat or command for the current session. Use a monotonic target clock. Confirm that rejected traffic cannot keep motion enabled.
3. Evaluate expiry at bounded intervals despite input or telemetry work. Log timeout, last valid receipt, detection, and stop request.
4. Reuse the approved halt mechanism in STOPPING. It may complete a bounded transition to a supported pose. Declare detection and stop-transition deadlines separately. Reject MOTION and ARM until the transition completes; DISARM requests a final DISARMED state. Missed stop deadlines enter FAULT and require operator intervention.
5. Test parser boundaries and every state transition before connecting the interface to live actuation. Include at least twelve test cases covering valid commands, all rejection classes, expiry, rearm, and startup.
6. On the stand, connect the approved command path and repeat a small bounded motion followed by HALT. Confirm that a held or faulted robot ignores new MOTION messages until explicitly rearmed.

**Checkoff A:** Demonstrate twelve passing tests and trace one rejected command. The instructor verifies the physical halt behavior.

## Procedure C: Measure response time

For software timing, timestamp parser entry and command-write completion on the same target monotonic clock. Label this processing time: it excludes output and servo motion.

For command-to-PWM timing, capture an approved command-acceptance marker and PWM together on a scope. Identify the corresponding pulse change and account for marker placement and instrument resolution. Alternatively, timestamp both events with one verified FPGA counter. Do not subtract laptop and board timestamps without established synchronization and uncertainty.

1. Define the start and end events before collecting data.
2. Capture at least twenty valid command updates at idle and twenty under a documented, non-disruptive processor load. Keep command spacing, pulse request, transport, and capture settings comparable.
3. Report minimum, median, and maximum latency, plus rejected or missing observations. Explain any expected wait to the next PWM frame.
4. Record one mechanical response separately using an external observation method if available. Do not relabel an electrical pulse change as achieved joint position.

| Condition and metric | Samples | Minimum | Median | Maximum |
| --- | --- | --- | --- | --- |
| Idle: ______ | ____ / 20 | ______ ms | ______ ms | ______ ms |
| Loaded: ______ | ____ / 20 | ______ ms | ______ ms | ______ ms |
| Measurement uncertainty | ______ | ______ | ______ | ______ |

## Procedure D: Inject communication failures

1. With the robot supported, stop sending valid heartbeats while keeping the connection open. Repeat three times and measure detection plus halt-transition time separately.
2. Repeat three times after disconnecting the selected command transport. Preserve a separate observation or recovery console where possible.
3. Send repeated old or malformed messages during one expiry test. Verify that the deadline still expires.
4. Reconnect and send a valid MOTION message without rearming. Confirm rejection, then explicitly rearm after the operator verifies the robot's state.
5. Investigate application failure with outputs disconnected from actuators or the robot fully supported under instructor supervision. Terminate the controlling application and observe the FPGA outputs. Restore the reference system afterward.

A timeout implemented inside the application cannot act after that application crashes or stops scheduling. If PWM remains active after termination, record this as an architectural limitation. Do not claim a hardware fail-safe from a successful communication-loss test. An independently executing FPGA watchdog can address a different failure class, but its timeout response must be designed and verified separately.

| Failure case | Trials passed/total | Detection maximum | Halt maximum | Restart blocked? |
| --- | --- | --- | --- | --- |
| Heartbeats stopped | ____ / 3 | ______ ms | ______ ms | ______ |
| Transport disconnected | ____ / 3 | ______ ms | ______ ms | ______ |
| Rejected traffic continues | ____ / 1 | ______ ms | ______ ms | ______ |
| Application terminated | ____ / 1 | ______ | ______ | ______ |

**Checkoff B:** Communication-loss trials must meet declared bounds; reconnects require rearming. Explain the application-termination limitation.

## Analysis, troubleshooting, and extension

Explain the difference between a transport connection and active operator permission. Identify the longest path through expiry detection and halt completion. Discuss whether CPU load affected software processing, PWM timing, or both. If timeouts occur randomly, inspect actual inter-arrival intervals, blocking reads, and invalid-message handling. If a reconnect causes motion, inspect startup defaults and session reset. If timing results are negative, inspect clock domains and event definitions.

For x496, implement an independent FPGA watchdog with a deliberate rearm requirement and a verified output policy. Simulate a missing heartbeat, stuck heartbeat value, reset, and application termination. Test the output policy with actuators disconnected before any supported robot demonstration. Compare FPGA resources and failure coverage against the Linux-only design.

## Submission and assessment

Submit protocol and state table, source/revision ID, twelve mock tests, forty timing observations with plots, failure-injection records, observed limitations, recovery instructions, and individual contributions. Disclose any AI-assisted change, the review you performed, and tests that checked its behavior.

| Assessment | Points |
| --- | --- |
| Protocol, parser, and bounded commands | 20 |
| State machine and rearm behavior | 25 |
| Timing measurement and interpretation | 20 |
| Failure injection and limitation analysis | 25 |
| Reproducibility and individual explanation | 10 |
| Total | 100 |

## Sources and local records

Use the [Terasic SpiderX resources](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=4#contents) and [Spider Programming Guide](https://www.terasic.com.tw/cgi-bin/page/archive_download.pl?Language=English&No=1334&FID=df828d3309665f13eb1da625a1eb4d2a). The protocol and watchdog are course extensions. These experiments have not been validated on the installed hardware.
