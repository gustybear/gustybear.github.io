---
title: Notes on the source examples
subtitle: Raspberry Pi Pico W laboratories
date: 2026-12-29
type: book
draft: false
commentable: false
weight: 14
---

[All lab materials](../)

The laboratory notes preserve the supplied handouts, including their tasks, solutions, and classroom sketches. The conversion repairs formatting, code indentation, and PDF extraction artifacts. The following issues are present in the original sources; they are identified here so students do not mistake them for conversion errors. Some examples are incomplete exercises or pseudocode rather than standalone programs.

The five separately supplied Python files pass a Python syntax check. They and the handout examples have not been tested on Pico W hardware as part of this conversion.

Network credentials and the OpenWeather API key in Labs 5–6 are replaced with placeholders in the public text, PDF copies, and page views. The teaching sequence and configuration instructions are retained.

## Labs 1–3

- Lab 1 p7: Test Program 1 uses time.sleep(2) beside comments describing 3 seconds and 4 seconds.
- Lab 1 p9: period=10000 is used with sleep_ms, but its comment says “Period of 10 ms.” The surrounding explanation correctly describes a 10-second period.
- Lab 1 pp28–30: num_cycles_per_duty_cycle = hold_ms/cycle_length_ms produces a float that is passed to range(). This affects the supplied Task 3 example/template/answer.
- Lab 1 p29: the supplied hexadecimal answer constructs an empty string for input 0 because its loop requires value > 0.
- Lab 1 has repeated section numbers 3.5 and 3.7; Lab 2 repeats 2.2. The Markdown preserves them.
- Lab 2 p19: the introductory GPIO example defines pin_output but calls pin_out.value(...), and comments contain “pint_out.” These source spellings remain.
- Lab 2 pp19–21: PWM examples mix duty(), duty_u16(), and duty_16(), including a denominator written 65546 in the source. These API/numeric inconsistencies should be checked by the instructor for the deployed MicroPython firmware; the transcription does not repair them.
- Lab 3 pp21–24: DHT reference code is explicitly annotated with deletions/strikethroughs and additions. It is not a standalone runnable file; retain the visual excerpts and page views when exporting code.
- Lab 3 Appendix A pp32–33 is intentionally presented as a nonworking generated example; the original discussion explains its defects and remains intact.

## Labs 4–6

- Lab 4 p3: source XOR truth table ends with 1 for inputs 1,1, and its NOT table is labeled XOR. The motion-light equation on p3 also lacks the complement notation visible in the subsequent simplification on p4. Source values/labels are preserved.
- Lab 4 pp12–13: SPI pseudocode uses equality/assignment and active-low SS notation inconsistently with the accompanying transfer table. This remains source pseudocode, not a verified program.
- Lab 4 pp21–22: I2C sketch uses lowercase true/false and function definitions without Python argument parentheses. It is retained as text/pseudocode.
- Lab 6 p2: astronaut example tests `wlan.isconnected` without calling it. This source behavior is retained.
- Lab 6 p15: iterative factorial sketch lacks a colon after `else`. It remains a source sketch; the separately provided factorial program is the executable reference.
- Lab 6 p29: the source complexity table has 1.0 × 10³ for n log₂ n at n = 10³, even though its timing cell is 10 ms. The source table values are preserved.

## Labs 7–9

### Lab 7

- Page 5: debounce threshold constant is 200 ms but the comment says 100 ms.
- Pages 7–8: illustrative print statements use typographic curly quotes in the PDF.
- Page 12: `num_secs` and `num_sec` are used inconsistently; `% 10` has a comment saying multiple of 7. Timer examples call functions in `callback=...()` rather than passing callback references.
- Page 13: the flag-based example defines `temp_callback`/`weather_callback` but its timer initialization still uses the earlier called functions.
- Page 22: DHT11 comment says GPIO15 while the code uses `Pin(14)`.
- Page 23 repeats section number 5 for the optional mutex section.
- Pages 26–27: `len(msg)` refers to an undefined variable in the expanded examples; `random` is imported only inside the other-core function but also used by the main routine.
- Page 28: Appendix A updates weather at 15000 ms, while Task 3 requests 7.5 seconds.
- Page 31: Appendix B has incomplete `self.baton.acquire(`, no shown initialization of `self.baton`, and `release()` after `return` in `get_time()`. These defects are visible in the PDF and were preserved, not introduced by conversion.
- Source programs include incomplete classroom fragments and have not been tested on a Pico W.

### Lab 8

- Page 2: the second blink example has no off-delay between iterations.
- Page 18: the source says “Student C: Student B does this if there is no Student B.” This apparent participant typo remains unchanged.
- The source’s dated GitHub UI labels and simplified explanations (including its password-hash analogy and merge-permission statements) remain attributed original content, not newly verified guidance.

### Lab 9

- Page 8: the table starts a sentence “he mindset matters…”; the missing T is present in the source.
- Page 9 cites Sections 3.2 and 3.6 although Section 3 has no numbered subsections in this handout.
- Page 16: the MQTT loop comment says publish every 5 seconds, but its sleep is 2 seconds.
- Appendix B passes a string as `message`, although its subsequent description says topic and msg must be bytes. Preserved for source fidelity.
- The source’s API signatures and general AI statements were converted faithfully, not updated or hardware-tested.
