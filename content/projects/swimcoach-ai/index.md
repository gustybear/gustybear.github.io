---
draft: false
title: "SwimCoach AI: Multimodal Sensing and Real-Time Coaching with an AI-Assisted Digital Twin"
subtext: "Family Project with Aaron Zheng"
summary: "A family project with Aaron Zheng exploring multimodal sensing, real-time coaching, and an AI-assisted swimming digital twin."
date: 2026-12-30T00:00:00-10:00
authors:
  - aaron-zheng
  - yao-zheng
project_type: "Family"
swimcoach_language: en
image:
  filename: featured.jpg
  filename_top: featured.jpg
  focal_point: Center
  alt: "Anime-style concept illustration of a swimmer wearing goggle, wrist, and ankle sensors linked to a futuristic coaching display."
tags:
  - family-project
  - active project
  - swimming
  - wearable sensors
  - artificial intelligence
---

# Executive Summary

SwimCoach AI is a family project by **Yao Zheng and Aaron Zheng**. Its objective is to use wearable sensors, vital-sign collection, and AI to help Aaron understand and improve his swimming technique. We aim to connect what he feels in the water with measurable patterns in his strokes, kicks, breathing, and effort.

The project combines a practical swimming goal with learning together about sensors, electronics, signal processing, and AI. Aaron's experience in the pool will help guide what we build and which feedback is useful.

Our long-term direction brings together **multimodal sensing**, **real-time coaching**, and an **AI-assisted digital twin**: a virtual swimmer informed by synchronized movement and physiological data. The Freestyle Rhythm Lab below is an initial simulation for exploring coordination; connecting it to measured swimming sessions and live coaching remains part of the development plan.

# Try the Freestyle Rhythm Lab

Explore stroke, kick, and breathing rhythms in our interactive virtual pool. Change the arm cadence, choose a 2-, 4-, or 6-beat kick, shift the kick timing, and watch the swimmer respond. Save different settings to compare modeled speed, 25-metre cruising time, speed variation, and mechanical drag power. Adjust the **hand-path inward angle** to compare shoulder-aligned and inward-reaching paths, with entry spacing and midline-crossing indicators. Follow the hand, foot, or face in a close-up view, and use slow motion to inspect the articulated fingers, wrist, ankle, and toes. Fine-tune the **time between the two arm-propulsion peaks**, their duration, and each arm’s entry-to-pull delay. The overlaid waves show gaps and overlaps, while an automatic reference label describes whether the resulting entry snapshots resemble front-, middle-, rear-, or mixed-quadrant coordination. Pause at either hand’s entry or scrub through a cycle to compare the motion. Start from editable **front, middle, rear, or mixed coordination profiles**, including front–middle and front–rear variants. Adjust the **same-side arm–kick time offset** in milliseconds and compare the separate left/right kick waves across a continuous cycle boundary. Two- and six-beat kicks are evenly spaced. Four-beat timing adds two alternating kicks in the breathing-side arm interval and keeps one synchronized kick in the other interval; an even 2 + 2 option remains available for comparison. The app shows each side's actual offset and the kick count between arm peaks.

The virtual swimmer now has a more detailed athletic build, with continuous shoulder and back contours, articulated hands and feet, a refined face, and smooth lighting. Close-up views help inspect posture and limb orientation throughout the stroke.

**This is an exploratory prototype with uncalibrated assumptions.** The results are not predictions of Aaron's performance or personalized training advice. Hand-path angle changes the animation only. Breathing also selects the extra-kick interval in the four-beat mode; physiological effects of breathing on speed and energy cost have not been calibrated. Oxygen demand, fatigue, starts, and turns are not modeled. Open **Inside the model** in the app to inspect the assumptions, adjust them, and read the scientific context.

{{< swim-lab >}}

# Objective

Our central question is: **Can synchronized movement and physiological measurements help Aaron make more consistent, effective technique changes?**

The initial focus is freestyle swimming: coordinating arm strokes, kicks, and breathing; developing a steady rhythm; and comparing repeated practice sessions. The aim is to turn observations into one clear adjustment at a time, then evaluate whether that adjustment helps.

# Planned Sensing Approach

| Information | Proposed collection | Purpose |
| --- | --- | --- |
| Head motion and submersion | Motion and pressure sensing near the goggles | Examine head rotation and breathing-related timing |
| Arm strokes | A wrist-mounted motion sensor | Measure stroke rhythm and consistency |
| Kicks | An ankle-mounted motion sensor | Examine kick timing and coordination with strokes |
| Vital signals | Heart-rate measurements, where reliable signals can be obtained during swimming | Add physiological context to technique and effort |
| Visual reference | Optional swimming video synchronized with sensor data | Help interpret movement patterns and review technique |

Breathing-related events would be inferred from movement and submersion signals and checked against video when available. Sensor placement, comfort, and signal quality are part of the prototype development.

# From Measurements to Practice

1. **Collect and align.** Record movement and available vital signals on a shared timeline.
2. **Review the session.** Use signal analysis and AI-assisted summaries to identify patterns in stroke, kick, and breathing coordination.
3. **Choose a focused adjustment.** Translate the observations into a practical technique cue for Aaron to try.
4. **Compare and refine.** Repeat similar swimming sets and review changes in coordination, consistency, and effort.

The first goal is useful feedback after a session. A later direction is to explore simple visual or vibration cues during swimming, once sensing and interpretation are reliable enough.

# Related Publication

The broader SwimCoachAI sensing and coaching concept is described in:

**[SwimCoachAI: A Multimodal Wearable System for Swimming Rhythm Sensing and Coaching]({{< relref "publication/xue-swimcoachai-multimodal-wearable-swimming-2026/index.md" >}})**

Xiaochan Xue, Haofan Cai, Yanjun Pan, Shuqiong Wu, and Yao Zheng. Presented at the *2026 IEEE Annual Congress on Artificial Intelligence of Things (AIoT).* DOI pending publication.

The paper presents the three-point wearable design and initial feasibility studies that inform this family project's planned sensing and feedback.

# Recognition

**Best K–12 Poster Award — Young Researcher Symposium (YRS), IEEE HealthCom 2026**

Aaron H. Zheng received this award for the poster *SwimCoachAI: A Three-Point Wearable Framework for Swimming Rhythm Coordination*. The award certificate is dated **October 21, 2026**, in **New York, New York, USA**.

# Current Status

The public Freestyle Rhythm Lab is available above as an initial browser-based prototype. The wearable work continues to focus on a comfortable setup, synchronized sensor collection, and clear session summaries. A next step is to calibrate and validate the virtual model against timed swimming trials, synchronized motion data, and video. Personalized feedback and any improvement in Aaron's swimming will be evaluated through future practice sessions.
