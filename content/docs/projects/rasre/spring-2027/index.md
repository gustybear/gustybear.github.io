---
type: book
commentable: false
title: "28 GHz Transmitarray Simulation and Fabrication — Spring 2027"
linkTitle: Spring 2027
summary: "RASRE development plan from unit-cell electromagnetic simulation to finite-array analysis, fabrication and prototype validation."
date: 2026-12-29T00:00:00-10:00
weight: 1
toc: true
---

[RASRE course page](../../../../projects/vip_reflectarray_and_applications/) · [Project documents](../../)

## Project summary

The Spring 2027 RASRE iteration develops a **28 GHz transmitarray**, progressing through **unit-cell simulation, array simulation and fabrication**. A transmitarray shapes a wave passing through an aperture by controlling the transmitted field across that aperture. The project must therefore evaluate transmission performance, not substitute the reflection-only response of a reflectarray.

The semester goal is a manufacturable baseline design, a traceable set of simulations, and a fabricated and assembled prototype with an initial validation record. The aperture size, substrate stackup, feed geometry, polarization, bandwidth and performance targets will be selected at the requirements review. Reconfigurable cells and electronic control are possible extensions after the basic transmitarray design is validated.

## Design workflow and review gates

| Stage | Main question | Required evidence before advancing |
| --- | --- | --- |
| Requirements and fabrication constraints | What can the available process and measurement setup realize at 28 GHz? | Requirements sheet, candidate stackup and materials, feed/fixture concept, fabrication rules and lead-time estimate. |
| Unit-cell simulation | Can realizable cell geometries provide useful transmission phase control with acceptable loss? | Converged complex transmission/reflection data, polarization and angle checks, and a parameterized cell library. |
| Array simulation | Does the illuminated finite aperture produce the intended beam with the selected cells? | Aperture design, phase/geometry map, finite-array analysis, convergence evidence and sensitivity study. |
| Fabrication release | Is the design complete and consistent with the fabrication process? | Reviewed manufacturing files, drawings, material/stackup details, tolerances, assembly plan and frozen design revision. |
| Assembly and validation | Does the prototype match the intended geometry and simulated behavior? | Inspection record, measured dimensions, setup/calibration description, initial RF measurements and discrepancy analysis. |

## 1. Unit-cell simulation

Start with a parameterized passive unit cell compatible with the available fabrication process. Use the chosen electromagnetic solver's periodic-boundary and port workflow to represent the intended periodic environment. Keep excitation, polarization, reference planes and material definitions consistent across sweeps.

- Sweep geometry and frequency around 28 GHz. Record complex transmission and reflection, including co-polarized and cross-polarized terms where applicable.
- Compare transmission magnitude and phase together. Select a set of usable cell states or geometries; document phase coverage, insertion loss and gaps rather than assuming complete 360-degree coverage.
- Verify mesh and solver convergence, phase reference/de-embedding choices, and energy consistency for the modeled material losses and propagating modes.
- Evaluate relevant incidence angles and polarizations, including the range expected from the selected feed across the aperture.
- Examine fabrication sensitivity: trace/gap dimensions, layer thickness, alignment and the material-property uncertainty appropriate to the selected process.

**Deliverable:** parameterized simulation files, sweep scripts or procedures, exported data, convergence plots and a cell-selection table linking each geometry to its transmission response.

## 2. Array simulation

Define the aperture, feed position and target beam direction or focal region. Derive the required aperture phase distribution from that geometry, map it to the realizable cell library, and retain both the requested and implemented phase maps.

- Account for the feed's phase and amplitude illumination; use the actual feed model when available.
- Start with an aperture-level estimate, then simulate a representative subarray and the finite array at a computationally feasible size.
- Examine edge effects, inter-cell coupling, incidence-angle variation and phase quantization. A periodic unit-cell sweep alone does not validate the finite transmitarray.
- Report beam direction, realized gain when supported by the model, beamwidth, sidelobe levels, polarization and frequency response. Define each normalization and reference clearly.
- Study alignment and fabrication tolerances before freezing the layout. Separate feed effects, material loss, spillover and discretization effects where the model allows.

**Deliverable:** aperture/geometry maps, finite-array model, radiation-pattern and frequency plots, sensitivity results and a comparison with the simpler aperture estimate.

## 3. Fabrication and assembly

Confirm process capabilities and lead times early enough to inform the design. The baseline may use a PCB or another suitable planar/multilayer process; no substrate, layer count or supplier is fixed by this plan.

- Prepare the manufacturing output required by the selected process, such as Gerber/drill files or equivalent geometry exports, plus stackup, material and dimensioned drawings.
- Check minimum features, layer registration, board outline, holes, spacers and mechanical interfaces. Include a unit-cell or small-array coupon when it helps validate process assumptions.
- Design alignment fixtures and supports, including 3D-printed parts where useful. Keep supports clear of the aperture when practical and evaluate any RF effects they introduce.
- Freeze a reviewed design revision before fabrication. Record the released files and any changes made during assembly.
- Inspect the fabricated parts, measure critical dimensions and document material or assembly deviations before RF testing.

**Deliverable:** editable design sources, reviewed manufacturing package, assembly/fixture files, inspection photographs and dimensions, and an assembled prototype.

## 4. Initial validation

Use the available 28 GHz instrumentation and an agreed reference measurement. Document the geometry, calibration or reference procedure, alignment and uncertainty. Choose near-field or far-field measurements based on the aperture and available range; label the measurement regime explicitly.

Compare simulation and measurement using matched frequency, polarization and geometry. Include a reference configuration so that a change in the feed or setup is not mistaken for transmitarray performance. Record discrepancies and likely causes before changing the design.

**Deliverable:** raw and processed measurement data, a reproducible setup description, simulation/measurement comparisons and a prioritized revision list. Simulated performance must remain clearly labeled until measured.

## Development schedule

This is a **planned milestone schedule** aligned with the [UH Mānoa Spring 2027 academic calendar](https://manoa.hawaii.edu/registrar/academic-calendar/spring-2027/). Fabrication timing depends on the selected process and review results; obtain lead-time information in January and update the release date accordingly. Fabrication is a core objective, so an unresolved delay must be reported early with a revised plan rather than recorded as a completed prototype.

{{< scroll-table "RASRE Spring 2027 transmitarray development schedule" >}}

| Weeks / dates | Development focus | Review evidence |
| --- | --- | --- |
| 1–2 · Jan 11–22 | Define the 28 GHz application, aperture/feed concept and fabrication constraints; establish solver workflow. | Project proposal, requirements, tool/material choices and fabrication lead-time estimate. |
| 3–5 · Jan 25–Feb 12 | Build and converge the unit-cell model; sweep geometry, frequency, angle and polarization; check tolerance sensitivity. | Unit-cell design review, usable transmission-response library and documented tradeoffs. |
| 6–7 · Feb 15–26 | Design the aperture phase map; model feed illumination and representative subarrays. | Preliminary array design, phase-error map and initial pattern estimates. |
| 8–9 · Mar 1–12 | Validate the finite array and tolerances; close fabrication-review items and release the approved design. | Array design review, frozen manufacturing package, fixture/coupon plan and confirmed lead time. |
| 10 · Mar 15–19 | Spring recess. | No scheduled milestone. |
| 11–12 · Mar 22–Apr 2 | Track fabrication; build fixtures; prepare and check the measurement setup. | Fabrication status, fixture files, assembly instructions and reference measurement. |
| 13–14 · Apr 5–16 | Fabricate/receive and inspect parts as lead times allow; assemble and align the prototype. | Inspection record, measured dimensions, fixture fit check and assembly evidence. |
| 15–16 · Apr 19–30 | Perform initial measurements; compare with simulation; prepare demonstration and report. | Matched simulation/measurement plots, discrepancy analysis and demonstration/poster materials. |
| 17 · May 3–5 | Final demonstration and handoff. | Prototype status, final report, recorded demonstration, design notebook and versioned design package. |

{{< /scroll-table >}}

January 18, February 15 and March 26 are non-instructional days; schedule reviews on instructional days within those weeks. Program-wide VIP event dates will be announced separately.

## Final deliverables and assessment

1. A reproducible unit-cell model and transmission-response library with convergence and sensitivity evidence.
2. An aperture design and finite-array simulation package with clearly defined performance metrics.
3. A reviewed fabrication package, editable design/fixture files and documented prototype status.
4. An assembly and initial validation record comparing the fabricated geometry and RF response with the design.
5. A final report, demonstration video, design notebook and individual contribution record.

The [RASRE grading breakdown and cutoffs](../../../../projects/vip_reflectarray_and_applications/#grading) apply. Reviews assess engineering reasoning, documented design decisions, reproducibility and contributions as well as the demonstrated result. Keep uncompleted fabrication or measurement steps visible in the final status and explain their effect on the conclusions.

## Simulation references

- [Ansys HFSS: Floquet Ports Theory](https://ansyshelp.ansys.com/public/views/secured/electronics/v261/en/Subsystems/HFSS/Content/HFSS/FloquetPortsTheory.htm) — periodic unit-cell excitation and modal scattering parameters.
- [Ansys HFSS: Assigning Arrays](https://ansyshelp.ansys.com/public/views/secured/electronics/v261/en/subsystems/HFSS/Content/HFSS/AssigningArraysinHFSS.htm) — finite-array modeling options; select a method compatible with available computing resources and licenses.
- [Dassault Systèmes: periodic-to-finite frequency-selective-surface workflow](https://www.3ds.com/products/simulia/blog/complex-conformal-frequency-selective-surfaces-based-radome-design/) — an official CST example of angle-dependent cell analysis and finite-structure validation; the worked example is a radome, not this transmitarray.


