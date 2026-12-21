---
title: "ISAC 2.0 — Proposed JSPS Summer 2027 Mini-Course"
subtext: "Summer 2027 (proposed) · Osaka University · Eight weeks · Acceptance pending"
summary: "Proposed for a summer 2027 JSPS visit at Osaka University: eight weeks on Edge & IoT, AI, Quantum, and Chips through OpenISAC. Acceptance pending."
date: 2026-12-20
featured: false
draft: false
authors:
  - Yao Zheng
image:
  filename: featured.jpg
  filename_top: featured.jpg
  fit: cover
  focal_point: Center
  alt: "Osaka Castle and skyline with ISAC 2.0, JSPS Mini-Course, Osaka University, Summer 2027, in a minimalist green-and-ivory design."
tags:
  - integrated sensing and communication
  - OpenISAC
  - proposed course
  - summer 2027
---

> **Proposed for summer 2027 — acceptance pending.** This mini-course is planned for a proposed JSPS summer visit at **Osaka University**. The JSPS visit has not yet been accepted. Exact dates, meeting times, and participation arrangements remain to be confirmed.

## Course overview

**ISAC 2.0** explores integrated sensing and communication through open platforms, connected devices, intelligent processing, emerging quantum concepts, and integrated hardware.

[OpenISAC](https://openisac.github.io/) provides the common framework for the whole course. It is introduced in Week 1 and revisited throughout four two-week modules:

- **Weeks 1–2: ISAC on the Edge** — edge computing, IoT, and open experimental platforms.
- **Weeks 3–4: ISAC with AI** — learning from wireless measurements and adapting sensing and communication.
- **Weeks 5–6: ISAC with Quantum** — quantum sensing and measurement concepts, with careful comparison to classical approaches.
- **Weeks 7–8: ISAC Chips** — RF and mixed-signal hardware, integration, and system–chip co-design.

The proposed format combines a weekly lecture with a guided discussion, notebook exercise, or demonstration. Activities may use simulations or recorded measurements; live hardware demonstrations will depend on host resources.

## Learning goals

By the end of the proposed mini-course, participants should be able to:

1. Explain sensing–communication tradeoffs and organize a reproducible experiment using the OpenISAC framework.
2. Relate IoT and edge-computing constraints to CSI acquisition, synchronization, latency, and local processing.
3. Develop and evaluate an AI-assisted sensing workflow with suitable baselines and separate training and evaluation data.
4. Explain introductory quantum sensing and measurement concepts and identify the assumptions and resources needed for a fair classical comparison.
5. Connect RF and mixed-signal hardware choices to system performance, power, and implementation limits.
6. Present a small, reproducible ISAC 2.0 study or system design that connects at least two of the four modules.

## Proposed eight-week schedule

Each topic receives two weeks. OpenISAC is the shared platform across all four modules.

| Week | Module     | Main topics                                                                          | Guided activity or output                                                      |
| ---- | ---------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| 1    | Edge & IoT | ISAC foundations; OpenISAC overview; IoT nodes, gateways, and edge processing        | Map an end-to-end sensing–communication system and define an experiment        |
| 2    | Edge & IoT | Open wireless platforms; CSI acquisition; synchronization, calibration, and latency  | Analyze a sample CSI dataset and document a reproducible edge workflow         |
| 3    | AI         | Features and representations; supervised learning; data splits and evaluation        | Build a simple sensing baseline and compare it with a learned model            |
| 4    | AI         | AI-assisted sensing; adaptive measurement and feedback; robustness across conditions | Evaluate a feedback or adaptation strategy in simulation or recorded data      |
| 5    | Quantum    | States, coherence, interference, and measurement; introductory quantum sensing       | Explore a simple interference or measurement model in a notebook               |
| 6    | Quantum    | Quantum-assisted sensing and communication concepts; noise and resource accounting   | Compare a selected concept with a classical baseline and state its assumptions |
| 7    | Chips      | RF front ends, converters, timing, antennas, and mixed-signal integration            | Create an ISAC signal-chain diagram and a performance/power budget             |
| 8    | Chips      | System–chip co-design; hardware constraints; integration and validation              | Present a final notebook or design study connecting the modules                |

## Participation and proposed outputs

**Audience:** Graduate students, advanced undergraduates, and researchers interested in wireless systems, sensing, IoT, AI, or hardware.

**Suggested preparation:** Basic signals and systems, wireless communication concepts, and Python or MATLAB. Introductory quantum concepts will be covered within the course.

Participants would develop one short notebook or design note per two-week module and a final presentation. The final study may use a shared dataset, a simulation, or a hardware concept; it does not require access to quantum hardware or chip fabrication.

This is a proposed research mini-course. Formal enrollment, academic credit, and assessment arrangements have not been set.

## OpenISAC resources

- [OpenISAC hub and experimental lab](https://openisac.github.io/#lab)
- [OpenISAC-Edge repository](https://github.com/OpenISAC-Edge/OpenISAC-Edge)
- [OpenISAC-AI and the ISAC² workshop](/isac2-2027/)
- [OpenISAC-Quantum and the QEMI workshop](/qemi-2027/)

The experimental lab currently contains placeholders for OCUDU-CSI and RIS control. Course notes, datasets, slides, and any recordings will be linked here as they become available.
