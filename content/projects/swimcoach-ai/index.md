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

- **Set the rhythm.** Adjust stroke rate and breathing, then try 2, 4, or 6 kicks per full arm cycle.
- **See the timing.** Watch hand entry in slow motion and use the waveforms to spot gaps or overlaps between arm pulls.
- **Compare settings.** Save combinations and compare simulated speed, 25 m time, speed variation, and power needed to overcome drag.

**Model limits.** Hand path affects only the animation. The uncalibrated model cannot predict personal performance or guide individual training. See **Inside the model** for assumptions.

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
