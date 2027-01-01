---
draft: false
title: "MONET: Machine Intelligence for Open Network Communications, Edge Computing, and Target Sensing"

subtitle: "Vertically Integrated Project (VIP), Spring 2027 - present"

summary: "Develop intelligent RF integrated sensing and communication (ISAC) systems combining wireless connectivity, sensing, edge computing, and machine intelligence."

tags:
  - vip-project
  - integrated sensing and communication
  - edge computing
  - machine intelligence
  - drone detection
  - localization
  - environmental mapping
  - autonomous systems
  - industrial automation
  - recent-project
  - active-project

date: 2026-12-29T00:00:00-10:00

authors:
  - Yao Zheng

image:
  filename: featured.png
  filename_top: featured.png
  focal_point: Center
  preview_only: true

links:
  - name: CRN
    url: /projects/vip_mmwave_comm_and_sensg_integtn/#logistics
  - name: Virtual SDR Lab
    url: /monet-lab/
  - name: Spring 2027 documents
    url: /docs/projects/openisac-lab/spring-2027/

# CRN access note (source only): Spring 2027 passcode is Invent27.
# To add a semester, copy the list entry below, change semester/passcode and its
# course CRNs. Each entry has its own passcode; remove obsolete semesters.
# These settings are public in GitHub; the prompt is a casual reveal gate.
crn_semesters:
  - semester: "Spring 2027"
    passcode: "Invent27"
    courses:
      - course: "ENGR 296"
        crn: "55755"
      - course: "ENGR 396"
        crn: "55756"
      - course: "ECE 496"
        crn: "56561"
---

# Executive Summary

MONET integrates RF communication, sensing, edge computing, and machine intelligence in cellular and Wi-Fi networks. Applications span object detection and tracking, localization and environmental mapping, connected mobility, autonomous systems, industrial automation, and sensing-aware network optimization.

## Virtual SDR & ISAC Lab

Experiment with a virtual transmitter and receiver: choose OFDM, DFT-s-OFDM, OTFS, AFDM, single-carrier QAM, an LFM chirp, or a composite OFDM + chirp waveform. Change bandwidth, channel conditions and target properties to compare EVM, constellations, peak-to-average power ratio (PAPR), range resolution, radar cross section (RCS), ranging and angle estimation.

{{< monet-lab >}}

## Spring 2027: OpenISAC Lab development

This offering starts with **[OpenISAC Lab][openisac-site] development**: a programmable RF environment for automated, repeatable integrated sensing and communication experiments. MONET focuses on the experiment interface, [OCUDU-based OpenISAC-Edge][edge-page] and [OpenISAC CSI][csi-page] integration, data logging, and coordination of transmitter, receiver and [OpenISAC RIS][edge-site] control. The work also covers reproducible hardware assembly and 3D-printed fixtures.

**[Spring 2027 project documents and development schedule](../../docs/projects/openisac-lab/spring-2027/)** — component overview, starting baseline, work packages, milestones and completion evidence.

**OpenISAC resources:** [Main website][openisac-site] · [OpenISAC-Edge website][edge-site]

| Component | Website | GitHub |
| --- | --- | --- |
| OCUDU / OpenISAC-Edge | [Component page][edge-page] | [Source repository][edge-repo] |
| OpenISAC CSI | [Component page][csi-page] | [Source repository (access required)][csi-repo] |
| OpenISAC RIS | [OpenISAC-Edge website][edge-site] | [OpenISAC-Edge GitHub hub][edge-github] |

# Logistics {#logistics}

## CRN

{{< crn-access >}}


## Personnel

| Role / Personnel | Office Hours |
| --- | --- |
| Advisor: Yao Zheng ([Email](#email-bWFpbHRvOnlhby56aGVuZ0BoYXdhaWkuZWR1P3N1YmplY3Q9JTVCVklQJTIwTU9ORVQlNUQ=)) | [Schedule office hours](https://calendly.com/yaozheng-hawaii/30min) |

## Meeting

| Time | Location    |
| ---- | ---         |
| TBD  | HH488, Zoom |

## Workload

| ENGR196        | ENGR296        | ENGR396        | EE496[^1]          | Deliverables[^2]                                                                                            |
| ---            | ---            | ---            | ---            | ---                                                                                                     |
| $ \geq $ 3 H/W | $ \geq $ 3 H/W | $ \geq $ 6 H/W | $ \geq $ 8 H/W | {{< spoiler text="One per group">}} Indicate the authors of the appropriate sections.{{< /spoiler >}} |


## ECE 496 Senior Capstone Instructions

Students enrolled in ECE 496 must follow the department's [ECE 496 Senior Capstone Design instructions](https://ece.hawaii.edu/student/undergrad/instructions-for-ece-496), including registration and safety procedures, written report requirements, oral presentations and the poster session, and final submission requirements.

---

# Grading

## General Breakdown

| Category                                                                                                                                                                                                                             | Portion of Grade |
| ---                                                                                                                                                                                                                                  | ---              |
| {{< spoiler text="1- Quality of project work">}} Engagement, pursuit of knowledge necessary for project, contributions to technical progress of project, (396 and 496: contributions to management of project). {{< /spoiler >}} | 35%                  |
| {{< spoiler text="2- Documentation and records">}} Design notebook, wiki documentation, presentations, Reports. {{< /spoiler >}}                                                                                                   | 35%                |
| {{< spoiler text="3- Teamwork and interaction">}} Attendance to meetings, contributions to team, peer evaluations, team presentations and reports {{< /spoiler >}}                                                                 | 30%                |

## Breakdown by Deliverable

| Deliverable                            | ENGR 196/296/396 | EE496/499 | Applicable Categories |
| ---                                    | ---              | ---       | ---                   |
| Project proposal report                | 10%              | 10%       | 1,2,3                 |
| Preliminary design review presentation | 15%              | 20%       | 1,2,3                 |
| Design notebook check                  | 10%              | 5%        | 1,2                   |
| VIP poster session presentation        | 10%              | 15%       | 1,2,3                 |
| Final report draft (proofed by peers)  | N/A              | N/A       | 1,2,3                 |
| Final recorded video presentation      | 20%              | 25%       | 1,2,3                 |
| Final report                           | 25%              | 15%       | 1,2,3                 |
| Design notebook final check            | 10%              | 10%       | 1,2                   |

## Cutoffs

Each threshold is the minimum final project percentage required for that grade. This scale matches the published ECE 260 and ECE 361 course scales and applies to the Spring 2027 offering.

| Letter Grade | Minimum Final Project Percentage |
| --- | --- |
| A | 90% |
| A- | 87% |
| B+ | 83% |
| B | 80% |
| B- | 77% |
| C+ | 73% |
| C | 70% |
| C- | 67% |
| D+ | 63% |
| D | 60% |
| D- | 57% |
| F | Below 57% |

---

# Iterations

| Semester | Topic | Documents |
| --- | --- | --- |
| Spring 2027 | [OpenISAC Lab][openisac-site] development | [Overview and development schedule](../../docs/projects/openisac-lab/spring-2027/) |

---

[^1]: This course adheres to UH Manoa W focus requirements and ECE Department requirements. So you are required to write 4,000 words or more throughout the semester, split between the proposal and the final report.

[^2]: Reports should be uploaded to the Google Drive before the deadline. Late reports are subject to a minimum 15% reduction in grade. Presentation files (PowerPoint or PDF) should be uploaded to the Google Drive before or immediately after your presentation.

[openisac-site]: https://openisac.github.io/
[edge-site]: https://openisac-edge.github.io/
[edge-page]: https://openisac-edge.github.io/products/edge/
[edge-repo]: https://github.com/OpenISAC-Edge/OpenISAC-Edge
[edge-github]: https://github.com/OpenISAC-Edge
[csi-page]: https://openisac-edge.github.io/products/csi/
[csi-repo]: https://github.com/OpenISAC-Edge/OpenISAC-CSI


