---
draft: false
title: 'Lab 05: Client Server'
subtitle: 'Raspberry Pi Pico W laboratories'
date: 2026-12-29
type: book
commentable: false
summary: 'Pico W Lab 5: Client Server.'
tags:
  - teaching
  - picow
  - labs
weight: 5
---

[All Pico W laboratories](../) · [Original handout (PDF)](original.pdf)

This transcription preserves the handout's explanations, tasks, examples, and answers. Code quotation marks are normalized to straight quotes; source examples and pseudocode retain their original behavior. Source-page images retain the original layout of diagrams and equations.

Network credentials replaced with placeholders for publication.

[Markdown source](https://github.com/gustybear/gustybear.github.io/blob/main/content/docs/labs/picow/lab_05/index.md)

<!-- Source page 1 -->

## Lab 5  Client Server

Galen Sasaki October 8, 2025

### Content

- Introduction

  - MAC registration

- Client Server paradigm

  - Client server paradigm

  - Pico W client

- Controlling an RGB LED using the Internet

  - Sockets

- Pico W as a simple web server to control an RGB LED

  - HTML

  - HTTP

  - Web server code

### Components

- Raspberry Pi Pico W

- RGB LED

- Three 220Ω resistors

### Tasks

- Task 1: Make the Raspberry Pi Pico W download time data from `https://timeapi.io`

- Task 2: Connect the Raspberry Pi Pico W to Wifi. Raspberry Pi Pico acts as server that is attached to an
  RGB LED. The PC is the client that can control the RGB LED. It uses UDP for communication.

- Task 3: Continuation of Task 2.

- Task 4: Same as Tasks 2 and 3 except that the Raspberry Pi Pico is a web server so that your web
  browser controls the RGB LED. Therefore, the client will download a web page from the server.

## 1 Introduction

The Internet of Things (IoT) is a network of physical objects embedded with sensors, software, and other
technologies to connect and exchange data with other devices and systems over the internet. These "things"
can range from everyday household items to industrial machines, and they work together to make our
environment smarter and more efficient.

{{< spoiler text="Original PDF page 1" >}}

[![Original Lab 5, page 1, including all figures and original layout](source-pages/page-01.webp)](source-pages/page-01.webp)

{{< /spoiler >}}

<!-- Source page 2 -->

Key Components

| Devices/Sensors | Physical objects with embedded sensors that collect data. Examples include<br>smart thermostats, wearable fitness trackers, and industrial sensors. |
| --- | --- |
| Connectivity | Communication networks that enable devices to connect and exchange data.<br>Common connectivity options include Wi-Fi, Bluetooth, cellular networks, and<br>low-power wide-area networks (LPWAN). |
| Data Processing | Systems that analyze and process the collected data to derive meaningful<br>insights. This can be done locally (edge computing) or in the cloud. |
| User Interface | Interfaces that allow users to interact with IoT devices and access data. Examples<br>include mobile apps, web dashboards, and voice assistants. |

Key Applications

| Smart Homes | Devices like smart thermostats, lighting systems, and security cameras create a<br>connected home environment that can be controlled remotely. |
| --- | --- |
| Healthcare | Wearable devices and remote monitoring systems help track patient health and<br>provide real-time data to healthcare providers. |
| Industrial IoT | Sensors and connected machinery in manufacturing plants monitor equipment<br>performance, predict maintenance needs, and optimize operations. |
| Transportation | Connected vehicles and smart traffic management systems improve traffic flow,<br>reduce congestion, and enhance road safety. |
| Agriculture | IoT sensors monitor soil conditions, weather, and crop health, helping farmers<br>optimize irrigation and improve crop yield. |

This laboratory will cover the connectivity aspect of IoT, and in particular the connectivity of the Pico W to the
Internet.

### 1.1 MAC registration

Before we really get started, let’s discuss basic access to the Internet. Your Pico W needs access to a wireless
network or WLAN (wireless local area network), e.g., your home wireless, WiFi router such as shown in Figure
1.

![Diagram from Lab 5, source page 2](images/figure-p02-01.png)

Figure 1. Raspberry Pi Pico W connected to WiFi Router.

The router will have an SSID and password, which is usually found on the router.

If you are working from your dormitory room or on-campus at UH Manoa, you can access the campus network.
Register the MAC (Media Access Control) address of your Raspberry Pi Pico W with the network. To find your
MAC address, run the following on the Raspberry Pi Pico W.

{{< spoiler text="Original PDF page 2" >}}

[![Original Lab 5, page 2, including all figures and original layout](source-pages/page-02.webp)](source-pages/page-02.webp)

{{< /spoiler >}}

<!-- Source page 3 -->

```python
import network
import ubinascii

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
mac = ubinascii.hexlify(wlan.config('mac'), ':').decode()
print("MAC Address:", mac)
```

You should get an output like this

```text
MAC Address: 28:cd:c1:0e:5e:8d
```

Register the MAC address to the campus network using the UH wireless network ITS Wireless Passthrough.
Using a browser, go to

[https://www.hawaii.edu/wireless/pt](https://www.hawaii.edu/wireless/pt)

![Diagram from Lab 5, source page 3](images/figure-p03-01.png)

Select Login, then you will get the following

![Diagram from Lab 5, source page 3](images/figure-p03-02.png)

Select “[show]”, then the following will be displayed.

{{< spoiler text="Original PDF page 3" >}}

[![Original Lab 5, page 3, including all figures and original layout](source-pages/page-03.webp)](source-pages/page-03.webp)

{{< /spoiler >}}

<!-- Source page 4 -->

![Diagram from Lab 5, source page 4](images/figure-p04-01.png)

Add your MAC addresses for your Pico W. Also add the MAC address of your laptop that’s running Thonny.

Now your Pico W and laptop can connect to the UHM network using

```text
SSID:      UHM
Password:  ""
```

where the password is the empty string.

After adding your MAC address, give it a few minutes before accessing the campus network. It takes a little bit
of time to process the address fully.

## 2 Client Server Model

Most communication over the Internet (75%) follow the client-server model:

- Server: A server is a computer (or a collection of computers working together) that stores computer
  files. It passively waits until a client, which is another computer, requests a file to download. Then it
  sends the file to the client.

- Client: A computer that requests a file to download from a server. Then it downloads the file.

Servers passively wait for requests, and then serves the client. Clients initiate a data transfer.

To understand the model, let’s start with a simple example of using your web browser, e.g., Chrome, Safari, or
Internet Explorer, to view the Department of Electrical and Computer Engineering web page (see Figure 2),
[which has the url:  https://www.ee.hawaii.edu](https://www.ee.hawaii.edu/)

{{< spoiler text="Original PDF page 4" >}}

[![Original Lab 5, page 4, including all figures and original layout](source-pages/page-04.webp)](source-pages/page-04.webp)

{{< /spoiler >}}

<!-- Source page 5 -->

![Diagram from Lab 5, source page 5](images/figure-p05-01.png)

Figure 2. Web site of the Department of Electrical and Computer Engineering.

In this scenario:

- Client: The client is the web browser software that initiates a request, asking for specific web page,
  image, or resource.

- Server:  The server is the Department’s server that receives and then processes the request, and sends
  back the requested content, e.g., html and css files; javascript code; and jpg, bmp, gif, mpg, and avi media
  files.

The browser will download a file by making a request in the form of a url (uniform resource locator). For
example, consider the url:

[https://ee.hawaii.edu/student/undergrad/computer-engineering](https://ee.hawaii.edu/student/undergrad/computer-engineering)

It’s composed of the following:

- https: This software is used by the client and server to download files.

  - HTTP (HyperText Transfer Protocol) is the standard protocol for transporting web data.

  - HTTPS (HyperText Transfer Protocol Secure) is the secure version of HTTP, which encrypts data
  to ensure secure communication.

- ee.hawaii.edu: This is the domain name of the website server. This is an identifier that allows any laptop
  in the world to access the server. However, it’s a little more complicated, which will be discussed later.

- student/undergrad/computer-engineering:  This is the path to the file. It tells the server how to find
  the file, assuming the server organizes its files into folders, i.e., directories.  The path starts from the
  main folder and then follows subfolders to the file. For the path

/student/undergrad/computer-engineering

the server would start from the main folder, then proceed to the “student” folder, then “undergrad”
subfolder, and finally the “computer-engineering” subfolder. The file should be labeled “index.html” or
“.index.html”, which are default file names. Figure 3 shows how these folders and file are nested.

{{< spoiler text="Original PDF page 5" >}}

[![Original Lab 5, page 5, including all figures and original layout](source-pages/page-05.webp)](source-pages/page-05.webp)

{{< /spoiler >}}

<!-- Source page 6 -->

If you want to download a file with a different label, such as "myfile.html," the path would be
student/undergrad/computer-engineering/myfile.html.

![Diagram from Lab 5, source page 6](images/figure-p06-01.png)

Figure 3. The path to the web page.

### 2.2 Pico W Client

Do the following task, which is to build a simple Pico W client that displays the current Honolulu time. The
client will request the time from the TimeAPI server: https://timeapi.io/

Figure 4 shows the Pico W connecting with the WLAN. The WLAN is not a server but is an access point to the
Internet Cloud. The server is somewhere else on the cloud, and in the figure it’s the computer server for
timeapi.io.

![Diagram from Lab 5, source page 6](images/figure-p06-02.png)

Figure 4.  Raspberry Pi Pico connected to the Internet.

The electronic circuit that does the physical transmission of data is called the network interface circuits (NICs),
which is shown on the Pico W in Figure 2. Circuits are hardware because they are physical systems.

### Task 1: Building a Pico W client.

The task will be divided into subtasks.

### Subtask 1.1: Connecting the Pico W to the Internet.

{{< spoiler text="Original PDF page 6" >}}

[![Original Lab 5, page 6, including all figures and original layout](source-pages/page-06.webp)](source-pages/page-06.webp)

{{< /spoiler >}}

<!-- Source page 7 -->

Enter the following code onto the Pico W using Thonny.

```python
import network    # Enables Wi-Fi functionality via WLA
import urequests  # Allows HTTP requests (GET, POST, etc.)
import time       # Provides delays and time-based functions

wlan = network.WLAN(network.STA_IF) # Create a WLAN object to connect to
                              #   a Wifi network.  The parameter STA_IF
                              #   is Station Interface which means it's a client
wlan.active(True)             # Activate the WLAN object

ssid = 'YOUR_WIFI_SSID'         # Fill in the SSID of your WLAN
password = 'YOUR_WIFI_PASSWORD'         # Fill in the Password of for your WLAN
print("Attempting to connect to the network...")
wlan.connect(ssid, password)  # Start connection attempt

# Wait for up to 10 seconds, checking once per second
max_wait = 10
for i in range(max_wait):
    print("waiting for connection...")
    time.sleep(1)
    if wlan.isconnected() == True:  # Are you connected yet?
        break
print("Stopped waiting for a connection")
```

The code output should look something like this:

```text
Attempting to connect to the network...
waiting for connection...
Stopped waiting for a connection
```

To access the Internet, the Pico W needs an IP address. The line `wlan.connect(ssid, password)` initiates
a request for an IP address. We will discuss IP addresses shortly.

The following are references for the `network` and `urequest` libraries:

- [`network`: https://docs.micropython.org/en/latest/library/network.html](https://docs.micropython.org/en/latest/library/network.html)

- [`urequests`:  https://makeblock-micropython-api.readthedocs.io/en/latest/public_library/Third-](https://makeblock-micropython-api.readthedocs.io/en/latest/public_library/Third-party-libraries/urequests.html)
  [party-libraries/urequests.html](https://makeblock-micropython-api.readthedocs.io/en/latest/public_library/Third-party-libraries/urequests.html)

### Subtask 1.2: Check if the Pico W is actually connected.

Add the following code:

```python
if wlan.isconnected()==True:
    print('Connected to the network successfully.')
    status = wlan.ifconfig()  # ifconfig is Interface Configuration.
    print("Status of ifconfig:",status)
    print("Address of this browser = "+status[0])  # Your IP address
else:
```

{{< spoiler text="Original PDF page 7" >}}

[![Original Lab 5, page 7, including all figures and original layout](source-pages/page-07.webp)](source-pages/page-07.webp)

{{< /spoiler >}}

<!-- Source page 8 -->

```python
    print("Network Connection has failed")
```

The code output should look something like this:

```text
Attempting to connect to the network...
waiting for connection...
Stopped waiting for a connection
Connected to the network successfully.
Status of ifconfig: ('192.168.0.231', '255.255.255.0', '192.168.0.1',
'192.168.0.1')
Address of this browser = 192.168.0.231
```

The function `ifconfig()` returns a tuple of four strings, which are stored in `status[]`:

- `status[0]='192.168.0.231'`:  The Pico W’s IP address.

- `status[1]='255.255.255.0'`:  Defines the local network range.

- `status[2]='192.168.0.1'`:  IP of the router or local access point.

- `status[3]='192.168.0.1'`:  IP of the DNS server used for lookups.

They are all related to IP addresses.

All devices on the Internet have an IP address, which is a 32-bit identifier. The address is known by its decimal-
dot notation, which has four decimal values separated by periods “.”. Each decimal value is the value of a byte.
The IP address `192.168.0.231` is composed of four bytes: 0xC0 (=192), 0xA8 (=168), 0x0 (=0), and 0xE7
(=231). The IP address in hexadecimal is 0xC0A800E7.

Though the addresses are used by the devices, they are difficult to use by humans since they appear as
meaningless numbers. This is why we have human-friendly domain names. Each domain name represents an
IP address. Here are a few examples:

| Domain Name | IP Address |
| --- | --- |
| www.ee.hawaii.edu | 128.171.61.135 |
| www.microsoft.com | 13.107.213.69 |
| staradvertiser.com | 216.256.213.75 |
| www.manoa.hawaii.edu | 128.171.133.44 |

For fun, you can download the UH Manoa web site by using

[128.171.133.44:80](http://128.171.133.44/)

rather than the url www.manoa.hawaii.edu (It may take a few seconds to process.). Note that
128.171.133.44:80 is composed of the IP address of the web site, and “80”, which is a port number. We will
explain port numbers in more detail later in this lab.

The Internet has a Domain Name System (DNS), which has a server that will translate domain names into IP
addresses. It operates like a telephone book for IP addresses.  The IP address of the DNS server is stored in

`status[3].`

{{< spoiler text="Original PDF page 8" >}}

[![Original Lab 5, page 8, including all figures and original layout](source-pages/page-08.webp)](source-pages/page-08.webp)

{{< /spoiler >}}

<!-- Source page 9 -->

### Subtask 1.3: Download data

Add the following code:

```python
url = "https://timeapi.io/api/Time/current/zone?timeZone=Pacific/Honolulu"
raw_data = urequests.get(url)

print()
print("Raw data from urequests.get(url):", raw_data.content)

print()
parsed_time = raw_data.json()  # Parses the data into JSON format
print("Parsed Honolulu Time:",parsed_time)
```

The added code will request to download data from the url. Before the request is initiated, the Pico W will
request the IP address of the url’s domain name `timeapi.io` from the DNS server. The IP address of the DNS
server is in `status[3]`.

Using the IP address, the data from `timeapi.io` will be downloaded into `raw_data`:

```text
Raw data from urequests.get(url):
b'{"year":2025,"month":9,"day":30,"hour":15,"minute":39,"seconds":3,"milliSeconds
":836,"dateTime":"2025-09-
30T15:39:03.8365421","date":"09/30/2025","time":"15:39","timeZone":"Pacific/Honol
ulu","dayOfWeek":"Tuesday","dstActive":false}'
```

The raw_data is formatted into the JavaScript Object Notation (JSON) and stored in `parsed_time`:

```text
Parsed Honolulu Time: {'dayOfWeek': 'Tuesday',
                       'date': '09/30/2025',
                       'time': '15:39',
                       'timeZone': 'Pacific/Honolulu',
                       'minute': 39,
                       'year': 2025,
                       'dstActive': False,
                       'dateTime': '2025-09-30T15:39:03.8365421',
                       'seconds': 3,
                       'day': 30,
                       'milliSeconds': 836,
                       'month': 9,
                       'hour': 15}
```

`parsed_time` is now a python dictionary of the data from `timeapi.io.`

[• Reference to JSON: Learn JSON in 10 Minutes (youtube.com)](https://www.youtube.com/watch?v=iiADhChRriM)

### Subtask 1.4: Display Honolulu time.

Add the following code:

```python
print()
```

{{< spoiler text="Original PDF page 9" >}}

[![Original Lab 5, page 9, including all figures and original layout](source-pages/page-09.webp)](source-pages/page-09.webp)

{{< /spoiler >}}

<!-- Source page 10 -->

```python
print("Parsed dateTime:", parsed_time["dateTime"])

print()
hour=parsed_time["hour"]
minute=parsed_time["minute"]
print("Military Time: ",parsed_time["time"])
ampm = "AM"
new_hour = str(hour)
if int(hour)>= 12:
    new_hour = str(int(hour) - 12)
    ampm = "PM"
elif int(hour)==0:
    new_hour = "12"
newtime = new_hour + ":" + f"{minute:02}" + " " + ampm
print("Standard Time: "+newtime)
```

This will display

```text
Parsed dateTime: 2025-09-30T16:05:58.0175772

Military Time:  16:05
Standard Time: 4:05 PM
```

### Subtask 1.5: Odds and Ends.

Comment 1: If you plan to share your code, you can keep your SSID and PASSWORD a secret as follows.
Make a file `secrets.py` with the following content

```python
secrets = {
    'ssid': 'YOUR_WIFI_SSID',
    'password': 'YOUR_WIFI_PASSWORD',
}
```

and store it in the Pico W which makes it a library. To save it from Thonny,

- Go to Run -&gt; Configure Interpreter, and select MicroPython (Raspberry Pi Pico): This will connect
  Thonny to the Pico W.

- Go to Save As, and select Raspberry Pi Pico. The secrets.py will be saved in the Pico’s main directory.

Modify the main code to replace

```python
ssid = '<The ssid of your local Internet router>'
password = '<The password of your local Internet router>'
wlan.connect(ssid, password)  # Connect to the WLAN using its SSID and PASSWORD
```

with

```python
from secrets import secrets
wlan.connect(secrets['ssid'],secrets['password'])
```

Alternately, the `secrets.py` file can contain

{{< spoiler text="Original PDF page 10" >}}

[![Original Lab 5, page 10, including all figures and original layout](source-pages/page-10.webp)](source-pages/page-10.webp)

{{< /spoiler >}}

<!-- Source page 11 -->

```python
SSID = 'Your WLAN SSID'
PASSWORD = 'Your WLAN Password'
```

and modify the code with

```python
import secrets
wlan.connect(secrets.SSID,secrets.PASSWORD)
```

Comment 2: Suppose you run the server, and then stop it. Then you run it again, and you get the following
error message

```text
OSError: [Errno 98] EADDRINUSE
```

This means that the socket port you’re trying to establish is being used. This occurs because you had previously
run the server but didn’t terminate it properly, so the socket port is still in use.

To remedy the situation, disconnect the Pico W board from power, and in particular unplug the USB connector
from the laptop. Then reconnect, and resume whatever you were doing.

## 3 Controlling an RGB LED Using the Internet

### 3.1 Sockets

The Internet's primary purpose is to transfer data between points, e.g. a client and server. Communication
connections on the Internet can be half or full duplex, and has end points called sockets.  The connections can
provide one of two types of services:

- Datagram service:  A single data file can be transported but its size is restricted to 65,536 bytes. The
  protocol used for this service is UDP (User Datagram Protocol). Due to the data size limitations, this
  service has limited use.

- Stream-oriented service: A stream of data bytes can be transported over the socket. The protocol used
  for this service is TCP (Transmission Control Protocol). Most data transfers are stream-oriented. Note
  that it can also transport data files larger than 65,536 bytes.

Figure 5 shows a communication connection between a client and server. They run on computers that have IP
addresses. The two end points of the connection are sockets. Each socket will run on a port, which has a
number. In the figure, the client uses port 5110, and the server uses port 6500. Port numbers are 16-bit
numbers so their values are from 0 to 65,535.

{{< spoiler text="Original PDF page 11" >}}

[![Original Lab 5, page 11, including all figures and original layout](source-pages/page-11.webp)](source-pages/page-11.webp)

{{< /spoiler >}}

<!-- Source page 12 -->

![Diagram from Lab 5, source page 12](images/figure-p12-01.png)

Figure 5. Client and server connected by sockets.

Each socket has a socket address which is composed of an IP address and port number; typically written as a
pair &lt;IP_address&gt;:&lt;port_number&gt;. In the figure, the client socket has address 192.168.0.118:5110, and the
server’s socket has address 128.171.61.135:6500.

When a data transfer occurs over a connection, there is a sending side and a receiving side. The address of the
sending side is called the source address, while the address of the receiving side is called the destination
address.

Figure 6 is an example of multiple ports supporting multiple software that run on a single computer.

![Diagram from Lab 5, source page 12](images/figure-p12-02.png)

Figure 6.  IP addresses and ports.

The example has the following connections.

| Socket Address | Socket Address | Description |
| --- | --- | --- |
| 192.168.0.118:5110 | 128.171.61.135:80 | Web browsing the Department web site using Internet Explorer |
| 192.168.0.118:333 | 128.171.61.135:80 | Web browsing the Department web site using Chrome |
| 192.168.0.118:555 | 128.171.61.135:2000 | client.py connected to prog.py |

Sockets are application programming interfaces (APIs). An API is a set of rules and tools that allows different
software programs to communicate with each other. Think of it as a contract or menu that tells developers
what functions are available, how to use them, and what kind of data to expect.

{{< spoiler text="Original PDF page 12" >}}

[![Original Lab 5, page 12, including all figures and original layout](source-pages/page-12.webp)](source-pages/page-12.webp)

{{< /spoiler >}}

<!-- Source page 13 -->

The socket API is a programming interface that allows software to send and receive data over a network using
standardized communication protocols like TCP and UDP. It’s foundational to network programming—whether
you're building a web server, a chat app, or an embedded IoT system.

The socket API provides functions to:

- Create a socket (endpoint for communication)

- Bind it to an IP address and port

- Connect to remote hosts (for clients)

- Listen for incoming connections (for servers)

- Send and receive data

- Close the connection

It abstracts the complexity of network protocols and lets you focus on the logic of your application.

MicroPython has a library `sockets` that support both stream-oriented (TCP) and datagram (UDP) services.

### 3.2 Controlling an RGB LED using UDP sockets

You will run a client and server that uses UDP sockets for communication. The client will run on your laptop’s
processor. It will query the user for a Command, which can be any message. It sends the message to the server.

The server will run on the Pico W. When it receives the message, it sends it back to the client, which displays
that it has received the message.

Here’s an example of what is displayed on the client side:

```text
What is your Command? Aloha
MESSAGE FROM SERVER:  Received Your Command: Aloha
What is your Command? I love CENG!
MESSAGE FROM SERVER:  Received Your Command: I love CENG!
What is your Command?
```

The task will use UDP sockets and functions from the `socket` library:

- `socket()`: Creates a new socket which includes the data structures.

- `bind()`: Associates a socket to a particular socket address.

- `sendto()`: Used to send a file to a particular receiver socket.

- `recvfrom()`: Used to receive a file from its socket.

Create the following server code, and read the comments:

```python
# server_lab5.py
import socket  # Socket support
from secrets import secrets
import time
import network # Support for the WiFi connection
```

{{< spoiler text="Original PDF page 13" >}}

[![Original Lab 5, page 13, including all figures and original layout](source-pages/page-13.webp)](source-pages/page-13.webp)

{{< /spoiler >}}

<!-- Source page 14 -->

```python
wifi = network.WLAN(network.STA_IF)
wifi.active(True)
#wifi.connect(secrets.SSID,secrets.PASSWORD)
wifi.connect(secrets['ssid'],secrets['password'])
while wifi.isconnected()==False:
    print('Waiting for Connection. . . ')
    time.sleep(1)

wifiInfo = wifi.ifconfig()
print(wifiInfo)
ServerIP = wifiInfo[0]  # ServerIP = local IP address
ServerPort = 2222  # Choose a 16-bit unused (or not reserved) port number
bufferSize = 1024  # Maximum number of incoming data bytes
                # The storage area (memory) is called a "buffer".

# Create a UDP socket
UDPServer=socket.socket(socket.AF_INET,socket.SOCK_DGRAM)
# AF = 'address family'.  This is dependent on the particular network.
# AF_INET = IPv4, which has 32-bit addresses.  It's the most commonly used.
# Another address family is AF_INET6, which is the 64-bit address IPv6.
# SOCK_DGRAM = datagram service, which is UDP.

UDPServer.bind((ServerIP,ServerPort))  # Bind socket object with socket address

print("IP address:",ServerIP)
print("Port number:", ServerPort)

print('UDP Server Up and Waiting . . .')

while True:

    # Wait for a UDP request with data from a client.
    #    message = data; address = socket address of sender (client)
    message,address = UDPServer.recvfrom(bufferSize)
    messageDecoded=message.decode('utf-8')  # Data is encoded using utf-8,
    # which is enhancement of the ASCII.  Later, we'll see that the
    # client encodes data with utf-8 before sending.

    print('MESSAGE RECEIVED: ',messageDecoded,'FROM: ',address[0])
    dataString='Received Your Command: '+messageDecoded

    # The server will send 'dataString' message back to the client.
    # The server knows the address of the client from the rcvfrom function.
    dataStringEncoded=dataString.encode('utf-8')
    UDPServer.sendto(dataStringEncoded,address)
```

In Thonny, set Run -&gt; Configure Interpreter to MicroPython (Raspberry Pi Pico). Run the server, which should
display:

```text
('192.168.0.231', '255.255.255.0', '192.168.0.1', '192.168.0.1')
IP address: 192.168.0.231
Port number: 2222
UDP Server Up and Waiting . . .
```

{{< spoiler text="Original PDF page 14" >}}

[![Original Lab 5, page 14, including all figures and original layout](source-pages/page-14.webp)](source-pages/page-14.webp)

{{< /spoiler >}}

<!-- Source page 15 -->

Record the IP address and Port Number because you’ll need them for the client.

Create the client code, and read the comments:

```python
# client_lab5.py
import socket

# For the next line, you need the socket address of the server.
# From the server code, the port number is 2222.
# You can get the IP address by running server.py, which will display the address
serverAddress=('<Server IP address>',2222)
bufferSize=1024
UDPClient=socket.socket(socket.AF_INET,socket.SOCK_DGRAM)
while True:
    cmd=input('What is your Command? ')
    cmdEncoded=cmd.encode('utf-8')
    UDPClient.sendto(cmdEncoded,serverAddress)
    data,address=UDPClient.recvfrom(bufferSize)
    dataDecoded=data.decode('utf-8')
    print('MESSAGE FROM SERVER: ',dataDecoded)
```

Make sure the server is running on the Pico W.

Then Select Run-&gt; Configure Interpreter -&gt; Local Python 3. This disconnects Thonny from the Pico W.

Run the client which will run on your laptop’s processor. Now you can send messages to the server, which will
reply by copying back your message. All communication is through Wifi, i.e., wireless. At this point, the USB
that is connecting your laptop to the Pico W is only used as a power supply.

### Task 3.  Do the following tutorial: Connecting the Raspberry Pi Pico W to Wifi (56 min)

[https://www.youtube.com/watch?v=UR_p4QchMYY&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=28](https://www.youtube.com/watch?v=UR_p4QchMYY&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=28)

### Task 4. Do the following tutorial: Simple Client Server Project to Control an RGB LED (71 min)

[https://www.youtube.com/watch?v=eZTETVkX-N8&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=29](https://www.youtube.com/watch?v=eZTETVkX-N8&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=29)

Modify the code so that the client can send an RGB hexadecimal value to set the color of the RGB LED at the
server.

## 4 Simple Web Server Controlling an RGB LED

We will make the Pico W into a simple web server that controls an RGB LED. The client will be a web browser
such as Internet Explorer or Chrome. The browser will download a web page from the server as shown below:

![Diagram from Lab 5, source page 15](images/figure-p15-01.png)

{{< spoiler text="Original PDF page 15" >}}

[![Original Lab 5, page 15, including all figures and original layout](source-pages/page-15.webp)](source-pages/page-15.webp)

{{< /spoiler >}}

<!-- Source page 16 -->

In this example, the current RGB value is `0xffffff`.

The user can submit an RGB color in hex, e.g., `0xabcd12`, which will change the color of the RGB LED at the
Pico W.

The web page is actually a data file written using the HTML (HyperText Markup Language) as shown below. The
page has commands such as

- “`h2`”

- “`p`”

- “`form`”

- “`label`”

- “`input`”

which instructs the browser about formatting and processing the page:

```html
<html>
<body>
    <h2>Raspberry Pi Pico Web Server with RGB LED</h2>
    <p>
    Current RGB at the LED = 0xffffff
    </p>
    <p>
    Set the color of the RGB LED at the server<br>
    <form>
    <label for="RGB_COLOR">Enter RGB Color in Hex including prefix 0x (e.g.,
0x4321ef)</label><br>
    <input type="text" id="RGB_COLOR" name="RGB_COLOR">
    <input type="submit" value="Submit">
    </form>
    </p>
</body>

</html>
```

Web services use HTTP (HyperText Transfer Protocol) to transport requests over sockets. In HTTP, clients can
make various types of requests, such as GET, POST, and PUT. For our purpose, we will only use GET.

### 4.1 HTML

Let us examine the HTML code. Angle brackets (“&lt; &gt;”) contain tags that determine how the document should
be processed. The following are the opening and closing tags of the document.

- `<html> </html>`: Contains the contents of the document

- `<body> </body>`: Contains the main body of the document

- `<p> </p>`: Contains a paragraph. Sometimes only &lt;p&gt; is used to start a paragraph, and the
  corresponding &lt;/p&gt; is omitted.

- `<br>`: A page break. It’s different from &lt;p&gt; because it doesn’t cause a vertical line space.

{{< spoiler text="Original PDF page 16" >}}

[![Original Lab 5, page 16, including all figures and original layout](source-pages/page-16.webp)](source-pages/page-16.webp)

{{< /spoiler >}}

<!-- Source page 17 -->

- `<h2> </h2>`: This is a page heading. Page heading options are &lt;h1&gt;, &lt;h2&gt;, &lt;h3&gt;, etc, where &lt;h1&gt; is
  the largest headings, &lt;h2&gt; is the next largest, and so on.

- `<form> </form>`: Contains a form which can input data to be sent to the server

  - `<input>`: Describes how data is input to the server. The following are possible attributes that
  provide additional information about an element and control its behavior or appearance.

- `type`: This is the type of input

- “`text`”: text string

- “`button`”: clickable button

- “`radio`”: clickable button, one among multiple choices

- “`checkbox`”: for selecting zero or more among multiple choices

- “`name`”: The input must include a name attribute otherwise the input won’t be
  processed when submitted.

- “`submit`”: clickable submit button

  - “`value`” is what’s displayed in the button

- `id`: id of the input

- `name`: name of the input

  - `<label> </label>`: Displays the text for an input

- `for`: The label is supposed to be logically bound to an input. The “`for`” of the label
  must match the “`id`” of the input.

Figure 7 has the HTML code along with the web page.

![Diagram from Lab 5, source page 17](images/figure-p17-01.png)

Figure 7.  HTML code and the web page.

{{< spoiler text="Original PDF page 17" >}}

[![Original Lab 5, page 17, including all figures and original layout](source-pages/page-17.webp)](source-pages/page-17.webp)

{{< /spoiler >}}

<!-- Source page 18 -->

### 4.2 HTTP

HTTP relies on sockets for data transfer.

- Clients send requests, which are text strings, to the server.

  - Each request includes a method that specifies how the server should handle the request.

  - Example methods include GET and POST.

- Servers respond to these requests accordingly.

  - In this lab, we will focus on GET requests made to the server.

When a browser downloads a website, it sends two requests that look like this:

```python
b'GET / HTTP/1.1\r\nHost: 192.168.0.241:5000\r\nConnection: keep-alive\r\nUpgrade-Insecure-Requests: 1\r\nUser-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0\r\nAccept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image /apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7\r\nAccept-Encoding: gzip, deflate\r\nAccept-Language: en-US,en;q=0.9\r\n\r\n'

b'GET /favicon.ico HTTP/1.1\r\nHost: 192.168.0.241:5000\r\nConnection: keep-alive\r\nUser-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0\r\nAccept: image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8\r\nReferer: http://192.168.0.241:5000/\r\nAccept-Encoding: gzip, deflate\r\nAccept-Language: en-US,en;q=0.9\r\n\r\n'
```

The following is an edited version for readability:

```text
GET / HTTP/1.1
Host: 192.168.0.241:5000
Connection: keep-alive\r\nUpgrade-Insecure-Requests: 1
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML,
like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0
Accept:
text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image
/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7\r\nAccept-Encoding: gzip,
deflate
Accept-Language: en-US,en;q=0.9

GET /favicon.ico HTTP/1.1
Host: 192.168.0.241:5000
Connection: keep-alive
User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML,
like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0
Accept:
image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8\r\nReferer:
http://192.168.0.241:5000/
Accept-Encoding: gzip, deflate
Accept-Language: en-US,en;q=0.9
```

In a request, the first line is the request line, which has

{{< spoiler text="Original PDF page 18" >}}

[![Original Lab 5, page 18, including all figures and original layout](source-pages/page-18.webp)](source-pages/page-18.webp)

{{< /spoiler >}}

<!-- Source page 19 -->

- Request method

- Location of a resource

- HTTP version to be used.

The first request has

- Request method = GET

- Location of a resource = ‘/’

- HTTP version = “1.1”

The ‘/’ resource is the root directory of the where the web page is located. Since the resource indicates a
directory but not a particular file, then the default file is implied, which is “.`index.html`” or “`index.html`”.
We’ll ignore the rest of the lines of the request, which are known as headers. The provide more specifications
that are unimportant for our purposes..

In the second request,

- Request method = GET

- Location of a resource = ‘/favicon.ico’

- HTTP version = “1.1”

The resource ‘/favicon.ico’ is an icon image for the web site.

When the server receives the requests, it sends the client its web page. Suppose the web page is Figure 7.

Next suppose we submit the RGB value “`0xabcd12`” through the web page. The browser (client) will send the
following two requests to the server:

```text
GET /?RGB_COLOR=abcd12 HTTP/1.1

GET /favicon.ico HTTP/1.1
```

The first request contains a parameter, which starts after the "?" symbol. It consists of a key-value pair:

- key = "`RGB_COLOR`": This is the id value in the HTML tag `<input ... id="RGB_COLOR"...>`. This
  parameter will be the new color of the RGB LED at the server. The parameter is terminated by a space
  character, i.e., " ".

- value = "`abcd12`."

If there are multiple parameters, they are separated by the "`&`" character. For example,
"`?key1=hello&key2=world&key3=aloha` " includes three parameters:

- `<key1,hello>`

- `<key2,world>`

- `<key3,aloha>.`

{{< spoiler text="Original PDF page 19" >}}

[![Original Lab 5, page 19, including all figures and original layout](source-pages/page-19.webp)](source-pages/page-19.webp)

{{< /spoiler >}}

<!-- Source page 20 -->

This format is known as URL parameters.

Note: To understand the interaction between the web browser and the web server, I used Copilot. Appendix A
contains my interaction with this AI tool. Reading the Appendix is optional.

### 4.3 Web Server Code

We will go over a simple web server code that produces a web page that is similar to Figure 7. The web page
allows the user to input an RGB value in hexadecimal. Here’s a summary of the code:

- Pico W connects to WLAN

- Create `rgb` variable that is initially `0xffffff`

- Create a function `web_page` that creates the HTML web page.

- Create a socket for the web site at port number 5000

- Server “listens” to the socket for all client requests

- Go to an infinite loop, where each pass does the following:

  - Waits until a request arrives, then it “accepts”and proceeds to process the request.

  - Receives string of data bytes from the client and stores it in variable `request`

- It has a limit of 1024 bytes

- There is a time out of 3.0 seconds, i.e., it quits if it takes too long.

  - Processes `request` to find RGB value sent by the client.

- Finds the location of `'RGB_COLOR='`, which is where the RGB value is.

- Using string operations, it extracts the value and puts it into `rgb`.

  - Returns to the client, the web page preceded by HTTP header information.

  - The connection is closed.

The task will use TCP sockets and functions from the `socket` library:

- `socket()`: Creates a new socket.

- `bind():` Associates a socket with a (local IP address, port number).

- `listen()`: Causes a TCP socket to enter the listening state, waiting for connection requests from
  clients.

- `accept()`: Used in TCP but not UDP.

  - Accepts a received incoming request to establish a new connection from a client

  - Assigns a free local port to the connection.

  - Creates a new socket with the socket address pair: &lt;local IP address&gt;, &lt;assigned local port&gt;

- `connect()`: Request a new TCP connection with a server.

- `send()`: Send data on a TCP connection.

- `recv()`: Receive data on a TCP connection.

- `close()`: Terminates a TCP socket and releases its resources.

Here’s the code (read the comments which explain details):

```python
# For more details and step by step guide visit: Microcontrollerslab.com
try:
  import usocket as socket
except:
```

{{< spoiler text="Original PDF page 20" >}}

[![Original Lab 5, page 20, including all figures and original layout](source-pages/page-20.webp)](source-pages/page-20.webp)

{{< /spoiler >}}

<!-- Source page 21 -->

```python
  import socket

import network
from time import sleep
from secrets import secrets

station = network.WLAN(network.STA_IF)

station.active(True)
station.connect(secrets['ssid'], secrets['password'])

while station.isconnected() == False:
    print("Waiting for connection...")
    sleep(0.5)

print('Connection successful')
status = station.ifconfig()

rgb="0xffffff"

def web_page(rgb_hex):  # Returns the web page file – similar to Fig 5.
    html = """<html>
<body>
    <h2>Raspberry Pi Pico Web Server with RGB LED</h2>
    <p>
    Current RGB at the LED = """+rgb_hex+"""
    </p>
    <p>
    Set the color of the RGB LED at the server<br>
    <form>
    <label for="rgb_color">Enter RGB Color in Hex including prefix 0x (e.g.,
0x4321ef)<br></label>
    <input type="text" id="rgb_color" name="RGB_COLOR">
    <input type="submit" value="Submit">
    </form>
    </p>
</body>

</html>"""
    return html

port_number=5000
print("Attempt to create socket")
s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
#  AF_INET = IPv4, SOCK_STREAM = TCP stream service

s.bind(('', port_number))
# IP address is set to '' (or NULL) because then the it is bound to
# all IP addresses on the Pico W.  This is considered better than
# binding to one IP address for various reasons.
# The alternative to the NULL IP address is '0.0.0.0'

# Print the socket address of the web server.  Use this in your web browser.
print("Address of this server = "+status[0]+":"+str(port_number))
```

{{< spoiler text="Original PDF page 21" >}}

[![Original Lab 5, page 21, including all figures and original layout](source-pages/page-21.webp)](source-pages/page-21.webp)

{{< /spoiler >}}

<!-- Source page 22 -->

```python
s.listen(5)
print("Listening to port",port_number)
# The server is listening at port 5000 from any IP address for
# requests from clients to download the web page.
# It can buffer up to 5 requests.  Any incoming requests that
# exceed the limit are discarded.

count=0  # Number of requests to the server
# This will be used to test if the client is downloading the web page.

while True:
    try:
        conn, addr = s.accept()
        # conn = socket object, addr = socket addr
        count = count+1
        print()
        print("New client request")
        print("Port number of accepted request",addr)
        print('Server Request Count = ', count)

        # Process the request
        conn.settimeout(3.0)  # Timeout after 3.0 seconds
        # Prevents the server from hanging indefinitely if the client stalls.
        request = conn.recv(1024) #Receives up to 1024 bytes of data
        conn.settimeout(None) # Resets timeout
        request = str(request)
        # Converts byte string to a regular string for processing.
        print("REQUEST:", request)

        start_rgb = request.find('RGB_COLOR=')
        # Searches for the substring 'RGB_COLOR=' in the HTTP request
        # Returns the index where it starts, or -1 if not found.

        if start_rgb != -1:
            rgb_param = request[start_rgb:].split(' ')[0]  # isolate query string
            rgb_value = rgb_param.split('=')[1] # Extracts value after '='
            if not rgb_value.startswith("0x"):  # Ensures it starts with '0x'
                rgb = "0x" + rgb_value[:6]      # and is properly truncated
            else:                               # to 6 hex digits.
                rgb = rgb_value[:8]

        response = web_page(rgb) # Generate HTML with the RGB value
        conn.send('HTTP/1.1 200 OK\r\n') # Send standard HTTP headers
        conn.send('Content-Type: text/html\r\n')
        conn.send('Connection: close\r\n\r\n')
        conn.sendall(response)  # Transmits full HTML content
        conn.close()  # Close connection
        print("NORMAL Connection closed")
    except OSError as e:
        try:
            conn.close()
        except:
            pass
        print('ERROR Connection closed')
```

{{< spoiler text="Original PDF page 22" >}}

[![Original Lab 5, page 22, including all figures and original layout](source-pages/page-22.webp)](source-pages/page-22.webp)

{{< /spoiler >}}

<!-- Source page 23 -->

Port 5000 serves as the dedicated entry point for incoming client connections. Once a request is received, the
server assigns a separate port for handling the communication, allowing port 5000 to remain free to accept
new connections without becoming overloaded.

For example, when the web page was initially downloaded, the client sent two requests to the server. These
were accepted and assigned the port numbers 61670 and 61669. Later, when the client submitted the form
with an RGB value, it again sent two requests, which were assigned the port numbers 61672 and 61673.

### Task 4: Configure the Pico W as a basic web server that allows a client to control an RGB LED.

When the client submits an RGB value, the server updates the LED to display the corresponding color.

RGB Information:
[• RGB LED: RGB LED — SunFounder Kepler Kit for Raspberry Pi Pico W 1.0 documentation](https://docs.sunfounder.com/projects/kepler-kit/en/latest/component/component_rgb_led.html)
[• How to set up the RGB with the Pico W: 2.4 Colorful Light — SunFounder Kepler Kit for Raspberry Pi Pico](https://docs.sunfounder.com/projects/kepler-kit/en/latest/pyproject/py_rgb.html#py-rgb)
[W 1.0 documentation](https://docs.sunfounder.com/projects/kepler-kit/en/latest/pyproject/py_rgb.html#py-rgb)

- RGB values for certain colors:

  - Red: 0xFF0000

  - Green: 0x00FF02

  - Blue: 0x0000E2

  - Indigo: 0x4B0082

  - Yellow: 0xFFFF02

  - Brown: 0xA52A2A

  - Orange: 0xFF7F00

  - Violet: 0x9900FF

Here’s an implementation:
[• https://youtube.com/shorts/a5ipGd9vkQI?feature=share](https://youtube.com/shorts/a5ipGd9vkQI?feature=share)

- The RGB LED is covered with paper so that the colors blend better.

- The LED doesn’t produce the colors exactly, actually it’s poor. Colors like Red, Green, and Blue are okay
  because only one LED is on while the rest are off. Indigo and Violet are okay, but colors like Yellow,
  Orange, and Brown are not okay.

{{< spoiler text="Original PDF page 23" >}}

[![Original Lab 5, page 23, including all figures and original layout](source-pages/page-23.webp)](source-pages/page-23.webp)

{{< /spoiler >}}

<!-- Source page 24 -->

### Appendix A  How the Author Researched HTTP Requests to a Web Server

The author did the following to understand the HTTP requests to a web server.

- Google how HTTP works

- Created a web server for the Raspberry Pi Pico W that will print the data it received from a client request.

- Examined the data and did more research such as how an HTTP request is formatted.

- At this point, I knew a lot more than when I started and found it harder to get new useful information from
  Googling. Then I used the AI tool CoPilot. The following is the chat that I had

You

I created an HTML web page that has a &lt;form&gt; and in the form there is a text &lt;input&gt;.

Copilot

Great! It sounds like you’ve created an HTML web page with a form that includes a text input. The &lt;input&gt; element is
fundamental for web forms, allowing users to enter data. By default, it accepts text input, but you can customize it with
various types and attributes. Here are some common types of &lt;input&gt; elements:

1. Text Input: The default type. Users can enter any text.

2. Checkbox: Allows single values to be selected or deselected.

3. Radio Button: Users can select a single value out of multiple choices.

4. Password: A single-line text field where the input is obscured (useful for passwords).

5. File Upload: Lets users select a file.

6. Hidden: Not displayed but its value is submitted to the server.

7. Color Picker: Opens a color picker when active.

8. Date Picker: Allows users to enter a date (year, month, and day).

9. Number: Displays a spinner and adds default validation.

10. Email: Specifically for editing email addresses.

11. Search: A single-line text field for entering search strings.

Remember to specify the type attribute within your &lt;input&gt; tag to choose the desired input type. If you need more
information or have any specific requirements, feel free to ask!

You

When I submit the form to the web server, the server receives an HTTP request with the GET method

Copilot

Got it! When you submit a form using the GET method, the form data is appended to the URL as query parameters.
These parameters are visible in the address bar and can be bookmarked or shared. Here’s how it works:

1. Form Submission: When the user submits the form, the browser constructs a URL with the form data.

2. Query Parameters: The form field names become query parameter names, and their values become the corresponding
  values in the URL.

3. Example URL: If your form has an input field named “username” with the value “john_doe,” the URL might look like this:

```text
4. https://example.com/submit?username=john_doe
```

{{< spoiler text="Original PDF page 24" >}}

[![Original Lab 5, page 24, including all figures and original layout](source-pages/page-24.webp)](source-pages/page-24.webp)

{{< /spoiler >}}

<!-- Source page 25 -->

Keep in mind that sensitive data (like passwords) should not be sent via GET requests because they’re visible in the URL.
For sensitive data, use the POST method instead. If you have any more questions or need further assistance, feel free to
ask!

You

It the browser actually sends two GET requests to the server. The first request starts with b'GET / HTTP/1.1\r\nHost:
192.168.0.241:5000\r\nConnection: keep-alive\r\nCache-Control: max-age=0\r\nUpgrade-Insecure-Requests:
1\r\nUser-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)
Chrome/126.0.0.0 Safari/537.36\r\nAccept:
text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signe
d-exchange;v=b3;q=0.7\r\nAccept-Encoding: gzip, deflate\r\nAccept-Language: en-US,en;q=0.9\r\n\r\n

Copilot

It seems that the browser is making two GET requests to the server. The first request you’ve provided appears to be an
HTTP request header. Let’s break it down:

1. Method: The first line indicates the HTTP method used, which is `GET`.

2. Resource Path: The resource path is `/`, meaning the root of the web server.

3. HTTP Version: The protocol version is `HTTP/1.1`.

4. Host: The `Host` header specifies the server’s address (in this case, `192.168.0.241:5000`).

5. User-Agent: The browser identifies itself as Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML,
  like Gecko) Chrome/126.0.0.0 Safari/537.36.

6. Accept: The browser accepts various content types (HTML, XML, images, etc.).

The second request is missing, but it typically contains the actual data (such as form inputs) sent to the server. If you
have any further questions or need clarification, feel free to ask!

You

The second request is b'GET /favicon.ico HTTP/1.1\r\nHost: 192.168.0.241:5000\r\nConnection: keep-alive\r\nUser-
Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0
Safari/537.36\r\nAccept: image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8\r\nReferer:
http://192.168.0.241:5000/\r\nAccept-Encoding: gzip, deflate\r\nAccept-Language: en-US,en;q=0.9\r\n\r\n'

Copilot

The second request you’ve provided is for the /favicon.ico file. The browser automatically requests this file to display a
favicon (short for “favorite icon”) in the browser tab or bookmarks bar. Favicon files are typically small images (usually in
ICO, PNG, or SVG format) that represent the website.

Here’s a breakdown of the request:

1. Resource Path: The browser is requesting the `/favicon.ico` file.

2. HTTP Version: The protocol version is `HTTP/1.1`.

3. Host: The `Host` header specifies the server’s address (`192.168.0.241:5000`).

4. User-Agent: The browser identifies itself as Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML,
  like Gecko) Chrome/126.0.0.0 Safari/537.36.

{{< spoiler text="Original PDF page 25" >}}

[![Original Lab 5, page 25, including all figures and original layout](source-pages/page-25.webp)](source-pages/page-25.webp)

{{< /spoiler >}}

<!-- Source page 26 -->

5. Accept: The browser accepts various image formats (avif, webp, apng, svg+xml, etc.).

6. Referer: The `Referer` header indicates that the request originated from the URL `http://192.168.0.241:5000/`.

If you have any more questions or need further assistance, feel free to ask!

You

The server sends to the browser the following web page: &lt;html&gt; &lt;body&gt; &lt;h2&gt;Raspberry Pi Pico Web Server with RGB
LED&lt;/h2&gt; &lt;p&gt; Current RGB at the LED = 0xabcd12 &lt;/p&gt; &lt;p&gt; Set the color of the RGB LED at the server&lt;br&gt; &lt;form&gt; &lt;label
for="rgb_color"&gt;Enter RGB Color in Hex including prefix 0x (e.g., 0x4321ef)&lt;/label&gt; &lt;input type="text" id="rgb_color"
name="RGB_COLOR"&gt; &lt;input type="submit" value="Submit"&gt; &lt;/form&gt; &lt;/p&gt; &lt;/body&gt; &lt;/html

Copilot

The web page sent by the server looks like a simple HTML page. Let’s break it down:

1. Title: The title of the page is “Raspberry Pi Pico Web Server with RGB LED.”

2. Content:

- There’s a heading level 2 (`<h2>`) that says “Raspberry Pi Pico Web Server with RGB LED.”

- A paragraph (`<p>`) displays the current RGB value at the LED, which is `0xabcd12`.

- Another paragraph explains how to set the color of the RGB LED using a form.

- The form contains an input field (`<input type="text">`) where users can enter an RGB color in hexadecimal format
(including the prefix `0x`).

- The form also has a submit button (`<input type="submit">`) to send the color value to the server.

It seems like a straightforward interface for controlling the RGB LED color. If you have any specific questions or need
further assistance, feel free to ask!

You

From the browser, I submitted the value abcd12. The the browser sent the following request to the server: b'GET
/?RGB_COLOR=abcd12 HTTP/1.1\r\nHost: 192.168.0.241:5000\r\nConnection: keep-alive\r\nUpgrade-Insecure-
Requests: 1\r\nUser-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)
Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0\r\nAccept:
text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signe
d-exchange;v=b3;q=0.7\r\nReferer: http://192.168.0.241:5000/\r\nAccept-Encoding: gzip, deflate\r\nAccept-Language:
en-US,en;q=0.9\r\n\r\n'

Copilot

Thank you for sharing the request! Let’s break down the second request sent by the browser:

1. Resource Path: The browser is requesting the root (`/`) with a query parameter `RGB_COLOR=abcd12`.

2. HTTP Version: The protocol version is `HTTP/1.1`.

3. Host: The `Host` header specifies the server’s address (`192.168.0.241:5000`).

4. User-Agent: The browser identifies itself as Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML,
  like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0.

5. Accept: The browser accepts various content types (HTML, XML, images, etc.).

6. Referer: The `Referer` header indicates that the request originated from the URL `http://192.168.0.241:5000/`.

{{< spoiler text="Original PDF page 26" >}}

[![Original Lab 5, page 26, including all figures and original layout](source-pages/page-26.webp)](source-pages/page-26.webp)

{{< /spoiler >}}

<!-- Source page 27 -->

The server will process this request and update the RGB LED color accordingly. If you have any more questions or need
further assistance, feel free to ask!

You

The browser also sent the following request b'GET /favicon.ico HTTP/1.1\r\nHost: 192.168.0.241:5000\r\nConnection:
keep-alive\r\nUser-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)
Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0\r\nAccept:
image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8\r\nReferer:
http://192.168.0.241:5000/?RGB_COLOR=abcd12\r\nAccept-Encoding: gzip, deflate\r\nAccept-Language: en-
US,en;q=0.9\r\n\r\n'

Copilot

The additional request for /favicon.ico is common behavior. Browsers automatically request this file to display a favicon
(the small icon that appears in the browser tab or bookmarks bar). The server typically responds with the favicon image.
Since the server doesn’t have a specific favicon configured, it might return a default or missing favicon. If you’d like to
add a custom favicon, you can create an .ico, .png, or .svg file and specify it in your HTML using a &lt;link&gt; tag within
the &lt;head&gt; section:
HTML

```html
<head>
    <!-- Other meta tags and stylesheets -->
    <link rel="icon" href="path/to/your/favicon.ico" type="image/x-icon">
</head>
```

AI-generated code. Review and use carefully. More info on FAQ.

Feel free to ask if you have any more questions or need further assistance!

You

Why did the browser send a GET request rather than a POST request for the submit.

Copilot

The browser sent a GET request instead of a POST request for the form submission because the default behavior for
HTML forms is to use the GET method when no method is explicitly specified. Here’s why:

1. GET Method:

- Appends form data to the URL as query parameters.

- Visible in the address bar.

- Suitable for simple queries or retrieving data.

- Cached by browsers.

- Limited data capacity (due to URL length restrictions).

2. POST Method:

- Sends form data in the request body (not visible in the URL).

- Suitable for sensitive data (like passwords).

- Not cached by browsers.

- No URL length restrictions.

To use the POST method, explicitly set it in your form tag:
HTML

{{< spoiler text="Original PDF page 27" >}}

[![Original Lab 5, page 27, including all figures and original layout](source-pages/page-27.webp)](source-pages/page-27.webp)

{{< /spoiler >}}

<!-- Source page 28 -->

```html
<form method="post" action="your_server_endpoint">
    <!-- Form fields -->
    <input type="submit" value="Submit">
</form>
```

AI-generated code. Review and use carefully. More info on FAQ.

Feel free to ask if you need further clarification!

### Appendix B Task 4 Answer

```python
# Import socket module with fallback
try:
    import usocket as socket
except ImportError:
    import socket

import network
from time import sleep
from secrets import secrets
import machine

# --- RGB LED Setup ---
def setup_pwm(pin_number):
    pwm = machine.PWM(machine.Pin(pin_number))
    pwm.freq(1000)
    return pwm

red = setup_pwm(13)
green = setup_pwm(14)
blue = setup_pwm(15)

# --- Wi-Fi Connection ---
def connect_wifi(ssid, password):
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    wlan.connect(ssid, password)
    while not wlan.isconnected():
        print("Waiting for connection...")
        sleep(0.5)
    print("Connection successful")
    return wlan.ifconfig()

status = connect_wifi(secrets['ssid'], secrets['password'])

# --- HTML Page Generator ---
def web_page(rgb_hex):
    return f"""<html>
<body>
    <h2>Raspberry Pi Pico Web Server with RGB LED</h2>
    <p>Current RGB at the LED = {rgb_hex}</p>
    <p>
    Set the color of the RGB LED at the server<br>
    <form>
```

{{< spoiler text="Original PDF page 28" >}}

[![Original Lab 5, page 28, including all figures and original layout](source-pages/page-28.webp)](source-pages/page-28.webp)

{{< /spoiler >}}

<!-- Source page 29 -->

```python
        <label for="rgb_color">Enter RGB Color in Hex including prefix 0x (e.g.,
0x4321ef)<br></label>
        <input type="text" id="rgb_color" name="RGB_COLOR">
        <input type="submit" value="Submit">
    </form>
    </p>
</body>
</html>"""

# --- RGB Conversion Utilities ---
def interval_mapping(x, in_min, in_max, out_min, out_max):
    return (x - in_min) * (out_max - out_min) / (in_max - in_min) + out_min

def color_to_duty(value):
    return int(interval_mapping(value, 0, 255, 0, 65535))

def set_color(r, g, b):
    red.duty_u16(color_to_duty(r))
    green.duty_u16(color_to_duty(g))
    blue.duty_u16(color_to_duty(b))

def parse_rgb(hex_string):
    rgb_int = int(hex_string[2:], 16)
    return (rgb_int >> 16) & 0xFF, (rgb_int >> 8) & 0xFF, rgb_int & 0xFF

# --- Web Server Setup ---
PORT = 5000
print("Attempting to create socket...")
server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
server.bind(('', PORT))
server.listen(5)

print(f"Server address: {status[0]}:{PORT}")
print(f"Listening on port {PORT}")

# --- Main Server Loop ---
request_count = 0
current_rgb = "0xffffff"

while True:
    try:
        conn, addr = server.accept()
        request_count += 1
        print(f"\nNew client request from {addr}")
        print(f"Server Request Count = {request_count}")

        conn.settimeout(3.0)
        request = conn.recv(1024)
        conn.settimeout(None)

        request_str = request.decode()
        print("REQUEST:", request_str)

        # Parse RGB value from request
        if "RGB_COLOR=" in request_str:
```

{{< spoiler text="Original PDF page 29" >}}

[![Original Lab 5, page 29, including all figures and original layout](source-pages/page-29.webp)](source-pages/page-29.webp)

{{< /spoiler >}}

<!-- Source page 30 -->

```python
            try:
                rgb_param = request_str.split("RGB_COLOR=")[1].split()[0]

                if rgb_param.startswith("0x"):
                    rgb_input = rgb_param[:8]
                else:
                    rgb_input = "0x" + rgb_param[:6]

                r, g, b = parse_rgb(rgb_input)
                set_color(r, g, b)
                current_rgb = rgb_input
            except Exception as e:
                print("Error parsing RGB:", e)

        # Send response
        response = web_page(current_rgb)
        conn.send('HTTP/1.1 200 OK\r\n')
        conn.send('Content-Type: text/html\r\n')
        conn.send('Connection: close\r\n\r\n')
        conn.sendall(response)
        conn.close()
        print("NORMAL Connection closed")

    except OSError:
        try:
            conn.close()
        except:
            pass
        print("ERROR Connection closed")
```

{{< spoiler text="Original PDF page 30" >}}

[![Original Lab 5, page 30, including all figures and original layout](source-pages/page-30.webp)](source-pages/page-30.webp)

{{< /spoiler >}}
