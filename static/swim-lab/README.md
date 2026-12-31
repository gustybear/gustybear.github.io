# Freestyle Rhythm Lab

Browser-only prototype for the SwimCoach AI family project. The project page embeds `/swim-lab/?embed=1` with the `swim-lab` Hugo shortcode. `/swim-lab/` opens the standalone application. The application uses plain JavaScript modules, CSS, SVG and a dependency-free Canvas 2D renderer with 3D geometry projection. It needs no API key, server computation or external JavaScript library.

## Controls and units

- Cadence counts individual arm strokes per minute. Two arm strokes form one complete cycle.
- A 2-, 4- or 6-beat kick counts total alternating kick downbeats per complete arm cycle.
- Kick offset is measured in degrees of the full arm cycle.
- Pull duration is the propulsive fraction of one arm's cycle, not a measured index of coordination.
- Breath interval counts individual arm strokes. Odd intervals alternate sides.

## Model

`m_eff * dv/dt = F_arms(t) + F_kicks(t) - k*v^2`.

Thrust uses raised-cosine pulses with a fixed impulse per arm stroke or kick. The mass, drag coefficient, impulses, pulse shapes and visual trajectories are assumed rather than fitted. Increasing cadence or kick frequency adds input; any apparent advantage cannot be interpreted as a physiological optimum. The visual mannequin is generic and does not generate the forces. No original swimming video, sensor recordings, portraits or vital-sign data are included.

The model integrates with RK4 at at least 240 steps/second. A settling interval of at least 40 seconds precedes a 12-cycle measurement window. Outputs are mean speed, 25 m cruising equivalent, distance per full cycle, coefficient of speed variation and mean mechanical drag power. Drag power is `mean(k*v^3)`, not total muscle power, metabolic effort or calories. Speed variation is not efficiency. Breathing settings affect only animation; oxygen supply, fatigue and breath-related resistance are absent. Starts, turns, three-dimensional fluid dynamics, body alignment feedback, lift and joint dynamics are absent.

Default parameters are illustrative: 60 arm strokes/min, four kicks/cycle, 45% pull duration, 60 kg effective mass, k=30 N/(m/s)^2, 60 N·s per arm stroke and 4 N·s per kick. The literature links within the app provide conceptual context, not subject-specific coefficients. A calibrated model would require repeated clean-swim trials, synchronized event labels and validation on separate sessions.

## Use and verification

Serve this directory as static files over HTTP(S); ES modules do not generally work with `file://`. A URL fragment can hold normalized model settings. Saved comparisons are held in memory for the current tab. CSV export includes the model version, all assumptions and output units. The iframe uses an origin-checked height message so its content expands with the controls and comparisons. Reduced-motion preferences pause animation initially.

The articulated animation uses smooth periodic wrist trajectories with fixed arm-segment lengths, elbow-led recovery, a bent-arm underwater pull, rotating palms, hip-led flutter kicks, delayed knee flexion and ankle follow-through. Shoulders and hips roll with different amplitudes; the head turns near pull finish without a separate lift. These are generic animation choices, not a universally prescribed stroke. Motion is informed by [USMS freestyle technique guidance](https://www.usms.org/fitness-and-training/articles-and-videos/articles/five-ways-to-improve-your-freestyle), [flutter-kick guidance](https://www.usms.org/fitness-and-training/guides/freestyle/kick), and [the variation in freestyle recoveries](https://www.usms.org/fitness-and-training/articles-and-videos/articles/freestyle-recovery-drills-for-your-swimmers).

Half- and quarter-speed playback slow the motion clock and its rhythm chart together. They do not change performance estimates. Model 1.1 changes breathing-animation timing, not the thrust/drag equations or their coefficients.

Run the model and articulation checks with:

```sh
node --test static/swim-lab/model.test.mjs static/swim-lab/pose.test.mjs
```

The tests check pulse impulse integrals, parameter bounds, breathing invariance, force balance, mass/drag/impulse responses, kick phase, and parameter extremes. Browser QA should cover live rendering, all controls, view selection, pause/reset, comparison loading, share links, CSV export and the embedded page.

## v1.2: anatomy and hand-path comparison

The avatar now has a generic East Asian appearance with short black hair and visible eyes, proportional articulated fingers and thumbs, heels, insteps, and toes. It is original procedural geometry, not an athlete portrait. Right-hand/right-foot follow cameras and an underwater face view make small details inspectable without enlarging their anatomical proportions.

`handPathAngle` (−15° to +30°, default 0°) rotates the forward arm about its shoulder in the torso's horizontal plane; positive angles turn inward. The rotation fades toward the hip finish. It is not elbow flexion or hand pitch. `handPathMetrics()` reports signed entry fingertip spacing, with each arm evaluated at its own entry, and whether the forward underwater path crosses the torso midline. Negative spacing denotes crossed entry paths. Compare table, shared links, and CSV retain the angle; CSV also includes the geometric outputs. Geometry has no calibrated effect on thrust or drag, so speed and drag-power metrics remain exactly invariant to angle-only edits.

Qualitative references: [Pan Zhanle analysis, Propulsion Swimming](https://www.youtube.com/watch?v=_KxaReYoBBw), [David Popovici analysis, Fares Ksebati](https://www.youtube.com/watch?v=3oZo0I4oLfU), MySwimPro [catch/pull](https://blog.myswimpro.com/2021/03/17/how-to-improve-your-freestyle-pull-catch/) and [hip-led flutter kick](https://blog.myswimpro.com/2023/02/21/how-to-improve-your-freestyle-kick/). The source videos are linked, not redistributed. Exact trajectories, timing, and proportions are animation choices, not extracted athlete measurements.

Run all checks with `node --test static/swim-lab/*.test.mjs`.

## v1.3: direct timing controls and coordination references

The primary timing parameter is `peakGap`, the interval from the left propulsion peak to the right one in fractions of a full cycle (0.15–0.85; default 0.5). `pullDuty` controls the common pulse duration. `leftCatchDelay` and `rightCatchDelay` specify each hand’s non-propulsive entry/catch interval and remain available under fine-tuning. There are no technique preset controls. The right peak can be dragged on the two-cycle waveform; the range slider offers the same adjustment in 0.1% steps. Moving peaks preserves impulse per arm stroke.

Right entry offset is derived from the peak gap and the difference between entry/catch delays. The visual pull, force pulse, chart and breath timing use the same event schedule. Both directional propulsion hand-offs are shown, together with mean IdC and total arm-propulsion gap/overlap coverage. These quantitative timing outputs describe assumed model events, not measured biomechanics.

The automatic front/middle/rear/mixed label is a separate geometric reference based on the opposite arm at each hand’s entry. Approximate sagittal angle boundaries (60°/120°) distinguish forward, under-shoulder and rearward positions; recovery and near-synchronous entries are identified separately. They are heuristic reference labels, not validated technique diagnoses. See [NUAA teaching guidance](https://sport.nuaa.edu.cn/2007/0704/c3676a60245/page.htm), [The Race Club’s hybrid explanation](https://theraceclub.com/aqua_note/3-styles-of-freestyle-hybrid-technique/), and [Schnitzler et al. 2009](https://www.jssm.org/volume08/iss2/cap/jssm-08-203.pdf). The terminology is not an exact translation of IdC catch-up/opposition/superposition.

The previous separate neck and upper-chest ellipsoids are replaced by a continuous shoulder-to-neck mesh, with a shorter and broader chin and a lower head attachment. The surface blends torso and head roll to remain attached during breathing.
