---
title: "Pico W Lab 5: Client Server"
summary: "Classroom overview: Wi-Fi, JSON time data, UDP messaging, and browser control of an RGB LED."
date: 2026-12-29
type: slides
draft: false
slides:
  theme: white
---

# Lab 5 · Client Server

## Laboratory overview

G. Sasaki · Raspberry Pi Pico W laboratories

Use the network to read information and control hardware.

---

## Two roles for one Pico W

- As a client, request time data from an Internet service.
- As a server, receive commands from a laptop.
- Control an RGB LED first through messages, then a browser.

**Discuss:** Who sends the first request in each case?

---

## Parts and setup

- Pico W, RGB LED, and three 220 Ω resistors.
- Prepare Wi-Fi access; follow the handout’s MAC-registration steps if required.
- Keep the laptop and Pico on a network where they can communicate.
- In Thonny, distinguish the Pico interpreter from local Python 3.

---

## Follow a client request

![Pico W client connecting through a wireless router to an Internet server](../../docs/labs/picow/lab_05/images/figure-p06-02.png)

- Wi-Fi connects the Pico to a local access point.
- IP addressing identifies network endpoints.
- DNS resolves a service name such as `timeapi.io`.

---

## Task 1.1–1.2 · Connect and inspect

- Activate the wireless interface and connect to Wi-Fi.
- Wait for a confirmed connection before requesting data.
- Inspect the IP address, subnet, gateway, and DNS settings.
- Record the Pico’s current IP address for later server work.

**Check:** What evidence proves the connection succeeded?

---

## Task 1.3–1.4 · Download Honolulu time

With Wi-Fi connected and the handout’s time-service URL assigned:

```python
raw_data = urequests.get(url)
parsed_time = raw_data.json()
print("Military Time: ",parsed_time["time"])
```

- Compare the raw response with the parsed dictionary.
- Find the date, hour, minute, and time-zone fields.
- Display Honolulu time in the requested formats.

---

## Task 1.5 · Keep credentials local

The handout’s `secrets.py` pattern:

```python
secrets = {
    'ssid': 'YOUR_WIFI_SSID',
    'password': 'YOUR_WIFI_PASSWORD',
}
```

- Save your private values on your own Pico W.
- Share examples with placeholders intact.
- Import the settings into the connection code.

---

## A socket has an address and a port

![Client and server sockets from the Lab 5 handout](../../docs/labs/picow/lab_05/images/figure-p12-01.png)

- IP address: which network endpoint?
- Port: which service on that endpoint?
- UDP exchanges datagrams; TCP provides a stream.

---

## Task 2 · Make a UDP round trip

- Run `server_lab5.py` on the Pico W.
- Use the displayed IP address and port 2222 in the client.
- Switch Thonny to local Python 3 to run the laptop client.
- Send a message and confirm the returned reply.

**Checkpoint:** Verify the echo before connecting message content to color.

---

## Tasks 3–4 · Extend UDP to RGB control

- Complete the Wi-Fi and RGB client/server tutorials in §3.2.
- Send an RGB hexadecimal value from the laptop.
- Decode it on the Pico and update the three LED channels.
- Check red, green, and blue separately before mixing colors.

The source labels the RGB tutorial “Task 4” and also uses that number for the web-server task.

---

## From a message to a web page

- HTML describes the page and its input form.
- The browser submits the form in an HTTP request.
- The Pico reads the RGB value from the request.
- Its response reports the current color and shows the form again.

**Trace:** Where does the submitted value appear in the request?

---

## Task 4 · Control the LED in a browser

![RGB control form served by the Pico W](../../docs/labs/picow/lab_05/images/figure-p15-01.png)

- Start the web server and open its displayed address and port.
- Submit an RGB value with the `0x` prefix.
- Confirm both the physical LED and returned page update.

---

## Debug the path in stages

- No Wi-Fi? Inspect connection status and local settings.
- No reply? Check server IP, port, and the chosen interpreter.
- `EADDRINUSE` after a restart? Follow the handout’s power-cycle remedy.
- Page works but LED fails? Check wiring and RGB-channel conversion.

**Explain:** Separate a network failure from an output-hardware failure.

---

## Continue in the full handout

- [Full Lab 5 handout](../../docs/labs/picow/lab_05/): setup, tutorials, code, and appendices.
- [Original PDF](../../docs/labs/picow/lab_05/original.pdf): complete source, with published credential placeholders.
- Demonstrate a time request, a UDP reply, and browser-controlled color.

Overview based on G. Sasaki’s October 8, 2025 handout.
