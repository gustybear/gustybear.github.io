# Freestyle Rhythm Lab

Browser-only prototype for the SwimCoach AI family project. The project page embeds `/swim-lab/?embed=1` with the `swim-lab` Hugo shortcode. `/swim-lab/` opens the standalone application. The application uses plain JavaScript modules, CSS, SVG and a dependency-free WebGL surface renderer composited over a Canvas 2D pool, with Canvas-only fallback. It needs no API key, server computation or external JavaScript library.

## Controls and units

- Cadence counts individual arm strokes per minute. Two arm strokes form one complete cycle.
- A 2-, 4- or 6-beat kick counts total alternating kick downbeats per complete arm cycle.
- Arm–kick offset is a signed fraction of a full arm cycle, displayed in milliseconds relative to the left arm propulsion peak.
- Pull duration is the propulsive fraction of one arm's cycle, not a measured index of coordination.
- Breath interval counts individual arm strokes. Odd intervals alternate sides.

## Model

`m_eff * dv/dt = F_arms(t) + F_kicks(t) - k*v^2`.

Thrust uses raised-cosine pulses with a fixed impulse per arm stroke or kick. The mass, drag coefficient, impulses, pulse shapes and visual trajectories are assumed rather than fitted. Increasing cadence or kick frequency adds input; any apparent advantage cannot be interpreted as a physiological optimum. The visual mannequin is generic and does not generate the forces. No original swimming video, sensor recordings, portraits or vital-sign data are included.

The model integrates with RK4 at at least 240 steps/second. A settling interval of at least 40 seconds precedes a 12-cycle measurement window. Outputs are mean speed, 25 m cruising equivalent, distance per full cycle, coefficient of speed variation and mean mechanical drag power. Drag power is `mean(k*v^3)`, not total muscle power, metabolic effort or calories. Speed variation is not efficiency. Breathing settings affect the pose and the extra-kick interval in breathing-side four-beat mode; oxygen supply, fatigue and breath-related resistance are absent. Starts, turns, three-dimensional fluid dynamics, body alignment feedback, lift and joint dynamics are absent.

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

The primary timing parameter is `peakGap`, the interval from the left propulsion peak to the right one in fractions of a full cycle (0.15–0.85; default 0.5). `pullDuty` controls the common pulse duration. `leftCatchDelay` and `rightCatchDelay` specify each hand’s non-propulsive entry/catch interval and remain available under fine-tuning. Version 1.3 introduced raw timing controls; version 1.4 also supplies editable teaching profiles. The right peak can be dragged on the two-cycle waveform; the range slider offers the same adjustment in 0.1% steps. Moving peaks preserves impulse per arm stroke.

Right entry offset is derived from the peak gap and the difference between entry/catch delays. The visual pull, force pulse, chart and breath timing use the same event schedule. Both directional propulsion hand-offs are shown, together with mean IdC and total arm-propulsion gap/overlap coverage. These quantitative timing outputs describe assumed model events, not measured biomechanics.

The automatic front/middle/rear/mixed label is a separate geometric reference based on the opposite arm at each hand’s entry. Approximate sagittal angle boundaries (60°/120°) distinguish forward, under-shoulder and rearward positions; recovery and near-synchronous entries are identified separately. They are heuristic reference labels, not validated technique diagnoses. See [NUAA teaching guidance](https://sport.nuaa.edu.cn/2007/0704/c3676a60245/page.htm), [The Race Club’s hybrid explanation](https://theraceclub.com/aqua_note/3-styles-of-freestyle-hybrid-technique/), and [Schnitzler et al. 2009](https://www.jssm.org/volume08/iss2/cap/jssm-08-203.pdf). The terminology is not an exact translation of IdC catch-up/opposition/superposition.

The previous separate neck and upper-chest ellipsoids are replaced by a continuous shoulder-to-neck mesh, with a shorter and broader chin and a lower head attachment. The surface blends torso and head roll to remain attached during breathing.

## v1.4: teaching profiles and continuous arm–kick synchronization

Four buttons initialize front, middle, rear, and mixed arm timing while keeping fine-tuning available. Mixed has explicit front–middle and front–rear variants plus mirroring. Profile application sets all four timing inputs atomically, before updating dynamic slider limits. The preset status is based on exact raw timing matches, while the motion reference is independently derived from both entry snapshots. Selecting a preset pauses at left entry in side view for inspection.

Front uses pull duration .38, entry delays .44/.44 and peak spacing .50. It produces about 30° at both entry snapshots; moving only the peak spacing from default cannot create bilateral front coordination. Middle is about 90°, rear about 147°. The front–middle variant uses .38/.44/.29/.35 (pull/left delay/right delay/peak gap), with approximately 90°/30° observations. Front–rear uses .40/.22/.35/.41. These are constructed examples fitted to this animation's teaching poses, not athlete measurements or motion capture.

References reviewed: [梦觉教游泳《20.各种交叉模式》](https://www.youtube.com/watch?v=IjfJpg4g1ig) (visual samples at 2:06 front, 3:09 middle, 5:15 rear, and 5:45 mixed); [NUAA teaching definitions](https://sport.nuaa.edu.cn/2007/0704/c3676a60245/page.htm); [The Race Club on asymmetric hybrid timing](https://theraceclub.com/aqua_note/freestyle-technique-why-the-hybrid-freestyle-works-for-middle-distance-swims/). Categories vary between coaching systems and are distinct from IdC.

`armKickOffset` replaces the degree-based UI. For uniform patterns it is bounded to ±1/kickBeats cycles and shifts one continuous, alternating 2/4/6-beat clock relative to the left arm force peak. `kickCoordinationMetrics()` reports each side's nearest same-side downbeat offset in fractions and milliseconds. Symmetric two- and six-beat rhythms can align both same-side peaks; uniform four-beat cannot, because the second arm peak coincides with the same foot again. Version 1.4 used uniform 2+2; version 1.5 adds breathing-side 3+1/1+3 coordination. No kick clock is restarted at a hand entry or cycle boundary.

Left and right foot force waves are shown separately across two continuous arm cycles; the gold line marks the cycle boundary. The pose's maximum downward toe motion is aligned with the model's per-foot force peak in the hip frame. Coaching cues about same-side catch or opposite-hand entry are not equated with the modeled arm force peak. See [Effortless Swimming's timing explanation](https://effortlessswimming.com/the-5-core-principles-of-fast-freestyle-5-find-your-rhythm-and-timing/) and [USMS kick guidance](https://www.usms.org/fitness-and-training/guides/freestyle/kick). Legacy shared links using `kickPhase` retain their alternating force schedule through conversion; new links and CSV export use `armKickOffset` and include both side offsets.

## v1.5: refined athlete anatomy

A continuous procedural torso and neck replaces the segmented mannequin. The surface includes restrained pectoral, abdominal, clavicle and scapular relief; hip-to-shoulder twist and reach-dependent scapular contours follow the existing skeleton. Swept limbs preserve shared elbow and knee rings, with shaped upper arms, forearms, quadriceps and calves. A jammer swimsuit replaces the torso suit. The generic East Asian adult face uses a smooth jaw/forehead profile, integrated facial relief, fitted goggles and short wet hair; continuous palms and feet preserve the original hand and foot landmarks.

Smooth per-fragment WebGL lighting and depth testing remove faceted shading and painter-order artifacts. Adjacent vertex normals are averaged within material groups, the geometry buffer is reused, and pixel ratio is capped at 2. Context loss or unavailable WebGL uses the Canvas fallback. Whole-body framing is closer for easier inspection. The anatomy refinement preserves skeletal proportions and arm paths. The breathing-side four-beat timing update below separately changes the kick schedule; these visual details do not change the assumed drag coefficient or force impulses.

### Breathing-side four-beat coordination

The default four-beat schedule includes one same-side downbeat at each modeled arm-force peak at zero offset, with two extra alternating downbeats in the breathing-side arm interval. It follows the breathing schedule, including bilateral breathing; the exact subdivision is an illustrative model choice. The non-breathing-side interval retains its synchronized kick and has no extra downbeats. Even 2+2 remains an optional comparison. A readout counts actual kicks in each arm-peak interval, counting its start and excluding its end, and separately shows strictly-between events and exact boundary synchronization. See [USMS Kick Timing 101](https://www.usms.org/fitness-and-training/articles-and-videos/articles/kick-timing-101) and [Effortless Swimming](https://effortlessswimming.com/which-freestyle-kick-is-best-with-brenton-ford/) for coaching context.

For unequal four-beat patterns, the offset range is narrower (±min(peakGap, 1−peakGap)/6 cycles) to preserve the four-event count through breathing-side transitions. A six-cycle forcing window preserves the breathing-linked schedule during steady-state integration. The body turn gains a modest smooth breathing component; arm phase and recovery duration remain controlled by the existing timing settings.
