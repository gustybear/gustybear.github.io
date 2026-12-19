# Lab 4: Linux-to-FPGA Control

ECE x396/x496 SpiderX Laboratory Workbook

Weeks 5-6. Plan for 12-16 hours total, including scheduled laboratory time. Complete Labs 1-3 first.

**Planning release, December 18, 2026.** The instructor must commission the supplied hardware/software pair and confirm the local interface sheet before students actuate the robot. This workbook reports no completed hardware testing.

Team: __________  Students: __________  Robot ID: __________  Date: __________

## Your task

Build a small C/C++ command application that turns validated joint requests into documented FPGA register operations. Demonstrate correct rejection of invalid requests, bounded commands on a supported robot, and an honest measurement of software and electrical timing. Carry the calibration from Lab 2 and the waveform checks from Lab 3 into one reproducible system.

The reference SpiderX application runs on the DE10-Nano ARM processor under Linux; FPGA PWM controllers drive 18 servos. Use the actual supplied design and [Terasic programming guide](https://www.terasic.com.tw/cgi-bin/page/archive_download.pl?Language=English&No=1334&FID=df828d3309665f13eb1da625a1eb4d2a) to trace the interface. Register addresses, units, and access behavior must come from the commissioned package, not a generic DE10 example.

The core exercise uses the verified vendor PWM peripheral. Lab 3's teaching module has its own signal contract and does not automatically implement the vendor register map. Integrating it requires a matching memory-mapped adapter, documented software interface, and verified FPGA build; treat this as an extension unless the instructor supplies that integration.

## Learning objectives

- Trace a request from a command-line argument through software, the HPS bridge, an FPGA register, and a PWM output.
- Implement a testable interface with explicit units, bounds, and error handling.
- Explain why a successful write or PWM update does not establish physical joint position.
- Measure timing with defined events and compatible clocks.

## Equipment and preparation

Use the commissioned SpiderX, support stand, reachable power disconnect, approved power arrangement, console/Ethernet connection, Lab 2 calibration, and Lab 3 waveform evidence. Reserve a logic analyzer or oscilloscope for the electrical check. Use the validated toolchain and reference source package; preserve the working image and bitstream.

Before touching hardware, answer:

1. What units does your program accept, and what units does the target register use?
2. Which information changes if the FPGA design is rebuilt with a different peripheral layout?
3. Why can two sequential writes produce an intermediate robot pose?
4. What can a software timestamp prove about a servo command? What remains unobserved?

Pre-lab notes: __________________________________________________________

## Part A: Recover the interface contract

1. Record the application commit, FPGA build identifier, generated-header version, Linux image identifier, compiler, and calibration-file revision. Confirm with the instructor that they form a compatible pair.
2. Follow one channel through the source: parser, command conversion, access function, bridge address calculation, peripheral instance, register decoding, and output connection. Record file names and line references in your notebook.
3. Determine access width, alignment, byte-versus-word offsets, signedness, valid range, reset behavior, and whether each register is readable, writable, or has side effects. A readback value may be a command mirror, not a measurement.
4. Complete an interface row for each distinct register type and a separate mapping for all 18 calibrated joints. Reuse the Lab 2 physical channel map; do not infer left/right symmetry.

| Interface item | Source file or diagram | Verified value/units | Reviewer/date |
| --- | --- | --- | --- |
| Bridge base and span | | | |
| Peripheral offset and access width | | | |
| Channel index to physical joint | | | |
| Command encoding and bounds | | | |
| Reset, enable, and status behavior | | | |
| Update/latching semantics | | | |

**Checkoff A:** The instructor can trace one selected joint end to end using your records. Every address and limit has a source; unresolved fields block hardware writes.

## Part B: Separate validation from hardware access

5. Create three small components: input parsing, command validation/conversion, and a transport interface. The transport has a mock implementation and a hardware implementation. Use the instructor-approved access method; do not introduce arbitrary physical-memory writes or change system permissions.
6. Provide a dry-run mode that emits the intended channel, converted value, units, and rejection reason without opening hardware. Validate every element of a multi-joint request before issuing any write. Reject an entire malformed request rather than applying a valid prefix.
7. Reject nonnumeric input, non-finite values, missing fields, unknown channels, duplicate channels, and commands outside the calibrated range. Use conversion types that cannot silently wrap. Log rejected input separately from accepted commands.
8. Add a bounded sequence mode with an explicit maximum step size and dwell interval approved from Lab 2. Start disabled. Require an explicit operator enable, preserve the servo card protections, and define the normal stop action before testing.

Suggested control flow, expressed as pseudocode:

```text
parse the complete request
validate every channel, value, and transition
if any check fails: reject without a hardware write
convert using the verified calibration and register units
if dry_run: record planned operations
otherwise: use the approved transport and record its result
```

This is an application structure, not a claim that the vendor interface supports atomic multi-channel updates. If the reference interface updates channels separately, document its order and possible intermediate states. A student-designed staging/commit interface is an extension and needs its own RTL verification.

## Part C: Test without actuator motion

9. Run at least 12 documented software cases. Include interior values, both valid boundaries, values just outside both boundaries, bad channel, duplicate channel, empty request, missing field, malformed number, non-finite value, and a mixed valid/invalid request. Add further cases when these categories require separate inputs.
10. Use a mock write log to verify exact channel/value ordering. The acceptance condition is zero writes for every rejected request, correct conversions for every accepted request, and no partial write sequence from a validation failure.
11. Run the logic-only electrical check approved in Lab 3. Verify register-to-output behavior at two interior settings and one safe boundary. The servo power state and probe connection must follow the instructor's fixture procedure; do not move cables while energized.

| Test ID and input class | Expected writes/result | Observed result | Pass and evidence |
| --- | --- | --- | --- |
| Valid interior | | | |
| Valid boundaries | | | |
| Invalid range/channel | | | |
| Malformed/mixed request | | | |
| Electrical waveform | | | |

**Checkoff B:** Present passing mock tests, matching interface versions, and waveform captures before enabling a joint.

## Part D: Integrate on the supported robot

12. Support the body so the tested leg cannot carry weight or strike the bench. Keep hands clear. Reconfirm the calibrated neutral, conservative motion bounds, and maximum increment with the instructor.
13. Execute a single approved joint command, then a three-command sequence around neutral. Stop for unexpected direction, mechanical interference, unusual heating, protection trips, or uncommanded motion. Do not increase limits to force a demonstration.
14. Demonstrate a short, slow sequence on one leg. Record intended commands and visually observed behavior separately. Coordinate additional channels only after the instructor checks intermediate poses. A graceful stop may hold a supported pose; emergency power removal can release support, so keep the body secured.

## Part E: Measure the interface

15. Measure at least 30 software command-service intervals using one monotonic clock on the target Linux processor. Define both timestamp locations precisely. Report minimum, median, maximum, and sample count. These intervals exclude unobserved bridge/FPGA/servo activity.
16. For electrical latency, observe a verified request marker and the relevant PWM transition on the same instrument timebase. The marker must represent a defined event in your implementation; document marker overhead and probe resolution. If no trustworthy marker is available, report PWM timing only and mark command-to-PWM latency unmeasured. Never subtract unrelated host and FPGA timestamps.

| Quantity and event definition | Samples | Median | Maximum | Instrument/resolution |
| --- | --- | --- | --- | --- |
| Software command-service interval | | | | |
| Electrical interval, if observable | | | | |
| PWM period and high time | | | | |

**Checkoff C:** Show the bounded sequence, stop behavior, and timing evidence. Explain which measurements concern software, electrical output, and physical motion.

## Analysis and submission

Answer in your report:

1. What mismatch would be most dangerous if software headers and bitstream came from different builds?
2. Can your current interface guarantee simultaneous updates? Support your answer with the design.
3. Which latency variation comes from Linux scheduling, and which conclusions does your evidence not support?
4. What remains unknown about actual joint position after a valid command?

Submit source and build instructions; completed interface and test worksheets; calibration reference; mock test output; waveform captures; timing data; a short demonstration record; and individual contribution statements. Record AI-assisted changes, explain the accepted code, and identify the tests that checked it. AI use is optional.

## Assessment and extension

| Criterion | Points |
| --- | --- |
| Traceable interface and version record | 20 |
| Parser, conversion, and rejection tests | 25 |
| Supported hardware integration and stop behavior | 25 |
| Timing methods and interpretation | 20 |
| Reproducibility and individual explanation | 10 |
| Total | 100 |

For x496, add a staged-command/commit interface or compare two verified scheduling strategies. Demonstrate malformed-request handling and characterize the additional resource or timing cost. This extends the same rubric; it does not excuse missing core tests.

## Troubleshooting

- **Wrong joint moves:** stop, support the body, and recheck the complete channel map before another write.
- **Write succeeds but output does not change:** check enable state, bitstream/header pairing, units, and documented latching behavior.
- **Intermittent timing:** separate host scheduling from electrical timing; save raw observations before changing priorities.
- **Protection shutdown:** preserve the protection, inspect the mechanical load and approved power arrangement, and ask the instructor to diagnose the cause.

Reference files and revisions are available from the [Terasic resources page](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&CategoryNo=238&No=1334&PartNo=4#contents).
