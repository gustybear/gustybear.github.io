# Pico W Virtual Lab

A dependency-free browser companion to the x96 Pico W laboratories and proposed ECE 161 course. Open `index.html` locally or visit `/picow-lab/` on the website. The project page embeds it with the `picow-lab` Hugo shortcode.

## Workbook connections

| Module | Workbook concepts |
| --- | --- |
| Signals | Lab 2 light-dependent voltage divider, scaled ADC readings, calibration and PWM; Lab 3 active-low digital input |
| OLED | Lab 4 joystick mapping and a 30-pixel paddle on a 128 × 64 display |
| Network | Lab 5 HTTP RGB commands; Lab 9 MQTT room-monitor messages |
| Multitasking | Lab 7 one-second clock flags, 7.5-second sensor flags and a server on the second core |

The models are deterministic teaching examples, not a MicroPython emulator or an electrical simulator. They do not use Wi-Fi, open sockets, or connect to a broker. The light-divider response is simplified; ADC values use the `read_u16()` scaled range. Calibration endpoints must differ and remain in the correct order. The scheduling model intentionally shows Boolean timer flags coalescing while a main-loop server blocks.

Pong is adapted for this exercise: the paddle sits at y=59 and a miss resets the ball, whereas the workbook uses y=53 and a bottom-wall bounce. The HTTP view uses a sample JSON response rather than the workbook server's HTML. The sensor interval follows Lab 7 Task 3 (7.5 seconds); the appendix has a different example.

`model.js` contains the pure models, `app.js` connects them to the controls, and `embed.js` reports the document height to a same-origin parent. Workbooks remain the source for physical wiring and hardware procedures.

From the repository root, run model checks with:

```sh
node scripts/picow-lab-tests.mjs
```

The live acceptance checks cover all four tabs, input boundaries, tab changes while running, narrow layouts, the embedded app, and the Projects/Teaching links.
