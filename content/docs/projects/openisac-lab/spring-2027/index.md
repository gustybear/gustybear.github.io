---
type: book
commentable: false
title: "OpenISAC Lab Development — Spring 2027"
linkTitle: Spring 2027
summary: "MONET development plan for the experiment interface, hardware and 3D-printed structures, control, and synchronization."
date: 2026-12-29T00:00:00-10:00
weight: 1
toc: true
---

[MONET course page](../../../../projects/vip_mmwave_comm_and_sensg_integtn/) · [Project documents](../../)

## Project summary

**[OpenISAC Lab][openisac-site] is a programmable RF environment for automated, repeatable integrated sensing and communication experiments.** It brings the [OCUDU-based OpenISAC-Edge radio platform][edge-page], [OpenISAC CSI][csi-page] measurement tools, and [OpenISAC RIS][edge-site] configuration and control into a common experimental workflow. The goal is to make a setup understandable, configurable and reproducible by another student, with each capture linked to the hardware state that produced it.

The Spring 2027 MONET iteration concentrates on four connected areas: **user-interface optimization; hardware setup and 3D-printed structures; experiment control; and synchronization**. These tasks build on existing components and laboratory work. The complete coordinated system is the semester's development objective.

## Components and their roles

| Component | Role in the laboratory | Spring 2027 work |
| --- | --- | --- |
| [OpenISAC][openisac-site] | Broader open research effort in integrated sensing and communication. | Keep the lab's setup guides and reusable experiment descriptions consistent with the initiative. |
| [OCUDU / OpenISAC-Edge][edge-page] | Radio-access-network software and the OCUDU-based instrumentation for uplink CSI and equalized-symbol streaming. | Document the exact working radio configuration, versions, interfaces and acquisition procedure. |
| [OpenISAC CSI][csi-page] | Live visualization, recording, replay and data export for channel measurements. | Improve acquisition status, configuration handling and association of captures with experiment and RIS states. |
| [OpenISAC RIS][edge-site] | The team's RIS configuration and control component, building on the RAtool API and web interface. | Refine the interface; validate pattern input; implement and test sequence playback and timing records. |
| [OpenISAC Lab][openisac-site] | The integrated experiment workflow connecting software, radio hardware, programmable surfaces and mechanical fixtures. | Provide a reproducible setup, coordinated execution, traceable data and an independently repeatable demonstration. |

## Starting baseline

The plan builds on the reusable infrastructure developed during the NIWC laboratory work: a USRP/[OCUDU][edge-page] uplink setup, a frequency-converted 28 GHz RF path, antennas, a RIS and positioning hardware, together with preliminary signal captures. This is a starting testbed to reproduce and document, rather than a completed turnkey laboratory.

Wenyuan's development provides an initial RAtool API, web application and beam-pattern evaluation work. The team completed initial RIS hardware validation in November 2026. The beam-pattern evaluation includes simulation-derived beam direction, beamwidth and unwanted-peak measures. Simulation outputs and hardware measurements must remain separately labeled.

Custom pattern-sequence playback, switching-speed characterization, [OCUDU / OpenISAC-Edge][edge-page] integration and end-to-end transmitter/receiver/RIS timing are integration tasks to verify during this iteration. The first milestone establishes the exact working versions and identifies which functions can already be reproduced.

## Work packages

### 1. User interface and experiment workflow

- Review the existing RIS interface and CSI workflow with a new user. Record the steps required to connect, configure, acquire, stop and inspect a run.
- Provide clear device connection and acquisition states, validated parameter inputs, progress feedback and useful error messages.
- Add named setup profiles and configuration save/load. Show the active profile and distinguish requested settings from confirmed device state.
- Support a reproducible run record containing the experiment ID, software revision, configuration, event log and captured data.

**Completion evidence:** a second student can follow the guide, load a profile, execute a run and locate its results without editing source code for routine settings.

### 2. Hardware setup and 3D-printed structures

- Inventory the radio, converters, antennas, RIS, controllers, positioning equipment, power supplies and available reference/trigger connections.
- Produce a labeled wiring diagram, connector list, startup/shutdown procedure and photographs of the reference geometry.
- Design and fit-check mounts, alignment aids, enclosures or cable supports. Record dimensions, material, print settings, assembly order and revision.
- Check repeatable placement, cable strain relief, ventilation and clearance around the RF path. Compare the fixture-installed measurement with the baseline because fixtures can perturb propagation.

**Completion evidence:** editable CAD, printable files, assembly instructions and a documented teardown/reassembly comparison.

### 3. Experiment control

- Define a common configuration and run-ID format across the UI, radio/CSI acquisition and RIS controller.
- Implement pattern-sequence import, preview, validation and playback. Record the pattern ID and the result of every requested update.
- Handle connection loss, timeouts, retries and interrupted runs explicitly. Preserve partial data and report failed operations.
- Save configuration and event records beside the corresponding capture, including hardware and software versions.

**Completion evidence:** a replayable sequence and a run directory from which another student can determine what was commanded, what was acknowledged and what was measured.

### 4. Control timing and synchronization

- Map the clocks, time stamps and reference signals supported by the actual hardware. Document shared frequency/time references and hardware triggers where available.
- Instrument command issue, acknowledgment, pattern activation where observable, settling interval and acquisition boundaries. A command acknowledgment alone does not establish physical switching time.
- Associate radio/CSI records with experiment and pattern IDs. Check dropped records, delayed updates and ambiguous state transitions.
- Measure latency, jitter, settling behavior and run-to-run variation. Distinguish common time references, event alignment and RF phase coherence; demonstrate each claim separately.

**Completion evidence:** a timing diagram supported by logs or instrument captures, a stated uncertainty and operating limit, and repeated experiments showing which measurements are valid for each RIS state.

## Development schedule

This is a **planned milestone schedule**. Specific meeting times remain on the MONET course page. The dates follow the [UH Mānoa Spring 2027 academic calendar](https://manoa.hawaii.edu/registrar/academic-calendar/spring-2027/); no work is scheduled for spring recess. The team will agree quantitative acceptance criteria after reproducing the baseline, rather than assuming an unmeasured switching or timing capability.

{{< scroll-table "OpenISAC Lab Spring 2027 development schedule" >}}

| Weeks / dates | Development focus | Review evidence |
| --- | --- | --- |
| 1–2 · Jan 11–22 | Reproduce the baseline; audit working software, devices, wiring and UI; assign work packages. | Project proposal, setup inventory, one reproducible capture, known-issue list and acceptance criteria. |
| 3–4 · Jan 25–Feb 5 | Improve the connection/configuration/acquisition workflow; draft the mechanical layout and fixture CAD. | UI walkthrough, saved setup profile, wiring diagram and preliminary design review. |
| 5–6 · Feb 8–19 | Fit and revise printed structures; document assembly; add configuration validation and run logging. | Fixture fit check, CAD/print files, startup guide and complete sample run record. |
| 7–8 · Feb 22–Mar 5 | Integrate hardware control and pattern sequences; connect control logs to CSI captures. | Sequence playback demo, error/recovery cases and notebook checkpoint. |
| 9 · Mar 8–12 | Instrument timing paths; measure the first control/acquisition baseline before the break. | Event timeline, initial latency/jitter results and integration risk review. |
| 10 · Mar 15–19 | Spring recess. | No scheduled milestone. |
| 11–12 · Mar 22–Apr 2 | Validate synchronization and settling; resolve missing or ambiguous state/capture associations. | Timing evidence, repeated-run comparison and documented valid acquisition windows. |
| 13–14 · Apr 5–16 | Run integrated experiments; test repeatability after reassembly; have another student follow the guide. | End-to-end demo, repeatability plots, onboarding feedback and report draft. |
| 15–16 · Apr 19–30 | Fix integration defects; consolidate source, CAD, configuration and measurement documentation. | Demonstration/poster materials and a reproducible release candidate. |
| 17 · May 3–5 | Final demonstration and handoff. | Final report, recorded demonstration, design notebook and versioned handoff package. |

{{< /scroll-table >}}

January 18, February 15 and March 26 are non-instructional days. Reviews within those weeks will be arranged on instructional days. Any program-wide VIP poster event date will be announced separately.

## Final deliverables

1. A usable experiment interface with documented setup profiles, state feedback and error handling.
2. A reproducible hardware assembly package: wiring, geometry, editable CAD, print files and assembly instructions.
3. Integrated control and capture records with experiment IDs, configuration snapshots and pattern associations.
4. A synchronization and repeatability report separating intended timing from observed behavior and stating remaining limits.
5. A versioned source/documentation package, final report, demonstration video and individual contribution record.

The [MONET grading breakdown and cutoffs](../../../../projects/vip_mmwave_comm_and_sensg_integtn/#grading) apply. Keep the design notebook throughout the semester, record failed experiments as well as successful ones, and identify each student's contributions in shared deliverables.

## Websites and source code

[OpenISAC main website][openisac-site] · [OpenISAC-Edge website][edge-site] · [OpenISAC-Edge GitHub hub][edge-github]

| Component | Website | GitHub |
| --- | --- | --- |
| OCUDU / OpenISAC-Edge | [Component page][edge-page] | [Source repository][edge-repo] |
| OpenISAC CSI | [Component page][csi-page] | [Source repository (access required)][csi-repo] |
| OpenISAC RIS | [OpenISAC-Edge website][edge-site] | [OpenISAC-Edge GitHub hub][edge-github] |

[openisac-site]: https://openisac.github.io/
[edge-site]: https://openisac-edge.github.io/
[edge-page]: https://openisac-edge.github.io/products/edge/
[edge-repo]: https://github.com/OpenISAC-Edge/OpenISAC-Edge
[edge-github]: https://github.com/OpenISAC-Edge
[csi-page]: https://openisac-edge.github.io/products/csi/
[csi-repo]: https://github.com/OpenISAC-Edge/OpenISAC-CSI
