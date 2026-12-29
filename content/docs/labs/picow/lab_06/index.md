---
draft: false
title: 'Lab 06: Internet-Continued and Performance'
subtitle: 'Raspberry Pi Pico W laboratories'
date: 2026-12-29
type: book
commentable: false
summary: 'Pico W Lab 6: Internet-Continued and Performance.'
tags:
  - teaching
  - picow
  - labs
weight: 6
---

[All Pico W laboratories](../) · [Original handout (PDF)](original.pdf)

This transcription preserves the handout's explanations, tasks, examples, and answers. Code quotation marks are normalized to straight quotes; source examples and pseudocode retain their original behavior. Source-page images retain the original layout of diagrams and equations.

Network credentials replaced with placeholders for publication.

[Markdown source](https://github.com/gustybear/gustybear.github.io/blob/main/content/docs/labs/picow/lab_06/index.md)

<!-- Source page 1 -->

## Lab 6 Internet-Continued and Performance

Galen Sasaki October 8, 2025

### Contents

- Introduction

- Internet-Continued

  - Project 1: Astronaut warmup

  - Project 2: Sensorless weather station

  - Project 3: Remote sensorless weather station

- Fundamental Computer Engineering Concepts

  - Recursive Functions: Recursion is an important technique in code development

  - Algorithms and Performance: Discuss how algorithm design affects performance: execution
  time and memory space efficiency.

### Components

- Raspberry Pi Pico W

- Breadboard

- LiPo rechargeable battery

### Tasks

| Task | Difficulty | Description |
| --- | --- | --- |
| 1 | Easy but it takes time. | Write a simple program that displays astronauts currently in space using<br>Internet resources. Basically, you copy code that’s in this section. Typing<br>in the code will help to understand the technologies. |
| 2 | Easy but it takes time. | Write a program that displays weather information from Internet<br>resources. This is similar to Task 1 except you organize your code better<br>by creating libraries and functions. |
| 3 | Moderate | Make a remote sensorless weather station. |
| 4 | Really really easy | Find the attached program factorial.py and run it. |
| 5 | Really really easy | Find the attached program recursion.py and run it. It has recursive<br>functions that count and display balanced parentheses. |
| 6 | Easy | Write a function that multiplies two integers, using just add and shifting<br>operations, that minimizes run time. Attached is the program<br>multiply.py with different algorithms. |
| 7 | Really really easy | Find the attached program sorting.py and run it. It will run sorting<br>algorithms (Selection Sort, Bubble Sort, and Quicksort), and display their<br>runtimes. |

### Attached programs

- multiply.py

- factorial.py

{{< spoiler text="Original PDF page 1" >}}

[![Original Lab 6, page 1, including all figures and original layout](source-pages/page-01.webp)](source-pages/page-01.webp)

{{< /spoiler >}}

<!-- Source page 2 -->

- recursive.py

- sorting.py

## 1 Introduction

This lab will delve deeper into Internet-related subjects, ultimately guiding you towards the creation of a
remote, sensorless weather station. Additionally, it will explore key software topics, including recursion and
performance analysis and optimization.

## 2 Internet Continued

This is a continuation of the previous lab.

### 2.1 Project 1: Astronaut warmup

This is a short project to refresh your memory about what was covered in Lab 5. You will program the Pico W
to download and display astronauts in space.

First view the following tutorial:
Tutorial: Project to Connect Your Raspberry Pi Pico W to the Internet (31 min)
[https://www.youtube.com/watch?v=5xXHo1xhc-g&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=30](https://www.youtube.com/watch?v=5xXHo1xhc-g&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=30)

### Task 1: Copy the following code using Thonny, and then run it.

```python
import network
import time
import urequests
from secrets import secrets

wlan=network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect(secrets['ssid'],secrets['password'])

while wlan.isconnected==False:
    print('... Connecting')
print('Congratulations, You Are Connected!')

print('Requesting Data:')
astronauts=urequests.get("http://api.open-notify.org/astros.json").json()
print(astronauts)
print('')  # This is a pair of single quotes with nothing in between
print('Greetings Earthlings! These are the Humans in Space:')
for i in range(len(astronauts['people'])):
    print(astronauts['people'][i]['name']+' is riding in '+astronauts['people'][i]['craft'])
```

The output will be something like this:

```text
Congratulations, You Are Connected!
Requesting Data:
```

{{< spoiler text="Original PDF page 2" >}}

[![Original Lab 6, page 2, including all figures and original layout](source-pages/page-02.webp)](source-pages/page-02.webp)

{{< /spoiler >}}

<!-- Source page 3 -->

```python
{'message': 'success', 'people': [{'name': 'Oleg Kononenko', 'craft': 'ISS'},
{'name': 'Nikolai Chub', 'craft': 'ISS'}, {'name': 'Tracy Caldwell Dyson',
'craft': 'ISS'}, {'name': 'Matthew Dominick', 'craft': 'ISS'}, {'name': 'Michael Barratt', 'craft': 'ISS'}, {'name': 'Jeanette Epps', 'craft': 'ISS'}, {'name':
'Alexander Grebenkin', 'craft': 'ISS'}, {'name': 'Butch Wilmore', 'craft':
'ISS'}, {'name': 'Sunita Williams', 'craft': 'ISS'}, {'name': 'Li Guangsu',
'craft': 'Tiangong'}, {'name': 'Li Cong', 'craft': 'Tiangong'}, {'name': 'Ye Guangfu', 'craft': 'Tiangong'}], 'number': 12}

Greetings Earthlings! These are the Humans in Space:
Oleg Kononenko is riding in ISS
Nikolai Chub is riding in ISS
Tracy Caldwell Dyson is riding in ISS
Matthew Dominick is riding in ISS
Michael Barratt is riding in ISS
Jeanette Epps is riding in ISS
Alexander Grebenkin is riding in ISS
Butch Wilmore is riding in ISS
Sunita Williams is riding in ISS
Li Guangsu is riding in Tiangong
Li Cong is riding in Tiangong
Ye Guangfu is riding in Tiangong
```

After some editing, the content of `astronauts` is:

```python
{  'message': 'success',
   'people': [
                 {'name': 'Oleg Kononenko', 'craft': 'ISS'},
                 {'name': 'Nikolai Chub', 'craft': 'ISS'},
                 {'name': 'Tracy Caldwell Dyson', 'craft': 'ISS'},
                 {'name': 'Matthew Dominick', 'craft': 'ISS'},
                 {'name': 'Michael Barratt', 'craft': 'ISS'},
                 {'name': 'Jeanette Epps', 'craft': 'ISS'},
                 {'name': 'Alexander Grebenkin', 'craft': 'ISS'},
                 {'name': 'Butch Wilmore', 'craft': 'ISS'},
                 {'name': 'Sunita Williams', 'craft': 'ISS'},
                 {'name': 'Li Guangsu', 'craft': 'Tiangong'},
                 {'name': 'Li Cong', 'craft': 'Tiangong'},
                 {'name': 'Ye Guangfu', 'craft': 'Tiangong'}
             ],
   'number': 12
}
```

Square brackets `“[ ]”` are python lists, while curly brackets `“{ }”` are dictionaries. Elements of a dictionary
are in &lt;key:value&gt; pairs. In our example,

- `astronauts['message'] = 'success'`

- `astronauts[‘people’]` is a list of dictionaries

  - astronauts[people[0][‘name’]=’Oleg Kononenko’, astronauts[people[0][‘craft’]=’ISS’

  - astronauts[people[1][‘name’]=’Nikolai Chub’, astronauts[people[1][‘craft’]=’ISS’

  - astronauts[people[2][‘name’]=’Tracy Caldwell Dyson’, astronauts[people[2][‘craft’]=’ISS’

  - etc

- astronauts[‘number’] = 12

{{< spoiler text="Original PDF page 3" >}}

[![Original Lab 6, page 3, including all figures and original layout](source-pages/page-03.webp)](source-pages/page-03.webp)

{{< /spoiler >}}

<!-- Source page 4 -->

Here are videos about dictionaries for your review:

Tutorial: Understanding Dictionaries (29 min):
[https://www.youtube.com/watch?v=6kZo2IOEZ28&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=72](https://www.youtube.com/watch?v=6kZo2IOEZ28&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=72)

Tutorial: Control an RGB LED Using a Dictionary in MicroPython (30 min):
[https://www.youtube.com/watch?v=1CHcjlaBvGY&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=73](https://www.youtube.com/watch?v=1CHcjlaBvGY&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=73)

### 2.2 Project 2: Sensorless weather station

The project is to create a sensorless weather station that gets weather information from the web site

[https://openweathermap.org/current](https://openweathermap.org/current)

Initially, it will be a brute force approach, but later the code will be organized so that some of it will become
part of libraries.

The project is based on the following tutorials:

Tutorial: Sensorless Remote Weather Station Project (68 min)
[https://www.youtube.com/watch?v=hbcA90S7Jtk&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=31](https://www.youtube.com/watch?v=hbcA90S7Jtk&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=31)

Tutorial: How to Write Modular Code with Micropython Functions (34 min):
[https://www.youtube.com/watch?v=ExcQT3A91y4&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=61](https://www.youtube.com/watch?v=ExcQT3A91y4&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=61)

### Task 2: Create a Weather Station

Register to get an account at Open Weather Map:

[https://openweathermap.org/current](https://openweathermap.org/current)

After registration, you should get an API key by email which will be about 32 digits.

Create a program “`weather.py`” that gets weather information from Open Weather Map (read the comments):

```python
# weather.py
import network
import time
import urequests
from time import sleep
from secrets import secrets

# Make connection to WLAN
wlan=network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect(secrets['ssid'],secrets['password'])

count=1
```

{{< spoiler text="Original PDF page 4" >}}

[![Original Lab 6, page 4, including all figures and original layout](source-pages/page-04.webp)](source-pages/page-04.webp)

{{< /spoiler >}}

<!-- Source page 5 -->

```python
while wlan.isconnected()==False:
    print('... Connecting')
    sleep(0.5)
print('Congratulations, You Are Connected!')

# Builds full URL for the weather API request using city, country, and API key
owm_key='YOUR_OPENWEATHER_API_KEY'
owm_url="https://api.openweathermap.org/data/2.5/weather?q="
city="Honolulu"
country="US"
owm=owm_url+city+','+country+'&APPID='+owm_key+"&units=imperial"
print(owm)

# API call and JSON parsing
weather=urequests.get(owm)
print(weather.status_code)
weather=weather.json()
print(weather)

print()
display_welcome="Welcome to "+weather['name']
print(display_welcome)

# weather['dt'] is the Unix timestamp (seconds since January 1, 1970 UTC)
# provided by OpenWeatherMap. It represents the time the weather data
# was recorded.  UTC is the Coordinated Universal Time, the successor
# of the Grenwich Mean Time.  Iceland is at UTC-0.  Honolulu is at UTC-10.
tm=time.localtime(weather['dt']) # dt = date and time
# time.localtime() converts the timestamp into a tuple-like object:
# (year, month, day, hour, minute, second, weekday, yearday)

display_date = f"Date: {tm[1]}-{tm[2]}-{tm[0]}" # using f-strings
print(display_date)

military_time_hours=(tm[3]-10)%24 # Honolulu time = (utc - 10)%24
am_or_pm='am' # Convert military time to regular time
if military_time_hours>=12:
    am_or_pm='pm'

# Compute standard time hours from military time.
standard_time_hours=military_time_hours
if military_time_hours>12:
    standard_time_hours=standard_time_hours-12

if tm[4]<10:  # Ensures the minutes string has two digits
    minutes="0"+str(tm[4])
else:
    minutes=str(tm[4])

display_time = f"Time: {standard_time_hours}:{tm[4]:02} {am_or_pm}"
print(display_time)
display_temp = f"Temperature: {weather['main']['temp']}"
print(display_temp)
display_humidity = f"Humidity: {weather['main']['humidity']}%"
print(display_humidity)
```

{{< spoiler text="Original PDF page 5" >}}

[![Original Lab 6, page 5, including all figures and original layout](source-pages/page-05.webp)](source-pages/page-05.webp)

{{< /spoiler >}}

<!-- Source page 6 -->

```python
for i in range(len(weather['weather'])):
    display_conditions="Current Conditions: "+weather['weather'][i]['main']+", "+weather['weather'][i]['description']
    print(display_conditions)
```

Run it and it should display the following.

```text
... Connecting
... Connecting
... Connecting
... Connecting
... Connecting
... Connecting
Congratulations, You Are Connected!
https://api.openweathermap.org/data/2.5/weather?q=Honolulu,US&APPID=YOUR_OPENWEATHER_API_KEY&units=imperial
200
{'timezone': -36000, 'sys': {'sunrise': 1759508591, 'country': 'US', 'sunset':
1759551433}, 'base': 'stations', 'main': {'pressure': 1015, 'feels_like': 83.39,
'temp_max': 80.11, 'temp': 80.11, 'temp_min': 80.11, 'humidity': 72, 'sea_level':
1015, 'grnd_level': 1013}, 'visibility': 10000, 'id': 5856195, 'clouds': {'all':
19}, 'coord': {'lon': -157.8583, 'lat': 21.3069}, 'name': 'Honolulu', 'cod': 200,
'weather': [{'id': 801, 'icon': '02d', 'main': 'Clouds', 'description': 'few
clouds'}], 'dt': 1759531076, 'wind': {'gust': 5.82, 'speed': 2.51, 'deg': 149}}

Welcome to Honolulu
Date: 10-3-2025
Time: 12:37 pm
Temperature: 80.11
Humidity: 72%
Current Conditions: Clouds, few clouds
```

If you experience problems, you can reset the Pico W by disconnecting and reconnecting the USB connector
from the laptop. This is preferable to disconnecting the USB connector from the Pico W board, as it may cause
issues with the board.

The following is the content of ‘`weather`’ with editing to make it readable:

```python
{
'timezone': -36000,
'sys': {
    'sunrise': 1759508591,
    'country': 'US',
    'sunset': 1759551433
    },
'base': 'stations',
'main': {
    'pressure': 1015,
    'feels_like': 83.39,
    'temp_max': 80.11,
    'temp': 80.11,
    'temp_min': 80.11,
    'humidity': 72,
```

{{< spoiler text="Original PDF page 6" >}}

[![Original Lab 6, page 6, including all figures and original layout](source-pages/page-06.webp)](source-pages/page-06.webp)

{{< /spoiler >}}

<!-- Source page 7 -->

```python
    'sea_level': 1015,
    'grnd_level': 1013
    },
'visibility': 10000,
'id': 5856195,
'clouds': {
    all': 19
    },
'coord': {
    'lon': -157.8583,
    'lat': 21.3069
    },
'name': 'Honolulu',
'cod': 200,
'weather': [
    {
        'id': 801,
        'icon': '02d',
        'main': 'Clouds',
        'description':
        'few clouds'
        }
    ],
'dt': 1759531076,
'wind': {
    'gust': 5.82,
    'speed': 2.51,
    'deg': 149
    }
}
```

Change your `secrets.py` file to include the Open Weather Map key:

```python
# secrets.py to access local WLAN
secrets = {
    'ssid': '<Your WLAN access>',
    'password': '<Your password>',
    'owm_key': '<Your OWM API key>'
}
```

Save it in your Pico W. You can add more secrets later if needed.

Create a library `do_connect`, which will connect the Pico W to the network:

```python
# do_connect.py
import network
import time
from secrets import secrets

def do_connect(ssid=secrets['ssid'],psk=secrets['password']):
    # Calling do_connect(), which has no input parameters, means that
    # the input parameters 'ssid' and 'psk' will be set to default:
    #     ssid=secrets['ssid']
    #     psk=secrets['password_home']
```

{{< spoiler text="Original PDF page 7" >}}

[![Original Lab 6, page 7, including all figures and original layout](source-pages/page-07.webp)](source-pages/page-07.webp)

{{< /spoiler >}}

<!-- Source page 8 -->

```python
    # If you want to change ssid or psk, make this explicit in the call,
    # e.g., do_connect(ssid='my_wlan') will change ssid but leave psk to the
    # default.  You can also change both ssid and psk or just psk.
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    wlan.connect(ssid, psk)

    # Wait for connect or fail
    wait = 10
    while wait > 0:
        if wlan.status() < 0 or wlan.status() >= 3:
            break
        wait -= 1
        print('waiting for connection...')
        time.sleep(1)

    # Handle connection error
    if wlan.status() != 3:
        raise RuntimeError('wifi connection failed')
    else:
        print('connected')
        ip=wlan.ifconfig()[0]
        return ip
```

Save do.connect.py in the Pico W.

Create a short test program to verify that `do.connect` works.

Rewrite `weather.py` to use `do.connect`.

Run it to make sure it works.

The following are for your reference:

Tutorial: Create Your Own Libraries in MicroPython (27 min):
[https://www.youtube.com/watch?v=lz_Gp-zDtKI&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=66](https://www.youtube.com/watch?v=lz_Gp-zDtKI&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=66)

Sunfounder has a collection of libraries at its web site:  https://www.sunfounder.com/
Go to the Online tutorial -&gt; Kepler Kit for Raspberry Pi Pico W:
[https://docs.sunfounder.com/projects/kepler-kit/en/latest/](https://docs.sunfounder.com/projects/kepler-kit/en/latest/)
Under Source Code, select SunFounder Kepler Kit. This will download a zipped folder kepler-kit-main. There is
a subfolder `iot`, which has its own `secrets.py` and `do_connect` files.

Tutorial: Create Your Own Libraries in MicroPython (27 min):
[https://www.youtube.com/watch?v=lz_Gp-zDtKI&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=66](https://www.youtube.com/watch?v=lz_Gp-zDtKI&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=66)

### 2.3 Remote sensorless weather station

Do the following task.

{{< spoiler text="Original PDF page 8" >}}

[![Original Lab 6, page 8, including all figures and original layout](source-pages/page-08.webp)](source-pages/page-08.webp)

{{< /spoiler >}}

<!-- Source page 9 -->

### Task 3. You will create a remote, sensorless weather station.

It’s the same type of weather station as in Task 2 but it’s remote because it will be disconnected from Thonny and the laptop. Its requirements are:

- A battery for power rather than the laptop

- Run without Thonny. It should run when powered up.

- OLED display presents IP address and weather data: date, time, temperature, and humidity.

- Be a web server to display weather data.  Use port 80.

Initially, the Pico W will display the IP address, date, time, temperature and humidity on the OLED display:

```text
192.168.0.231
10-07-2025
10:19 am
Temp: 78.94
Hum: 74%
```

It waits for requests from users. When it receives a request, the server will

- Update its information from openweathermap.org.

- Display it on the OLED display, and send it on a web page to the requester.

The web page looks like this:

```text
Date: 10-07-2025
Time: 10:19 am
Temperature: 78.94°F
Humidity: 68%
Count is 1
```

The Count is the total number of requests sent to the web server. Tracking this value is helpful for debugging
and monitoring network activity.

Keep in mind that openweathermap.org updates its data approximately every 10 minutes or longer, so frequent
requests may not yield new information.

Below are three useful programs.

Program 1:
This is a modified version of `weather.py` which is reorganized into a class called `OWMClient.` Follow these
steps:

- Create and run the program to verify that it functions correctly.

- Remove the final line, which executes the code directly.

- Save it as a library module named `owm.py` into the Pico W.

```python
# owm.py
import network
import time
```

{{< spoiler text="Original PDF page 9" >}}

[![Original Lab 6, page 9, including all figures and original layout](source-pages/page-09.webp)](source-pages/page-09.webp)

{{< /spoiler >}}

<!-- Source page 10 -->

```python
import urequests
from secrets import secrets
from do_connect import do_connect

"""
OWMClient: A MicroPython class for fetching and formatting weather data
from OpenWeatherMap using a Raspberry Pi Pico W.

Usage:
    from owm import OWMClient
    owm = OWMClient("Honolulu", "US")
    owm.fetch_weather()
    print(owm.get_temp())
"""
class OWMClient:
    """Fetches and formats weather data from OpenWeatherMap."""

    def __init__(self, city, country):
        self.city = city
        self.country = country
        self.api_key = secrets['owm_key']
        self.weather = None

    def fetch_weather(self):
        try:
            url = (
                f"https://api.openweathermap.org/data/2.5/weather?"

f"q={self.city},{self.country}&APPID={self.api_key}&units=imperial"
            )
            response = urequests.get(url)
            self.weather = response.json()
            response.close()
        except Exception as err:
            print(f"Failed to fetch weather: {err}")
            self.weather = None

    def get_date(self):
        if not self.weather:
            return "N/A"
        tm = time.localtime(self.weather['dt'])
        return f"{tm[1]:02}-{tm[2]:02}-{tm[0]}"

    def get_time(self):
        if not self.weather:
            return "N/A"
        tm = time.localtime(self.weather['dt'])
        hour = (tm[3] - 10) % 24  # Adjust for Honolulu time
        am_pm = 'am' if hour < 12 else 'pm'
        hour_display = hour if hour <= 12 else hour - 12
        minutes = f"{tm[4]:02}"
        return f"{hour_display}:{minutes} {am_pm}"

    def get_temp(self):
        if not self.weather:
```

{{< spoiler text="Original PDF page 10" >}}

[![Original Lab 6, page 10, including all figures and original layout](source-pages/page-10.webp)](source-pages/page-10.webp)

{{< /spoiler >}}

<!-- Source page 11 -->

```python
            return "N/A"
        return f"{self.weather['main']['temp']}°F"

    def get_humidity(self):
        if not self.weather:
            return "N/A"
        return f"{self.weather['main']['humidity']}%"

    def get_summary(self):
        return {
            "date": self.get_date(),
            "time": self.get_time(),
            "temperature": self.get_temp(),
            "humidity": self.get_humidity()
        }

    def display_summary(self):
        print("Weather Summary:")
        weather = self.get_summary()
        print("Date:", weather['date'])
        print("Time:", weather['time'])
        print("Temperature:", weather['temperature'])
        print("Humidity:", weather['humidity'])

def owm_client_test():  # Test code for OWMClient
                        # This is optional for the library
    ip=do_connect()  # Ensure Wi-Fi is connected
    print("IP:",ip)

    owm = OWMClient("Honolulu", "US")
    owm.fetch_weather()
    owm.display_summary()

owm_client_test()  # Delete this for the library
```

Program 2:
Create the following program, which is a simple web server with port 80. This will be the starting point of the
main routine of your program. Run the program to make sure it works.

```python
# owm_server.py
import machine
import socket
from secrets import secrets
from do_connect import do_connect
from owm import OWMClient

def generate_webpage(data):
    """Returns a simple HTML page with dynamic content."""
    return f"""\
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<!DOCTYPE html>
<html>
```

{{< spoiler text="Original PDF page 11" >}}

[![Original Lab 6, page 11, including all figures and original layout](source-pages/page-11.webp)](source-pages/page-11.webp)

{{< /spoiler >}}

<!-- Source page 12 -->

```python
  <body>
    <p>
      Date: {data['date']}<br>
      Time: {data['time']}<br>
      Temperature: {data['temperature']}<br>
      Humidity: {data['humidity']}<br>
      Count is {data['count']}<br>
    </p>
  </body>
</html>
"""

def serve(connection):
    """Handles incoming HTTP requests and serves the webpage."""

    data = {
        'count': 0,
        'date': 'N/A',
        'time': 'N/A',
        'temperature': 'N/A',
        'humidity': 'N/A'
    }

    while True:
        client, _ = connection.accept()
        try:
            request = client.recv(1024).decode()
            request_line = request.split('\r\n')[0]

            # Count only the root page request (not favicon or others)
            if request_line.startswith("GET / "):
                data['count'] += 1

            response = generate_webpage(data)
            client.send(response)
        except Exception as err:
            print(f"Request error: {err}")
        finally:
            client.close()

def open_socket(ip):
    """Opens a socket on port 80 and returns the connection object."""
    address = (ip, 80)
    print("IP address:", ip)
    connection = socket.socket()
    connection.bind(address)
    connection.listen(1)
    return connection

def run_server():
    """Initializes Wi-Fi and starts the web server."""
    try:
        ip = do_connect()
        if ip:
            connection = open_socket(ip)
```

{{< spoiler text="Original PDF page 12" >}}

[![Original Lab 6, page 12, including all figures and original layout](source-pages/page-12.webp)](source-pages/page-12.webp)

{{< /spoiler >}}

<!-- Source page 13 -->

```python
            serve(connection)
    except KeyboardInterrupt:
        machine.reset()

run_server()
```

Have the web server display Date, Time, Temperature, Humidity and Count, e.g.,

```text
Date: 10-07-2025
Time: 10:19 am
Temperature: 78.94°F
Humidity: 68%
Count is 1
```

Program 3:

Set up the OLED display on GP0 and GP1, Channel 0. Then test it with the following code:

```python
# oled.py
from machine import Pin,I2C,ADC
from ssd1306 import SSD1306_I2C
from time import sleep

try:
    i2c=I2C(0,sda=Pin(0),scl=Pin(1),freq=400000)
except Exception as err:
    print(f"Unable to instantiate i2c: {err}")
try:
    dsp=SSD1306_I2C(128,64,i2c) # 128 cols, 64
except Exception as err:
    print(f"Unable to initialize OLED: {err}")

while True:
    dsp.fill(0)
    dsp.text("128.255.123.227",0,0) # IP address the Pico W acquired.
    line=16
    dsp.text("07-22-2024",0,line)  # Date
    dsp.text("12noon",0,line+10)   # Time
    dsp.text("T: 100",0,line+20)   # Temperature
    dsp.text("H: 100%",0,line+30)  # Humidity
    dsp.show()
    sleep(1)
```

Add this into the main program (Program 2) and modify it so it also displays the IP address, Date, Time,
Temperature, and Humidity from Open Weather Map on the OLED Display, e.g.,

```text
192.168.0.231
10-07-2025
10:19 am
Temp: 78.94
Hum: 74%
```

{{< spoiler text="Original PDF page 13" >}}

[![Original Lab 6, page 13, including all figures and original layout](source-pages/page-13.webp)](source-pages/page-13.webp)

{{< /spoiler >}}

<!-- Source page 14 -->

Tip: The temperature retrieved from Open Weather Map has the degree symbol (`"°"`) . The OLED display
can’t display this symbol, so you can use the following to clean it up:

```python
weather['temperature'].replace("°", "")
```

Download the main program into Pico W as `main.py`.

You should be able to close Thonny, unplug the Pico W from your laptop, and then reconnect the Pico W to
your laptop, and it should be able to run.

Step 4:
Finally, have the Pico W run on the rechargeable battery.

Video of the implementation:
[https://youtube.com/shorts/cdOini_h5SA?feature=share](https://youtube.com/shorts/cdOini_h5SA?feature=share)
Notice that the

- Device is unconnected to the laptop.

- Server is working because the ‘count’ on the web page changes to 1, 2, and 3.

- OLED display changes from initially blank to displaying the weather data.

References about using the rechargeable battery:

Tutorial: Power Portable Projects with LiPo Rechargeable Battery (20 min)
[https://www.youtube.com/watch?v=NhfkOEmZoLQ&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=24](https://www.youtube.com/watch?v=NhfkOEmZoLQ&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=24)

A reference about how to connect the battery charger to the Pico W:
[Li-po Charger Module — SunFounder Kepler Kit for Raspberry Pi Pico W 1.0 documentation](https://docs.sunfounder.com/projects/kepler-kit/en/latest/component/component_lipo_charger.html)

## 3 Recursive Functions

We now shift our focus to recursive functions, a foundational concept in computer engineering that plays a
critical role in algorithm design and problem-solving.

Recursive functions are functions that call themselves, e.g.,

```python
 def sum(n):
     if n == 0:
         return 0
     else:
         return n + sum(n - 1)
```

We will present two examples of recursive functions.

### 3.1 Example 1: Factorial

Recursive functions are used to implement mathematical recurrence relations. For example, consider a
mathematical function called a factorial, which is written as n! and has the following definition

{{< spoiler text="Original PDF page 14" >}}

[![Original Lab 6, page 14, including all figures and original layout](source-pages/page-14.webp)](source-pages/page-14.webp)

{{< /spoiler >}}

<!-- Source page 15 -->

n! = 1,

if n = 0

![Equation and notation from Lab 6, source page 15](images/equation-p15-01.png)

![Equation and notation from Lab 6, source page 15](images/equation-p15-02.png)

We can define this function using a recurrence:

n! = 1,
if n = 0

n! = n*(n-1)! if n &gt; 0

![Equation and notation from Lab 6, source page 15](images/equation-p15-03.png)

```python
def factorial(n):
    if n == 0:
        return 1
    elif n > 0:
        return n*factorial(n - 1)
    return 0      #  for cases when n < 1.
```

![Equation and notation from Lab 6, source page 15](images/equation-p15-04.png)

Another way to compute n! is to use a loop, which is often referred to as an iterative method.

```text
if n<0:
    print("Error:  n < 0, n = ",n)
elif n==0:
    return 1
else # n > 0
    product=1
    for k in range(1,n+1):
        product = product*k
    return product
```

We will compare the difference between recursive and iterative computations later. For now, we will focus on
how recursive functions can solve problems.

### Task 4. Attached is a program factorial.py which computes factorials. Review and run it.

```python
# Two functions that computes the factorial number n!
# in two ways:  iterative and recursive.
#
# Recall that n! (or 'n factorial') is equal to
# n * (n-1) * (n-2) * ... * 2 * 1.
# We use this definition to develop an iterative function
#
# The factorial is also defined by the
# following recurrence for all nonnegative numbers, i.e.,
# 0, 1, 2,...:
#
#    0! = 1         if n = 0 or 1
#    n! = n*(n-1)!  if n > 1
#
# We use this to define a recursive function, i.e., a
```

{{< spoiler text="Original PDF page 15" >}}

[![Original Lab 6, page 15, including all figures and original layout](source-pages/page-15.webp)](source-pages/page-15.webp)

{{< /spoiler >}}

<!-- Source page 16 -->

```python
# function that calls itself
#
def fac_recursive(n):
    product=1
    if n==0 or n==1:
        product=1
    elif n>1:
        product=n*fac_recursive(n-1)
    elif n<0:
        print("Error in fac_recursive, n=",n)
    return product

def fac_iterative(n):
    product=-1
    if n<0:
        print("Error in fib_iterative, n=",n)
    elif n==0:
        product=1
    else: # n>0
        product=1
        for i in range(1,n+1):
            product=product*i
    return product

k=3
answer=fac_iterative(k)
print("Factorial iterative number "+str(k)+"! = ",answer)
answer=fac_recursive(k)
print("Factorial recursive number "+str(k)+"! = ",answer)

k=6
answer=fac_iterative(k)
print("Factorial iterative number "+str(k)+"! = ",answer)
answer=fac_recursive(k)
print("Factorial recursive number "+str(k)+"! = ",answer)
```

### 3.2 Example 2: Count balanced parentheses

While calculating a factorial iteratively is straightforward, it may prompt the question: Why use recursion at all?
To appreciate the power of recursion, let’s examine a problem where an iterative solution is less intuitive and
recursion provides a more natural fit—counting balanced parentheses sequences.

Balanced parentheses are sequences in which every opening parenthesis '(' is matched by a closing parenthesis
')', with proper nesting throughout.

Examples of balanced parentheses:

- `()`

- `(())`

- `(()())`

- `((()))`

{{< spoiler text="Original PDF page 16" >}}

[![Original Lab 6, page 16, including all figures and original layout](source-pages/page-16.webp)](source-pages/page-16.webp)

{{< /spoiler >}}

<!-- Source page 17 -->

and unbalanced parentheses:

- `(`

- `)`

- `(()`

- `())`

Let `paren(n)` equal the number of balanced parentheses for n pairs of parentheses; and we will let `paren(0)`
= 1 for mathematical purposes, just like 0! = 1. The following table has `paren(n)` for n = 1, 2, 3 and 4.

| n | paren(n) | The balanced parentheses |
| --- | --- | --- |
| 1 | 1 | () |
| 2 | 2 | ()()<br>(()) |
| 3 | 5 | ()()()<br>()(())<br>(())()<br>(()())<br>((())) |
| 4 | 14 | ()()()()<br>()()(())<br>()(())()<br>()(()())<br>()((()))<br>(())()()<br>(())(())<br>(()())()<br>((()))()<br>(()()())<br>(()(()))<br>((())())<br>((()()))<br>(((()))) |

To develop a recursive function, such as `parens(n)`, we go through the following steps:

- Step 1. Understand the Problem: Clearly define the problem you want to solve. Identify if it can be broken
  down into smaller subproblems that are similar to the original problem.

- Step 2.  Identify the Base Case(s): The base case(s) are the simplest possible scenarios where the problem
  can be directly solved without further recursion. These act as stopping conditions to prevent infinite
  recursion.

- Step 3.  Define the Recursive Case: Determine how the problem can be divided into smaller subproblems.
  Write the recursive case to call the function itself with these smaller subproblems.

- Step 4. Combine Results: If your problem involves combining results from the subproblems, specify how to
  combine these results to form the final solution.

- Step 5. Implement the Function: Write the code for the recursive function, incorporating the base case(s)
  and the recursive case.

- Step 6. Test the Function: Test your function with various inputs to ensure it works correctly, including edge
  cases.

Let’s apply it to our problem.

{{< spoiler text="Original PDF page 17" >}}

[![Original Lab 6, page 17, including all figures and original layout](source-pages/page-17.webp)](source-pages/page-17.webp)

{{< /spoiler >}}

<!-- Source page 18 -->

Step 1. Understand the Problem: The problem is to compute `paren(n)`, which is the number of balanced
parentheses with n pairs.

Step 2. Identify the Base Case(s): The base cases are `paren(0)` = 1 and `paren(1)` = 1.

Step 3. Define the Recursive Case: Given that we know the values of `paren(0)`, `paren(1)`, ..., `paren(n-1)`,
we want to compute value of `paren(n)`.

A subset of the balanced parentheses have matching first and last parentheses. Let’s call these enclosed
balanced parentheses because they are enclosed by their first and last parentheses. Here are examples of
enclosed balanced parentheses, where the enclosing parentheses are shown in red:

```text
(()())
((()))
(()(())
```

and here are examples of balanced parentheses that are not enclosed:

```text
(())()
()()()
()(())
```

Balanced parentheses always start with an enclosed balanced parentheses, e.g., as shown in red

```text
()(())()
(())()()
((()))()
(((())))
```

followed by balanced parentheses shown in green.

Let `paren(n,k)` equal the number of balanced parentheses of n pairs when the first enclosed balanced
parentheses has k pairs. For example, the following is a list of balanced parentheses, where

- There are n = 5 pairs

- The first enclosed balanced parentheses has k = 3 pairs, which is shown in red

- The remaining parentheses have n-k = 2 pairs, which are shown in green.

```text
(()())()()
(()())(())
((()))()()
((()))(())
```

Then `paren(5,3)` = 4.  Note that the remaining parentheses are balanced.

In general,

`paren(n,k) =` (# enclosed balanced parentheses with k pairs) X (# balanced parentheses with n-k pairs)

{{< spoiler text="Original PDF page 18" >}}

[![Original Lab 6, page 18, including all figures and original layout](source-pages/page-18.webp)](source-pages/page-18.webp)

{{< /spoiler >}}

<!-- Source page 19 -->

- (# enclosed balanced parentheses with k pairs) = `paren(k-1)` because

  - The enclosing parentheses encloses an instance of balanced parentheses with k-1 pairs.

  - Therefore, the number of enclosed balanced parentheses with k pairs equals the number of
  instances of balanced parentheses with k-1 pairs.

  - The number of instances of balanced parentheses with k-1 pairs equals `paren(k-1)`

- (# balanced parentheses with n-k pairs) = `paren(n-k)` by definition.

Then

`paren(n,k) = paren(k-1)X paren(n-k)`

In our example, there are two enclosed balanced parentheses with 3 pairs

```text
(()())
((()))
```

and they enclose two instances of balanced parentheses with 2 pairs, shown in black.

Then

```text
paren(n=5,k=3)  = paren(k-1=2)X paren(n-k=2)
= paren(2)X paren(2)



= 2 X 2



= 4
```

Step 4. Combine Results:

Notice that

`paren(n) = paren(n,1) + paren(n,2) + paren(n,3) + … + paren(n,n)`

because the right side of the equality considers all possible lengths of the first enclosed balanced parentheses.

Step 5. Implement the Function:

```python
def parens(num_pairs):
    if num_pairs==0 or num_pairs==1:
        return 1
    value=0
    for k in range(1,num_pairs+1):
        value=value+parens(k-1)*parens(num_pairs-k)
    return value
```

### 3.3 Example 3: List All Balanced Parentheses

To list all balanced parentheses, we need to do more work. Figure 1 illustrates how to build strings of balanced
parentheses, starting from the empty string until they become balanced parentheses with 3 pairs.

{{< spoiler text="Original PDF page 19" >}}

[![Original Lab 6, page 19, including all figures and original layout](source-pages/page-19.webp)](source-pages/page-19.webp)

{{< /spoiler >}}

<!-- Source page 20 -->

![Diagram from Lab 6, source page 20](images/figure-p20-01.png)

The figure shows that you start with an empty string. Then either

- Add a left paren “(“, which means you go down to the left in the figure

- Add a right paren “)”, which means you go down to the right in the figure.

There are two rules:

- You must have at least as many left parens as right. For example, at “`()`”,

  - You can’t add a right paren because the result will be “`())`”, which is unbalanced.

  - You can add a left paren because the result will be
  “`()(`”
  and there will be at least as many left parens as right.  Consequently, we can still build balanced
  parentheses such as
  “`()()()`” or
  “`()(())`”.

- You must have at most n = 3 left parens: This is obvious since we only have 3 pairs of parentheses.

The following recursive function displays all the balanced parentheses

```python
def gen_parens(n, s, num_left_parens, num_right_parens):
    if len(s) == 2*n:  # The string has all the pairs of parens
        print(s)
        return
    if num_left_parens < n:
        gen_parens(n,s+'(', num_left_parens+1, num_right_parens)
    if num_right_parens < num_left_parens:
        gen_parens(n,s+')', num_left_parens, num_right_parens+1)
```

Once the string “`s`” has all the n pairs of parentheses, then it’s displayed. If not then we add a left paren to “`s`”
and continue building the string. If “`s`” still needs parens and the number of right parens is less than the number
of left parents, then we add a right paren to “`s`” and continue building the string.

{{< spoiler text="Original PDF page 20" >}}

[![Original Lab 6, page 20, including all figures and original layout](source-pages/page-20.webp)](source-pages/page-20.webp)

{{< /spoiler >}}

<!-- Source page 21 -->

### Task 5. Attached is a program recursive.py shown below. It contains the functions

- `parens(num_pairs)`

- `gen_parens().`

Run it.

```python
# Recursive function examples
# The number of balanced parentheses with n pairs
def number_parens(num_pairs):
    if num_pairs==0 or num_pairs==1:
        return 1
    value=0
    for i in range(1,num_pairs+1):
        value=value+number_parens(i-1)*number_parens(num_pairs-i)
    return value

# Print all valid parentheses with n pairs
def gen_parens(n, s, num_left_parens, num_right_parens):
    if len(s) == 2*n:
        print(s)
        return
    if num_left_parens < n:
        gen_parens(n,s+'(', num_left_parens+1, num_right_parens)
    if num_right_parens < num_left_parens:
        gen_parens(n,s+')', num_left_parens, num_right_parens+1)

# Main code
for n in range(1,10):
    print('Number of parens for '+str(n)+' pairs: ',number_parens(n))

n = 3
print("")
print("All parens for "+str(n)+" pairs:")
gen_parens(n,'',0,0)

n = 4
print("")
print("All parens for "+str(n)+" pairs:")
gen_parens(n,'',0,0)
```

## 4 Algorithm Performance

An algorithm is a precise, step-by-step procedure for solving a problem or completing a task. In computer
science, it serves as the blueprint for how a program transforms input into output.

Here’s a simple algorithm to multiply two integers m and n, storing the result in p:

Algorithm (pseudocode):

Set p = 0
Repeat the following m times:

{{< spoiler text="Original PDF page 21" >}}

[![Original Lab 6, page 21, including all figures and original layout](source-pages/page-21.webp)](source-pages/page-21.webp)

{{< /spoiler >}}

<!-- Source page 22 -->

Add n to p

This can be implemented in MicroPython as:

```python
p = 0
for i in range(m):
    p = p + n
```

Algorithms don’t have to be written in code—they just need to be described clearly enough to be translated
into code. Whether expressed in pseudocode, flowcharts, or natural language, the key is precision and
completeness.

Most problems can be solved in multiple ways, each with its own algorithm. These algorithms often differ in
runtime efficiency, especially as input sizes grow. A faster algorithm can dramatically improve performance,
while a slower one may become unusable at scale.

In this module, we’ll explore and compare algorithms for two classic problems:

- Multiplying two integers

- Sorting a list of integers

By analyzing their runtime behavior, you’ll learn how algorithmic choices impact software performance—
especially in real-world systems.

### 4.1 Integer Multiply

The attached code “`multiply.py`” has three methods to multiply two integers `x` and `y` using the “`+`” and
shifting operations (“`<<`” and “`>>`”), but not the multiply “`*`” operation.  Method 1 is very basic; Method 2 is a
small improvement over the first; and Method 3 has a different approach, which leads to a significant
improvement.

Method 1:

Function `simple_mult(x,y)` adds the value `y` for a multiple of `x` times, e.g., if `x` = 200 and `y` = 3 then it will
add the value 3 for 200 times.

```python
def simple_mult(x,y):
    product=0
    for i in range(x):
        product += y
    return product
```

Method 2:

We can reduce the number of loops in Method 1 by switching `x` and `y` so that `x` is smaller. For example, if we
switch the values, so that `x` = 3 and `y` = 200 then the number of loops reduces from 200 to 3.

```python
def simple_mult2(x, y):
```

{{< spoiler text="Original PDF page 22" >}}

[![Original Lab 6, page 22, including all figures and original layout](source-pages/page-22.webp)](source-pages/page-22.webp)

{{< /spoiler >}}

<!-- Source page 23 -->

```python
    small=x
    large=y
    if small>large:
        small=y
        large=x
    product = simple_mult(small,large)
    return product
```

Method 3:

We will apply what we learned in Lab 1 about binary mathematics.

![Equation and notation from Lab 6, source page 23](images/equation-p23-01.png)

![Equation and notation from Lab 6, source page 23](images/equation-p23-02.png)

Then multiplying `x` with `y` :

![Equation and notation from Lab 6, source page 23](images/equation-p23-03.png)

![Equation and notation from Lab 6, source page 23](images/equation-p23-04.png)

![Equation and notation from Lab 6, source page 23](images/equation-p23-05.png)

Then

![Equation and notation from Lab 6, source page 23](images/equation-p23-06.png)

![Equation and notation from Lab 6, source page 23](images/equation-p23-07.png)

```python
def smart_mult(x,y):
    n=x
    m=y
    product=0
    for i in range(32):
        if (n&1)==1:
            product+=m
        n=n>>1
        m=m<<1
    return product
```

There are always 32 loops which is independent of the values in `x` and `y` . This can be a large reduction in run

![Equation and notation from Lab 6, source page 23](images/equation-p23-08.png)

4 billion. The number of loops for Methods 1 and 2 will be 4 billion, while Method 3 is 32.

{{< spoiler text="Original PDF page 23" >}}

[![Original Lab 6, page 23, including all figures and original layout](source-pages/page-23.webp)](source-pages/page-23.webp)

{{< /spoiler >}}

<!-- Source page 24 -->

### Task 6: Find the attached “multiply.py” program

The program compares four functions that will multiply 500000 with 3000:

- `simple_mult()`: Method 1.

- `simple_mult2()`: Method 2.

- `smart_mult()`: Method 3.

- `smart_mult2()`: An improvement of Method 3, which you will implement.

A copy of the program is also presented in Appendix A.

Currently, `smart_mult2()` is identical to `smart_mult()`. Note that when the variable `n` becomes 0, the
multiplication process is complete. Modify `smart_mult2()` to improve runtime efficiency by leveraging this
observation and incorporating the optimization strategies introduced in Method 2. See Appendix B for the
answer.

Run `multiply.py` which should give an output that looks something like this.

```text
simple_mult 500000 * 3000 = 1500000000: 3864432 us
simple_mult2 500000 * 3000 = 1500000000: 23604 us
smart_mult 500000 * 3000 = 1500000000: 1272 us
smart_mult2 500000 * 3000 = 1500000000: 881 us
```

The program uses the function `delay()` to measure the run times of a function.

```python
def delay(algorithm, name, x, y):
    """
    Example:
        delay(simple_mult, 'simple_mult', 3000, 500000)
    """
    start = time.ticks_us()
    result = algorithm(x, y)
    end = time.ticks_us()

    elapsed = time.ticks_diff(end, start)

    print(f"{name} {x} * {y} = {result}: {elapsed} us")
    return result
```

The function has the following input parameters:

- `algm`: The function whose run time will be measured

- `algm_name`: The name of the function as a text string

- `x`: First input parameter of the function

- `y`: Second input parameter of the function

Here’s how it works. The first line

```python
start = time.ticks_us()
```

{{< spoiler text="Original PDF page 24" >}}

[![Original Lab 6, page 24, including all figures and original layout](source-pages/page-24.webp)](source-pages/page-24.webp)

{{< /spoiler >}}

<!-- Source page 25 -->

will return the value of a hardware timer circuit (on the RP2040) that increments every microsecond. Therefore,
the function `time.ticks_us()` returns the number of microseconds that occurred since the RP2040 began
running. This timer circuit is used as a reference clock.

The second line

```python
result = algorithm(x, y)
```

will run the function `algm`. The third line

```python
end = time.ticks_us()
```

is another call to the reference clock to get another time in microseconds.

It’s natural to conclude that if `start` = 200 and `end` = 500 then the run time of `algorithm(x,y)` is 300
microseconds because 500 – 200 is the difference in times when the reference clock was accessed. However,
it’s not that simple.

![Equation and notation from Lab 6, source page 25](images/equation-p25-01.png)

The following is an example of wrap around when the timer is a 3-bit value. Suppose at the beginning, `start`
= 110 (binary). After 3 microseconds, the reference clock will have values

```text
110  # Starting timer value, which stored in start
111  # After 1 microsecond
000  # After 2 microseconds. Wraparound back to 0.
001  # After 3 microseconds. Ending timer value, which is stored in end.
```

and `end` = 001.  Note that `end` = 1 (decimal) and `start` = 6 (decimal). Therefore, `end–start` = `-5` which is
obviously wrong. Function `time.ticks_diff(t2,start)` will return the correct difference which is 3.  This
is used in Line 4:

```python
tdiff = time.ticks_diff(end,start)
```

Another approach to estimating run times is through mathematical analysis. For instance, the four functions
each contain loops that significantly influence their execution time. By examining the number of loop iterations,
we can derive a rough approximation of how long each function might take to run.

| Function | Number of iterations in the loop |
| --- | --- |
| simple_mult(x,y) | x |
| simple_mult2(x,y) | min(x,y) |
| smart_mult(x,y) | 32 |
| smart_mult2(x,y) | Less than or equal to 32 |

Although these estimates are quite rough, the run time formulas still reveal how execution time scales with
input size. This illustrates the concept of time complexity.

{{< spoiler text="Original PDF page 25" >}}

[![Original Lab 6, page 25, including all figures and original layout](source-pages/page-25.webp)](source-pages/page-25.webp)

{{< /spoiler >}}

<!-- Source page 26 -->

### 4.2 Sorting

Sorting is useful in everyday situations. For example, suppose you are a librarian with five books to shelve
with unique call numbers:

45, 12, 78, 34, 23

Shelving the books according to ascending call numbers will make it easier for patrons to find books:

12, 23, 34, 45, 78

View the following tutorial about sorting grades.
Tutorial: Create Functions to Average and Sort Grades in Micropython (44 min):
[https://www.youtube.com/watch?v=VwPrxsk0THo&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=62](https://www.youtube.com/watch?v=VwPrxsk0THo&list=PLGs0VKk2DiYz8js1SJog21cDhkBqyAhC5&index=62)

We will discuss three algorithms that sorts lists of values in ascending order.

- Selection Sort

- Bubble Sort

- Quick Sort

Selection Sort:

Next is a python implementation of Selection Sort, which is followed by an explanation.

```python
def swap(a, b):
    new_b=a
    new_a=b
    return new_a,new_b

def selection_sort(list_data):
    val=list_data
    n = len(val)
    for i in range(n):
        min_val = val[i]
        min_index = i
        for j in range(i,n):
            if val[j] < min_val:
                min_val=val[j]
                min_index=j
        val[i],val[min_index]=swap(val[i],val[min_index])
    return val
```

Selection Sort continually scans through the list, called `list_data`.

- The first scan will go through the entire list and find the smallest value. Then it swaps that value with
  the 0th element in the list.

- The second scan will go through the list but starting from the 1st element. It finds the smallest value and
  then swaps it with the 1st element in the list.

{{< spoiler text="Original PDF page 26" >}}

[![Original Lab 6, page 26, including all figures and original layout](source-pages/page-26.webp)](source-pages/page-26.webp)

{{< /spoiler >}}

<!-- Source page 27 -->

- The third scan will go through the list but starting from the 2nd element. It finds the smallest value and
  swaps it with the 2nd element in the list.

- And so on.

Eventually, we have a sorted list in ascending order.

Bubble Sort:

The following is a python implementation of Bubble Sort, which is followed by an explanation.

```python
def bubble_sort(list_data):
    val=list_data
    n=len(list_data)
    finished=False
    while finished==False:
        finished=True
        for i in range(n-1):
            if val[i]>val[i+1]:
                val[i],val[i+1]=swap(val[i],val[i+1])
                finished=False
    return val
```

Bubble Sort continually scans the list and swaps two consecutive elements that are out of order. It stops when
it can’t swap anymore.

Quick Sort:

Next is a python implementation of Quick Sort, which is followed by an explanation.

```python
# Start of quick sort code
def partition(val,lo,hi):
    pivot=val[hi]
    midpt=lo
    for j in range(lo,hi):
        if val[j]<=pivot:
            val[midpt],val[j]=swap(val[midpt],val[j])
            midpt+=1
    val[midpt],val[hi]=swap(val[midpt],val[hi])
    return midpt

def quick_sort_rec(val,lo,hi):
    if lo>=hi or lo<0:
        return
    p = partition(val,lo,hi)
    quick_sort_rec(val,lo,p-1)
    quick_sort_rec(val,p+1,hi)
    return val

def quick_sort(val):
    return quick_sort_rec(val,0,len(val)-1)
```

{{< spoiler text="Original PDF page 27" >}}

[![Original Lab 6, page 27, including all figures and original layout](source-pages/page-27.webp)](source-pages/page-27.webp)

{{< /spoiler >}}

<!-- Source page 28 -->

Quick Sort uses a “divide and conquer” strategy. It first partitions the input data list into two sublists so that
the left sublist has values that are less than the right sublist. Then Quick Sort is applied to each of the sublists.
Note that this is a recursive algorithm since Quick Sort calls itself.  Figure 2 illustrates this process.

![Diagram from Lab 6, source page 28](images/figure-p28-01.png)

We won’t discuss Quick Sort further since it will be covered in EE 367 Data Structures and Algorithms, but here’s
a reference for further reading:

[https://en.wikipedia.org/wiki/Quicksort](https://en.wikipedia.org/wiki/Quicksort)

### Task 7: Attached is a program sorting.py

The program runs the three algorithms to sort 1000 randomly generated values, and measures their run times. Run it. You should get an output that looks something like this:

```text
Selection sort Runtime:  3.718 sec
Bubble sort Runtime:  16.43 sec
Quick sort Runtime:  0.365 sec
```

We can also analyze the performance of the algorithms by using mathematics, which you will learn in EE 362
Discrete Math for Engineers and EE 367 Data Structures and Algorithms. The mathematical analysis will show

![Equation and notation from Lab 6, source page 28](images/equation-p28-01.png)

notation.

![Equation and notation from Lab 6, source page 28](images/equation-p28-02.png)

![Equation and notation from Lab 6, source page 28](images/equation-p28-03.png)

The following table compares the rate of growth of the functions. To get some idea of how this translates to
performance, the function values are also shown in microseconds. Note the considerable difference in times
when n is large.

{{< spoiler text="Original PDF page 28" >}}

[![Original Lab 6, page 28, including all figures and original layout](source-pages/page-28.webp)](source-pages/page-28.webp)

{{< /spoiler >}}

<!-- Source page 29 -->

| n | n² | n² microseconds | n log₂ n | n log₂ n microseconds |
| --- | --- | --- | --- | --- |
| 10² | 10⁴ | 10 ms | 6.6 × 10² | 0.6 ms |
| 10³ | 10⁶ | 1 sec | 1.0 × 10³ | 10 ms |
| 10⁴ | 10⁸ | 100 sec | 1.3 × 10⁵ | 0.1 sec |
| 10⁵ | 10¹⁰ | 2.7 hours | 1.7 × 10⁶ | 1.7 sec |
| 10⁶ | 10¹² | 11.6 days | 2.0 × 10⁷ | 20 sec |

To understand why mathematical analysis is vital in software development, consider the process of selecting a
sorting algorithm for your system. You implement several algorithms in Python and test them on lists of 100
elements. Each one performs flawlessly—completing almost instantly. Based on these results, you choose
Selection Sort, assuming its efficiency matches the others. But when your system processes real-world data with
input sizes in the millions, performance collapses. The software slows to a crawl, and the machine appears
unresponsive.

Had you analyzed the algorithms’ time complexity, you would have seen that Selection Sort’s quadratic growth
makes it unsuitable for large datasets. Quicksort, while not perfect, offers significantly better scalability. It may
run slower than expected—but it won’t bring your system to a standstill.

This scenario underscores the importance of understanding algorithmic time complexity—not just for small-
scale testing, but for building robust, scalable software systems.

### 4.3 Memory

Another critical design consideration in software development is memory usage, often referred to as space
requirements or space complexity. This is especially important in embedded systems, where available memory
is tightly constrained. For instance, the Raspberry Pi Pico offers just 264 KB of RAM and 2 MB of flash storage—
meaning both code and data must fit within these limits.

The most obvious space requirement is the memory needed to store input data. For example, when sorting a
list, the system must allocate enough memory to hold the entire list.

A less visible—but equally important—requirement is the memory consumed during function calls. When one
function (e.g., `f()`) calls another (e.g., `g()`), the system must store critical information to ensure that control
can return to `f()` and resume execution once `g()` finishes. This information is stored in a region of memory
called the stack, and each function call creates a stack frame.

If you've encountered a stack overflow, it means your program exceeded the stack’s memory capacity—often
due to deep or uncontrolled recursion. Recursive functions are particularly prone to this issue.

Consider the recursive function `fac_recursive(n)` from Task 3. It calls `fac_recursive(n-1)`, which calls
`fac_recursive(n-2)`, and so on. The stack must store frames for each active call:

- `fac_recursive(n)`

- `fac_recursive(n-1)`

- `…`

- `fac_recursive(2)`

{{< spoiler text="Original PDF page 29" >}}

[![Original Lab 6, page 29, including all figures and original layout](source-pages/page-29.webp)](source-pages/page-29.webp)

{{< /spoiler >}}

<!-- Source page 30 -->

- `fac_recursive(1)`

This results in n stack frames, which can consume significant memory if n is large. In embedded environments,
such depth can quickly exceed available stack space, leading to failure.

{{< spoiler text="Original PDF page 30" >}}

[![Original Lab 6, page 30, including all figures and original layout](source-pages/page-30.webp)](source-pages/page-30.webp)

{{< /spoiler >}}

<!-- Source page 31 -->

### Appendix A  Program multiply.py

```python
# Multiply integers functions
import time

def delay(algorithm, name, x, y):
    """
    Example:
        delay(simple_mult, 'simple_mult', 3000, 500000)
    """
    start = time.ticks_us()
    result = algorithm(x, y)
    end = time.ticks_us()

    elapsed = time.ticks_diff(end, start)

    print(f"{name} {x} * {y} = {result}: {elapsed} us")
    return result

def simple_mult(x, y):
    product=0
    for i in range(x):
        product += y
    return product

def simple_mult2(x, y):
    small=x
    large=y
    if small>large:
        small=y
        large=x
    product = simple_mult(small,large)
    return product

def smart_mult(x,y):
    n=x
    m=y
    product=0
    for i in range(32):
        if (n&1)==1:
            product+=m
        n=n>>1
        m=m<<1
    return product

def smart_mult2(x,y):
    n=x
    m=y
    product=0
    for i in range(32):
        if (n&1)==1:
            product+=m
        n=n>>1
        m=m<<1
```

{{< spoiler text="Original PDF page 31" >}}

[![Original Lab 6, page 31, including all figures and original layout](source-pages/page-31.webp)](source-pages/page-31.webp)

{{< /spoiler >}}

<!-- Source page 32 -->

```python
    return product

x=500000
y=3000

delay(simple_mult,"simple_mult",x,y)
delay(simple_mult2,"simple_mult2",x,y)
delay(smart_mult,"smart_mult",x,y)
delay(smart_mult2,"smart_mult2",x,y)
```

### Appendix B A Solution for multiply.py

```python
def smart_mult2(x,y):
    small=x
    large=y
    if small>large:
        small=y
        large=x
    product=0

    while small!=0:
        if (small&1)==1:
            product+=large
        small=small>>1
        large=large<<1

    return product
```

### Appendix C  A Solution for the Remote Sensorless Weather Station

```python
import machine
import socket
from secrets import secrets
from do_connect import do_connect
from owm import OWMClient
from machine import Pin,I2C,ADC
from ssd1306 import SSD1306_I2C
from time import sleep

def generate_webpage(data):
    """Returns a simple HTML page with dynamic content."""
    return f"""\
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<!DOCTYPE html>
<html>
  <body>
    <p>
      Date: {data['date']}<br>
      Time: {data['time']}<br>
      Temperature: {data['temperature']}<br>
```

{{< spoiler text="Original PDF page 32" >}}

[![Original Lab 6, page 32, including all figures and original layout](source-pages/page-32.webp)](source-pages/page-32.webp)

{{< /spoiler >}}

<!-- Source page 33 -->

```python
      Humidity: {data['humidity']}<br>
      Count is {data['count']}<br>
    </p>
  </body>
</html>
"""

def serve(connection,ip):
    """Handles incoming HTTP requests and serves the webpage."""
    owm = OWMClient("Honolulu", "US")

    oled = OLEDDisplay(ip,0,0,1,400000)

    data = {
        'count': 0,
        'date': 'N/A',
        'time': 'N/A',
        'temperature': 'N/A',
        'humidity': 'N/A'
    }

    while True:
        client, _ = connection.accept()
        try:
            request = client.recv(1024).decode()
            request_line = request.split('\r\n')[0]

            # Count only the root page request (not favicon or others)
            if request_line.startswith("GET / "):
                data['count'] += 1

            owm.fetch_weather()
            weather = owm.get_summary()
            data.update(weather)

            oled.display(data,ip)

            response = generate_webpage(data)
            client.send(response)
        except Exception as err:
            print(f"Request error: {err}")
        finally:
            client.close()

def open_socket(ip):
    """Opens a socket on port 80 and returns the connection object."""
    address = (ip, 80)
    print("IP address:", ip)
    connection = socket.socket()
    connection.bind(address)
    connection.listen(1)
    return connection

def run_server():
    """Initializes Wi-Fi and starts the web server."""
```

{{< spoiler text="Original PDF page 33" >}}

[![Original Lab 6, page 33, including all figures and original layout](source-pages/page-33.webp)](source-pages/page-33.webp)

{{< /spoiler >}}

<!-- Source page 34 -->

```python
    try:
        ip = do_connect()
        if ip:
            connection = open_socket(ip)
            serve(connection,ip)
    except KeyboardInterrupt:
        machine.reset()

class OLEDDisplay:
    def __init__(self,ip,channel,sda_pin,scl_pin,freq):
        try:
            self.i2c=I2C(channel,sda=Pin(sda_pin),scl=Pin(scl_pin),freq=freq)
        except Exception as err:
            print(f"Unable to instantiate i2c: {err}")
        try:
            self.dsp=SSD1306_I2C(128,64,self.i2c) # 128 cols, 64
        except Exception as err:
            print(f"Unable to initialize OLED: {err}")
        weather={
            'date':'',
            'time':'',
            'temperature':'',
            'humidity':''
            }
        self.display(weather,ip)

    def display(self, weather, ip):
        if not hasattr(self, 'dsp'):
            print("OLED display not initialized.")
            return
        self.dsp.fill(0)
        self.dsp.show()
        self.dsp.text(ip, 0, 0)
        line = 16
        self.dsp.text(weather['date'], 0, line)
        self.dsp.text(weather['time'], 0, line + 10)
        self.dsp.text("T: "+weather['temperature'].replace("°", ""), 0, line+20)
        self.dsp.text("H: " + weather['humidity'], 0, line + 30)
        self.dsp.show()

run_server()
```

{{< spoiler text="Original PDF page 34" >}}

[![Original Lab 6, page 34, including all figures and original layout](source-pages/page-34.webp)](source-pages/page-34.webp)

{{< /spoiler >}}
