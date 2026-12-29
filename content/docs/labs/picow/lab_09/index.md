---
title: "Lab 9 AI Tools"
subtitle: "Raspberry Pi Pico W laboratories"
date: 2026-12-29
type: book
draft: false
commentable: false
summary: "Complete converted source handout: Lab 9 AI Tools."
weight: 9
tags:
  - teaching
  - picow
  - labs
---

[All Pico W labs](../) · [Original PDF](original.pdf)

[Editable source handout](original.docx)

[Markdown source](https://github.com/gustybear/gustybear.github.io/blob/main/content/docs/labs/picow/lab_09/index.md)

<!-- Source page 1 -->

**Lab 9 AI Tools**
G. Sasaki January 8, 2026
Developed using Microsoft CoPilot

**Contents**

- Why AI Is Important to the Computer Engineering Profession

- Risks To Learning When Using AI

- How a Student Can Learn Optimally Using AI — While Avoiding the Risks

- Let’s Practice

- Writing Effective Prompts

- Project Development with AI

## 1. Why AI Is Important to the Computer Engineering Profession

AI matters to computer engineers for one simple reason: the systems we build today are too complex to
design, debug, and maintain without intelligent tools.

But let’s break that into the parts that really matter for your education and future career.

| Importance | Explanation |
| --- | --- |
| AI helps engineers understand complex systems faster | Computer engineering spans hardware, software, networking, embedded systems, digital logic, and more. AI accelerates learning by:<br>• explaining unfamiliar concepts in plain language<br>• breaking down datasheets, timing diagrams, and error messages<br>• helping students visualize how systems fit together<br>• offering alternative explanations when something doesn’t click Professionals use AI the same way: to quickly understand new tools, protocols, and architectures. |
| AI improves debugging — one of the hardest engineering skills | Debugging is where engineers spend most of their time. AI helps by:<br>• interpreting cryptic compiler or runtime errors<br>• suggesting where a logic or timing failure might be happening<br>• helping trace interactions between hardware and software<br>• proposing test cases you might not think of In industry, AI-assisted debugging is already standard practice for firmware, digital hardware, and embedded systems. |

{{< spoiler text="Original PDF page 1" >}}

[![Original Lab 9, page 1, including all figures and original layout](source-pages/page-01.webp)](source-pages/page-01.webp)

{{< /spoiler >}}

<!-- Source page 2 -->

| Importance | Explanation |
| --- | --- |
| AI supports better design decisions | Modern engineering is about trade-offs:<br>• power vs. performance<br>• cost vs. reliability<br>• hardware vs. software implementation<br>• latency vs. throughput AI can help engineers explore design alternatives, compare architectures, and reason about constraints. It doesn’t replace engineering judgment — it amplifies it. |
| AI helps with documentation and communication | Professional engineers write constantly:<br>• design specs (specifications)<br>• architecture diagrams<br>• test plans<br>• bug reports<br>• user documentation AI helps by:<br>• improving clarity<br>• organizing ideas<br>• generating diagrams<br>• translating technical details for different audiences Clear communication is a career superpower, and AI strengthens it. |
| AI is embedded in modern engineering tools | Today’s engineering workflow already includes AI:<br>• EDA (Electronic Design Automation) tools use AI for synthesis, placement, and routing. EDA is Computer Aided Design (CAD) for digital circuits.<br>• IDEs (Integrated Development Environment) use AI for code completion and static analysis. Note that an example IDE is Thonny, which is a convenient environment to write python code for your Pico W.<br>• Cloud platforms use AI for monitoring and anomaly detection<br>• Chip design companies use AI for verification and simulation acceleration Learning to work with AI is part of being fluent in the modern toolchain. |
| AI expands what engineers can build | AI makes it possible to design systems that were previously too complex:<br>• autonomous robots<br>• smart sensors<br>• adaptive embedded systems<br>• predictive maintenance devices<br>• intelligent IoT networks |

{{< spoiler text="Original PDF page 2" >}}

[![Original Lab 9, page 2, including all figures and original layout](source-pages/page-02.webp)](source-pages/page-02.webp)

{{< /spoiler >}}

<!-- Source page 3 -->

| Importance | Explanation |
| --- | --- |
|  | Computer engineers who understand AI can build systems that learn, adapt, and optimize themselves. |
| AI is becoming a core engineering competency (prepares students for the job market) | Just like Computer Aided Design (CAD) tools transformed mechanical engineering and simulation tools transformed electrical engineering, AI is transforming computer engineering. Employers now expect engineers to:<br>• use AI tools responsibly<br>• evaluate AI-generated suggestions<br>• understand AI-driven workflows<br>• integrate AI into embedded and hardware systems AI literacy is no longer optional — it’s part of being a modern engineer. |
| AI helps students become independent learners (supports lifelong learning) | This is especially important for freshmen. AI helps you:<br>• learn at your own pace<br>• ask questions without fear<br>• explore topics beyond the lecture<br>• get unstuck quickly<br>• build confidence early It’s like having a patient tutor available 24/7 — but one you must learn to question, verify, and guide. |


AI doesn’t replace engineers — it augments them.

The engineers who thrive in the future will be the ones who know how to collaborate with intelligent tools.

## 2. Risks to Learning When Using AI

AI can be an incredible learning partner, but like any powerful tool, it comes with trade-offs. Understanding
these risks helps students use AI in a way that strengthens — not weakens — their engineering skills.

| Risk | Explanation |
| --- | --- |
| Some computer engineering jobs have limited or no access to AI | In some companies and government agencies, computer engineers face strict limitations on the use of AI tools. These restrictions are often in place to protect highly sensitive information, including:<br>• proprietary source code<br>• internal system or architecture diagrams<br>• unreleased product designs<br>• known or potential security vulnerabilities<br>• confidential customer or operational data |

{{< spoiler text="Original PDF page 3" >}}

[![Original Lab 9, page 3, including all figures and original layout](source-pages/page-03.webp)](source-pages/page-03.webp)

{{< /spoiler >}}

<!-- Source page 4 -->

| Risk | Explanation |
| --- | --- |
|  | Because of these safeguards, engineers must be fully capable of performing their work without relying on AI assistance. Strong independent skills in problem-solving, debugging, system design, and technical communication ensure they can operate safely, professionally, and effectively in environments where AI use is limited or prohibited |
| Over-reliance can weaken problem-solving skills | If students ask AI for answers too quickly, they may skip the productive struggle that builds:<br>• debugging intuition<br>• pattern recognition<br>• persistence<br>• systems thinking In engineering, the process matters as much as the result. AI can accidentally short-circuit that process if used as a shortcut instead of a guide. |
| AI can give incorrect or incomplete explanations | AI sometimes produces:<br>• wrong answers<br>• oversimplified explanations<br>• code that doesn’t run<br>• hardware advice that doesn’t match the real device<br>• confident but incorrect reasoning If students don’t verify AI’s output, they may learn misconceptions that are harder to unlearn later. |
| AI can hide the “why” behind a solution | AI is great at giving solutions, but not always great at helping students understand:<br>• why a bug happened<br>• why a design choice matters<br>• why a timing constraint exists<br>• why a protocol works the way it does Students may end up with working code but shallow understanding. |
| Reduced practice with debugging | Debugging is one of the most important skills in computer engineering. If AI fixes errors too quickly, students miss out on:<br>• reading error messages<br>• tracing signals<br>• checking assumptions<br>• isolating faults<br>• testing hypotheses These are core engineering habits that AI cannot replace. |

{{< spoiler text="Original PDF page 4" >}}

[![Original Lab 9, page 4, including all figures and original layout](source-pages/page-04.webp)](source-pages/page-04.webp)

{{< /spoiler >}}

<!-- Source page 5 -->

| Risk | Explanation |
| --- | --- |
| AI can create a false sense of mastery | Students may feel like they understand a topic because:<br>• the AI explained it clearly<br>• the code runs<br>• the diagram looks good But understanding is different from recognition. Without hands-on practice, the knowledge may not stick. |
| AI can limit creativity if students follow suggestions blindly | AI tends to give “standard” solutions. If students rely on those:<br>• they may stop exploring alternatives<br>• they may not develop their own design style<br>• they may miss opportunities to innovate Creativity in engineering comes from trying things, breaking things, and discovering new approaches. |
| AI can reduce reading and research skills | If students always ask AI instead of:<br>• reading datasheets<br>• checking documentation<br>• exploring examples<br>• searching forums<br>• reviewing textbooks they may struggle later in courses where independent research is essential. |
| Students may lose confidence in their own reasoning | If AI always seems “smarter,” students may:<br>• doubt their own ideas<br>• hesitate to try solutions<br>• become passive learners A key part of engineering education is building confidence in your own ability to reason through problems. |


**The good news**

Every one of these risks can be avoided with the right mindset:

- Use AI to learn, not to replace learning

- Verify everything

- Try your own solution first

- Use AI to explain, not to do the work

- Treat AI as a partner, not an authority

{{< spoiler text="Original PDF page 5" >}}

[![Original Lab 9, page 5, including all figures and original layout](source-pages/page-05.webp)](source-pages/page-05.webp)

{{< /spoiler >}}

<!-- Source page 6 -->

When used responsibly, AI becomes a powerful amplifier of your skills — not a substitute for them.

## 3. How a Student Can Learn Optimally Using AI — While Avoiding the Risks

AI can be an incredible accelerator for learning computer engineering, but only when used with intention.
The goal isn’t to let AI think for you — it’s to help you think better. Here’s how students can get the most out
of AI while protecting their long-term growth.

| Learning Method | Explanation |
| --- | --- |
| Try first, then ask AI | The biggest risk is skipping the struggle that builds real engineering skill. Optimal approach:<br>• Attempt the problem on your own<br>• Write down what you think is happening<br>• Then ask AI to critique, refine, or explain This keeps your brain engaged and turns AI into a tutor, not a crutch. |
| Ask AI to explain, not to solve | Instead of asking:<br>• “Write the code for me.” Ask:<br>• “Explain why my code isn’t working.”<br>• “Walk me through how this protocol works.”<br>• “Help me understand this error message.” This builds understanding instead of dependency. |
| Use AI to break down complex topics | Computer engineering is full of intimidating ideas:<br>• interrupts<br>• timing diagrams<br>• state machines<br>• memory maps<br>• digital logic hazards<br>• networking protocols AI can translate these into:<br>• simpler language<br>• step-by-step reasoning<br>• analogies<br>• diagrams<br>• examples |

{{< spoiler text="Original PDF page 6" >}}

[![Original Lab 9, page 6, including all figures and original layout](source-pages/page-06.webp)](source-pages/page-06.webp)

{{< /spoiler >}}

<!-- Source page 7 -->

| Learning Method | Explanation |
| --- | --- |
|  | This is one of the safest and most powerful uses of AI for learning. |
| Always verify AI’s answers | AI can be wrong — confidently wrong. Students should:<br>• test the code<br>• check the datasheet<br>• compare with class notes<br>• run the simulation<br>• ask “Does this make sense?” Verification is what turns AI from a risk into a strength. |
| Use AI to explore alternatives, not just the “right answer” | Ask AI:<br>• “What are three different ways to design this?”<br>• “What are the trade-offs between these approaches?”<br>• “What would a beginner do vs. an expert?” This builds design intuition — something AI can enhance but not replace. |
| Use AI to learn debugging, not avoid it | Debugging is where engineers grow the most. Instead of asking AI to fix the bug, ask:<br>• “Help me understand what this error means.”<br>• “What are the possible causes of this behavior?”<br>• “How can I isolate the problem?” This builds the mental models that make you a real engineer. |
| Use AI to support — not replace — reading and research | AI can summarize datasheets or documentation, but students should still:<br>• skim the original source<br>• check diagrams<br>• read the timing tables<br>• compare AI’s summary with the real text This builds the research habits engineers rely on. |
| Use AI to improve your writing, not write for you | AI is great for:<br>• reorganizing ideas<br>• improving clarity<br>• fixing grammar<br>• suggesting structure But students should always:<br>• write the first draft themselves |

{{< spoiler text="Original PDF page 7" >}}

[![Original Lab 9, page 7, including all figures and original layout](source-pages/page-07.webp)](source-pages/page-07.webp)

{{< /spoiler >}}

<!-- Source page 8 -->

| Learning Method | Explanation |
| --- | --- |
|  | • keep their own voice<br>• understand every sentence they submit This protects academic integrity and builds communication skills. |
| Use AI to reflect on your learning | Ask AI:<br>• “What should I review next?”<br>• “What concepts am I missing?”<br>• “Can you quiz me on this topic?” Reflection is one of the most powerful learning tools — and AI can guide it. |
| Treat AI as a mentor, not a shortcut | he mindset matters more than the tool. Healthy mindset:<br>• AI helps me learn faster, deeper, and more confidently. Unhealthy mindset:<br>• AI does the work so I don’t have to. Students who adopt the first mindset become stronger engineers than those who avoid AI entirely. |


**In short**

Students learn optimally with AI when they:

- try first

- ask for explanations

- verify everything

- use AI to deepen understanding

- practice debugging themselves

- maintain ownership of their work

- use AI to reflect and grow

Used this way, AI becomes a force multiplier — not a shortcut, not a threat, but a partner in becoming a
thoughtful, capable engineer.

## 4. Let’s Practice

Let’s do a project with the objectives:

- learn a new technology called MQTT, which is used in IoT projects.

- build something appropriate for freshmen who have taken introduction to programming in python.

- use parts available in the SunFounder Kepler Kit, which is based on the Raspberry Pi Pico W.

- use AI to be educational and supportive.

{{< spoiler text="Original PDF page 8" >}}

[![Original Lab 9, page 8, including all figures and original layout](source-pages/page-08.webp)](source-pages/page-08.webp)

{{< /spoiler >}}

<!-- Source page 9 -->

- the project should take 6 hours

**Task 1**

Use AI to learn about MQTT.

- Have the AI tool write a freshman-friendly explanation of what MQTT is, using a strong analogy.

- Have the AI tool explain what the broker, subscriber and publisher are, and have it provide alternate
names for the entities.

- What is the publish/subscribe model?

- What does MQTT stand for?

- What are the applications of MQTT in industry?

After this research, see Appendix A for a summary.

**Task 2**

Use AI to learn about using the free public broker test.mosquitto.org.

- What is test.mosquitto.org Public Broker?

- How do you use it?

- Create a simple Micropython assignment with your Pico W of using the test.mosquitto.org broker to
become familiar with the system

  - The only hardware for the system should be the Raspberry Pi Pico W.
  - The code should be simple, and function as both publisher and subscriber.

- Have the AI tool generate and explain the code (See Section 3.2).

  - You will need to create a unique mailbox labels for your code. Here’s an example:

    - u_hawaii/spring2026/ece296/lab9/`<your initials>`/mqtt_test

    - Example of `<your initials>`: if your name is John S. Doe then `<your initials>` = “jsd”

- Run the code.

- If there are errors, fix as many as you can without help from AI.

- For any remaining errors, provide AI the code and the output from Thonny including error messages.
Have AI

  - help you understand the errors (see Section 3.6).
  - generate corrected code

After trying this out, you can view Appendix B for an example.

## 5. Writing Prompts

Writing clear prompts isn’t mysterious or artistic — it’s a technical skill, just like writing clean code or
designing a good circuit. Once you learn it, they suddenly become far more effective at using AI as an
engineering partner.

Learning to prompt well has the following benefits:

{{< spoiler text="Original PDF page 9" >}}

[![Original Lab 9, page 9, including all figures and original layout](source-pages/page-09.webp)](source-pages/page-09.webp)

{{< /spoiler >}}

<!-- Source page 10 -->

- Become more independent

- Reduce frustration

- Improve debugging skills

- Build professional communication habits

- Mirror how engineers already use AI in industry

- Level the playing field with other students who have different levels of backgrounds.

Prompting is becoming a core engineering skill, just like writing clean code or documenting a design.

Below is a clean, structured set of rules for writing clear prompts, written in a way that you can use in a lab
handout, a lecture, or even a poster in a freshman lab.

**Rules for Writing Clear Prompts:**

| Rule | Explanation | Example |
| --- | --- | --- |
| State your goal explicitly: Always tell the AI the purpose of the task (what you’re trying to achieve), not just the task itself. | AI works best when it knows what you’re trying to achieve, not just what you want it to output. | Weak: “Fix my code.” Strong: “I want this code to read a temperature sensor and log values every 5 seconds. It currently crashes after 3 iterations. Help me identify the cause and propose a fix.” |
| Provide the necessary context: Give the AI the same context you’d give a lab partner. | AI can’t infer missing details. Give it the information a human engineer would need. | Include:<br>• Hardware (e.g., Pico W, sensor model)<br>• Software environment (MicroPython, Thonny)<br>• Constraints (timing, formatting, file size)<br>• What you’ve already tried |
| Specify the format you want: Always specify the output format. | AI can produce:<br>• Code<br>• Explanations<br>• Step-by-step reasoning<br>• Tables<br>• Diagrams (ASCII)<br>• Documentation Tell it what form you want. | Weak: “Explain watchdog timers.” Strong: “Explain watchdog timers in 5 bullet points suitable for a freshman lab handout.” |
| Ask for reasoning, not just answers: Ask the AI to show its work. | This is crucial for engineering education. | Weak: “Why is my code wrong?” Strong: “Explain the root cause of the error, show how to fix it, and describe how to prevent this class of bug in the future.” |
| Break complex tasks into steps: | AI performs better when you structure the task. | Example: “First, critique my requirements. |

{{< spoiler text="Original PDF page 10" >}}

[![Original Lab 9, page 10, including all figures and original layout](source-pages/page-10.webp)](source-pages/page-10.webp)

{{< /spoiler >}}

<!-- Source page 11 -->

| Rule | Explanation | Example |
| --- | --- | --- |
| Use step-by-step instructions for multi-stage tasks. |  | Second, propose improvements. Third, rewrite them in a professional format.” |
| Define constraints and boundaries: Constraints make the AI more accurate. | This prevents hallucinations and keeps the AI aligned with engineering reality. | Examples:<br>• “Use only MicroPython features available on the Pico W.”<br>• “Do not change the hardware wiring.”<br>• “Keep the code under 50 lines.” |
| Tell the AI how to behave: Define the AI’s role to shape the style of the response. | You can specify tone, role, or level. | Examples:<br>• “Explain this like I’m a first-year CE student.”<br>• “Act as a code reviewer.”<br>• “Respond as a debugging assistant.” |
| Include examples when possible: Examples anchor the AI’s output. | AI learns from patterns. | “Format the output like this: 2025-01-15, 23.45” |
| Ask the AI to check its own work: Self-checking reduces mistakes. | This is one of the most powerful techniques. | Examples:<br>• “Check your solution for logical errors.”<br>• “Verify that the code runs without syntax errors.”<br>• “List assumptions you made.” |
| Iterate — prompting is a conversation: Treat prompting like debugging: refine, test, refine again. | A prompt is not a one-shot command. It’s a dialogue. |  |


Here’s a four-part prompt template you can use in your projects and assignments:

| Part | Description | Example 1 | Example 2 |
| --- | --- | --- | --- |
| Goal | What I want to achieve. | Read temperature from a Pico W and log it to CSV. | Get my Pico W to read temperature from a DS18B20 sensor. |
| Context | Hardware, software, constraints, what I’ve tried. | Using MicroPython, DS18B20 sensor, file system is small. | Using MicroPython; wiring follows the lab diagram; code runs but returns 'None' for temperature; I’ve checked power and pin numbers. |
| Task | What I want the AI to do. | Help me write modular code with separate sensor and logging modules. | Help me diagnose the cause and propose debugging steps. |
| Format | How I want the answer presented. | Provide code plus a short explanation of each module. | Provide a step-by-step checklist and explain the likely root cause. |

{{< spoiler text="Original PDF page 11" >}}

[![Original Lab 9, page 11, including all figures and original layout](source-pages/page-11.webp)](source-pages/page-11.webp)

{{< /spoiler >}}

<!-- Source page 12 -->

## 6. Project Development With AI

**Task 3 Smart Room Environment Monitor:**

Dorm rooms, labs, and makerspaces often need simple environmental monitoring—temperature,
humidity, light levels, etc. This project creates a tiny IoT sensor node that publishes data to an MQTT broker
and displays it on Thonny.

**Core Features of a Client**

- Use the DHT11 humidity and temperature sensor to read temperature and humidity

- Publish readings via MQTT every 5 seconds along with timestamp and client ID

Use the mailbox label: u_hawaii/spring2026/ece296/lab9/mqtt_test
Since you are using the same label as your classmates, you can receive their messages too.

- Use the MQTT broker test.mosquitto.org

- Subscribe to the messages, and on Thonny display the data including client ID, timestamp,
humidity, and temperature

- _Optional: Store the data of the last 20 messages in a csv file._

- _Optional: Use a timer to publish data_

  - Function time.sleep() is a blocking function, which means that time.sleep(2) will
cause the processor to stop for two seconds.

- Since this function is used in `main()`, the loop in `main()` controls when the client
publishes/subscribes to data.

  - When there are more clients, there is more data to publish/subscribe. As a consequence,
the loop should occur more frequently. But then a client will publish more data than
required.

  - A solution is to have clients publish with respect to a timer. Then publishing becomes
independent of the timing of the main loop.

Use AI to develop a client node. Run it to verify it works.

If possible, have your classmates run their clients too verify they can work together.

{{< spoiler text="Original PDF page 12" >}}

[![Original Lab 9, page 12, including all figures and original layout](source-pages/page-12.webp)](source-pages/page-12.webp)

{{< /spoiler >}}

<!-- Source page 13 -->

## Appendix A  Summary of MQTT

MQTT is a lightweight messaging protocol used so small devices (like sensors, microcontrollers, and IoT
gadgets) can send and receive information efficiently, even over weak or unreliable networks. Lightweight
in this case means very small amount of code, data, and processing power.

It uses a _publish–subscribe model, where devices publish messages on “topics,” and other devices_
subscribe to those topics to receive the messages. MQTT decouples senders and receivers so they never
talk directly.

It was designed to be

- lightweight

- reliable even on bad networks

- easy for tiny devices, like the Raspberry Pi Pico W

- fast because it avoids heavy HTTP CPU processing load.

MQTT has three entities:

| Entity | Description | Alternate Names |
| --- | --- | --- |
| Broker | This is the central server that receives all messages from publishers and forwards them to the correct subscribers. This is the “post office” for messages. Devices don’t send messages directly to each other. Instead they send messages to the post office. There the messages are sorted by topics, which are like mailbox labels, e.g.,<br>• room/temperature<br>• door/status<br>• plant/moisture Anyone can subscribe to a mailbox or can publish to a mailbox. | • Message router<br>• Message server<br>• MQTT server<br>• Middleman (informal) |
| Publisher | An MQTT client that sends messages on a topic. It doesn’t know who will receive them. It just posts the message to the broker. | • Producer (general messaging systems)<br>• Sender<br>• Client (MQTT uses “client” for any device) |
| Subscriber | An MQTT client that receives messages by subscribing to a topic. It can subscribe to one of many topics at once. | • Consumer<br>• Receiver<br>• Client |


Industry Applications:

{{< spoiler text="Original PDF page 13" >}}

[![Original Lab 9, page 13, including all figures and original layout](source-pages/page-13.webp)](source-pages/page-13.webp)

{{< /spoiler >}}

<!-- Source page 14 -->

| Industry | Example Uses |
| --- | --- |
| Smart Home | Thermostats, appliances, security systems |
| Manufacturing | Predictive maintenance, cloud telemetry |
| Automotive | BMW car-sharing, connected vehicles |
| Transportation | Railway IoT, logistics tracking |
| Energy | Power plant monitoring, petrochemical IoT |
| Healthcare | Wearables, home patient monitoring |
| Smart Cities | Traffic, parking, air quality sensors |


## Appendix B.

The goal is to write Micropython code to demonstrate using MQTT subscriber and publisher.  The code will

- run on the Raspberry pi pico W.

- will help explain to a novice how MQTT works for a subscriber and publisher.

- explain all parts of the code to a novice

- explain the MQTT functions and libraries.

MicroPython libraries you will need

- network: used to connect the Pico W to Wi-Fi

- umqtt.simple: a lightweight MQTT client library for Micropython. It provides

    - MQTTClient() → creates an MQTT client

    - client.connect() → connects to the broker

    - client.publish(topic, message) → sends a message

    - client.set_callback(function) → tells the client what to do when a message arrives

    - client.subscribe(topic) → listens for messages

    - client.check_msg() → checks if a new message has arrived

Use the free public broker, that doesn’t need a username/password: test.mosquitto.org
```python
import network 
import time 
from umqtt.simple import MQTTClient 
 
# ----------------------------- 
# 1. Wi-Fi SETTINGS 
# ----------------------------- 
WIFI_SSID = "YOUR_WIFI_NAME" 
WIFI_PASSWORD = "YOUR_WIFI_PASSWORD" 
 
# ----------------------------- 
# 2. MQTT SETTINGS 
# ----------------------------- 
BROKER = "test.mosquitto.org"   # Public test broker 
CLIENT_ID = "john_doe_abc_123"  # Unique name for this device
```

{{< spoiler text="Original PDF page 14" >}}

[![Original Lab 9, page 14, including all figures and original layout](source-pages/page-14.webp)](source-pages/page-14.webp)

{{< /spoiler >}}

<!-- Source page 15 -->

```python
TOPIC = b"u_hawaii/spring2026/ece296/lab9/abc123/mqtt_test" # Topic to publish and subscribe 
 
# ----------------------------- 
# 3. CONNECT TO WIFI 
# ----------------------------- 
def connect_wifi(): 
    wlan = network.WLAN(network.STA_IF)  # STA_IF = station mode (normal Wi-Fi client) 
    wlan.active(True) 
    wlan.connect(WIFI_SSID, WIFI_PASSWORD) 
 
    print("Connecting to Wi-Fi...") 
    while not wlan.isconnected(): 
        time.sleep(0.5) 
        print("Still connecting...") 
 
    print("Connected! IP address:", wlan.ifconfig()[0]) 
 
# ----------------------------- 
# 4. CALLBACK FUNCTION 
#    What to do when a message arrives 
# ----------------------------- 
def on_message(topic, msg): 
    print("New message received!") 
    print("Topic:", topic) 
    print("Message:", msg) 
 
# ----------------------------- 
# 5. MAIN PROGRAM 
# ----------------------------- 
def main(): 
    connect_wifi() 
 
    # Create an MQTT client object 
    client = MQTTClient(CLIENT_ID, BROKER) 
 
    # Tell the client which function to call when a message arrives 
    client.set_callback(on_message) 
 
    print("Connecting to MQTT broker...") 
    client.connect() 
    print("Connected to broker!") 
 
    # Subscribe to a topic 
    client.subscribe(TOPIC) 
    print("Subscribed to:", TOPIC) 
 
    counter = 0 
 
    # Main loop 
    while True: 
        # Check if any new messages have arrived 
        client.check_msg()   # Non-blocking
```

{{< spoiler text="Original PDF page 15" >}}

[![Original Lab 9, page 15, including all figures and original layout](source-pages/page-15.webp)](source-pages/page-15.webp)

{{< /spoiler >}}

<!-- Source page 16 -->

```python
    # Publish a message every 5 seconds 
        counter += 1 
        message = "Hello from Pico! Count = {}".format(counter) 
        client.publish(TOPIC, message) 
        print("Published:", message) 
 
        time.sleep(2) 
 
# Run the program 
main()
```
### 1. Creating the Client
```python
MQTTClient(client_id, server, port=1883, user=None, password=None, keepalive=0, 
ssl=False, ssl_params={})
```
creates an MQTT client object that will connect to a broker.

Parameters:

- client_id — unique name for your device

- server — broker address (e.g., "test.mosquitto.org")

- port — usually 1883

- user, password — optional authentication

- keepalive — heartbeat interval

- ssl — enable TLS

- ssl_params — SSL configuration

### 2. Connecting & Disconnecting

| Function | Description |
| --- | --- |
| connect(clean_session=True) | Connects to the MQTT broker.<br>• If clean_session=True, the broker does not keep old subscriptions.<br>• Returns True if a persistent session was resumed. |
| disconnect() | Closes the connection and frees resources. |


### 3. Publishing Messages
```python
publish(topic, msg, retain=False, qos=0)
```
Publishes a message to a topic.

- topic and msg must be bytes

- retain — broker stores the last message. This is ignored for the example code.

- qos — only 0 and 1 supported (not 2). This is ignored for the example code.

### 4. Subscribing to Topics

{{< spoiler text="Original PDF page 16" >}}

[![Original Lab 9, page 16, including all figures and original layout](source-pages/page-16.webp)](source-pages/page-16.webp)

{{< /spoiler >}}

<!-- Source page 17 -->

```python
subscribe(topic, qos=0)
```
Subscribes to a topic so the device can receive messages.

- topic must be bytes

- qos 0 or 1. This is ignored for the example code

### 5. Handling Incoming Messages
```python
set_callback(function)
```
Registers a function that runs whenever a subscribed message arrives.

Your callback (function) must accept:
```python
def callback(topic, msg):  # topic = topic of message, msg = message 
    ...
```
| Functions | Description |
| --- | --- |
| wait_msg() | Blocking version — waits until a message arrives. Blocking means that processing stops until message arrives. |
| check_msg() | Non-blocking version — checks once for a message and returns immediately. Non-blocking means that if a message hasn’t arrived, processing continues past the check_msg(). This is the one you use inside your main loop. |


---

[All Pico W labs](../) · [Original PDF](original.pdf)

{{< spoiler text="Original PDF page 17" >}}

[![Original Lab 9, page 17, including all figures and original layout](source-pages/page-17.webp)](source-pages/page-17.webp)

{{< /spoiler >}}


## Conversion notes (editorial)

This transcription preserves the January 8, 2026 handout and its Microsoft CoPilot attribution. The source’s examples and claims have not been independently updated or hardware-tested.

Source inconsistencies retained include references to Sections 3.2 and 3.6 that are not numbered in this handout; a comment specifying a five-second publish interval while the code sleeps for two seconds; and a string message in the example despite the later description specifying bytes. Wi-Fi values remain the original instructional placeholders.
