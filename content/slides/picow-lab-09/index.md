---
title: "Pico W Lab 9: AI Tools and MQTT"
summary: "Classroom overview of learning with AI, clear prompts, MQTT, and a smart room monitor."
date: 2026-12-29
type: slides
draft: false
slides:
  theme: white
---

# AI Tools and MQTT

Pico W · Lab 9 · Laboratory overview

Use AI to investigate, build, and verify an IoT system.

Based on G. Sasaki's laboratory handout, developed using Microsoft Copilot.

---

## Keep ownership of the work

- Try the problem before asking for help.
- Ask for explanations and alternatives.
- Check answers against documentation and experiments.
- Be able to explain every part of your submitted program.

**Opening question:** Does code that runs prove that you understand it?

---

## Watch for learning traps

- A clear explanation can still contain a mistake.
- Generated code may not match the hardware or environment.
- Copying a fix can hide the cause of the bug.
- Skipping independent debugging weakens an essential engineering skill.

Ask what evidence would confirm or contradict an AI suggestion.

---

## The three tasks

- **Task 1:** use AI to learn MQTT and its roles.
- **Task 2:** publish and subscribe from one Pico W.
- **Task 3:** build a smart room environment monitor.

The goal is a working system **and** an explanation of how you verified it.

---

## Task 1: explain MQTT

| Role | Responsibility |
| --- | --- |
| Publisher | Sends a message on a topic |
| Broker | Receives messages and routes them to subscribers |
| Subscriber | Requests messages for selected topics |

Ask AI for a freshman-friendly analogy, then compare it with Appendix A.

---

## Topics connect senders and receivers

- A publisher sends data with a topic label.
- A subscriber chooses the topics it wants to receive.
- The broker connects those interests.
- One Pico W can both publish and subscribe.

**Discuss:** How is this different from directly sending a message to one device?

---

## Task 2: start with one Pico W

- Use the public broker specified in the handout: `test.mosquitto.org`.
- Request a small MicroPython publisher/subscriber example.
- Use a unique test topic, as directed in the lab.
- Run the code and explain the received output.

Start with no extra sensor hardware; verify the message path first.

---

## Give AI a useful prompt

| Part | What to supply |
| --- | --- |
| Goal | The result you want |
| Context | Hardware, software, constraints, and attempts |
| Task | The specific help you need |
| Format | The form of the answer |

For this lab: identify the Pico W, MicroPython, broker, and expected behavior.

---

## Debug with evidence

- Record what you expected and what actually happened.
- Read the Thonny error output and try a fix yourself.
- Provide relevant code and errors when asking AI for help.
- Test the proposed correction and explain why it works.

**Checkpoint:** Change one condition and predict the outcome before running.

---

## Task 3: smart room monitor

- Read temperature and humidity from the DHT11.
- Publish readings every **5 seconds**.
- Include a timestamp and client ID with each reading.
- Subscribe and display messages in Thonny.

Use the class topic specified in the handout for the shared demonstration.

---

## Integrate in testable stages

1. Verify the sensor reading by itself.
2. Verify one device's publish/subscribe path.
3. Combine the sensor and message format.
4. Run classmates' clients and identify each device's messages.

**Checkpoint:** Can you distinguish a local sensor error from a messaging error?

---

## Optional extensions

- Store the most recent 20 messages in a CSV file.
- Use a timer to control the publishing interval.
- Keep receiving messages between scheduled publications.

**Discuss:** Why can a blocking sleep complicate a busy client's main loop?

---

## Demonstrate and reflect

- Show timestamped temperature and humidity messages.
- Identify the publisher, broker, subscriber, and topic.
- Explain one AI suggestion you verified or corrected.
- Identify one part you can now implement without AI help.

Understanding should survive after the chat is closed.

---

## Continue with the full lab

[Lab 9 instructions](../../docs/labs/picow/lab_09/) · [Original PDF](../../docs/labs/picow/lab_09/original.pdf)

[Student reflections](../../docs/labs/picow/student-feedback/) · [Source example notes](../../docs/labs/picow/source-notes/)

The handout includes prompt examples, the MQTT summary, and reference code.
