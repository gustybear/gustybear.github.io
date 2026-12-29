import machine
from machine import Timer, Pin, I2C, ADC
import network, socket, utime, urequests
from secrets import secrets
from do_connect import do_connect

class MyWeather:
    def __init__(self):
        self.sensor = ADC(4)
        self.CONVERSION_FACTOR = 3.3/65535  # 16-bit ADC resolution
        self.TEMP_OFFSET = 0.706 # Voltage at 27 degrees C
        self.TEMP_SLOPE = 0.001721 # Volts per degree C
        self.fahrenheit = 0.0
        self.humidity = 0.0

    def update(self):
        try:
            raw = self.sensor.read_u16()
            voltage = raw * self.CONVERSION_FACTOR
            celsius = 27 - (voltage - self.TEMP_OFFSET) / self.TEMP_SLOPE
            self.fahrenheit = celsius * 9 / 5 + 32

        except Exception as e:
            print("temp sensor error:", e)

    def get_fahrenheit(self):
        return f"{self.fahrenheit:03.1f}F"

    def get_humidity(self):
        return f"{self.humidity:03.1f}%"

class MyClock:
    def __init__(self):
        self.hours = 0
        self.minutes = 0
        self.seconds = 0
        self.changed = False

    def init(self):
        try:
            url = "https://timeapi.io/api/Time/current/zone?timeZone=Pacific/Honolulu"
            response = urequests.get(url)
            data = response.json()
            self.hours = data["hour"]
            self.minutes = data["minute"]
            self.seconds = data["seconds"]
        except Exception as e:
            print("Clock init error:", e)

    def inc_sec(self):
        self.seconds += 1
        if self.seconds >= 60:
            self.seconds = 0

    def get_time(self):
        current_time = f"{self.hours:02}:{self.minutes:02}:{self.seconds:02}"
        return current_time

# Thonny shell display
class MyShellDisplay:
    def __init__(self, my_clock, my_weather):
        self.clock = my_clock
        self.weather = my_weather
        self.ip = ""
        
    def setup_ip(self, my_ip):
        self.ip = my_ip
        
    def show(self):
        print("IP:", self.ip)
        print("Time:", self.clock.get_time())
        print("Temperature:", self.weather.get_fahrenheit())
        print("Humidity:", self.weather.get_humidity())

# Web Server
class MyServer:
    def __init__(self, ip, clock, weather):
        self.ip = ip
        self.port = 80
        self.clock = clock
        self.weather = weather
        self.location = "Honolulu"
        self.web_downloads = 0

        self.connection = socket.socket()
        self.connection.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        self.connection.bind((self.ip, self.port))
        self.connection.listen(1)
        print("Web server listening on", self.ip)

    def start(self):
        while True:
            client = self.connection.accept()[0]
            request = str(client.recv(1024))
            if request[7] == ' ':
                self.web_downloads += 1
            self.weather.update()
            html = self.webpage()
            client.send(html)
            client.close()

    def webpage(self):
        return f"""\
HTTP/1.1 200 OK

<!DOCTYPE html>
<html>
<body>
<p>
Aloha<br>
Location: {self.location}<br>
Time: {self.clock.get_time()}<br>
Temp: {self.weather.get_fahrenheit()}<br>
Humidity: {self.weather.get_humidity()}<br>
Count: {self.web_downloads}<br>
</p>
</body>
</html>
"""

# Main Setup
try:
    ip = do_connect()
except KeyboardInterrupt:
    machine.reset()

weather = MyWeather()

clock = MyClock()
clock.init()

if input("Run web server?(Y/N):") == "Y":
    server = MyServer(ip, clock, weather)
    server.start()
else:
    my_shell = MyShellDisplay(clock, weather)
    my_shell.setup_ip(ip)
    try:
        while True:
            clock.inc_sec()
            weather.update()
            my_shell.show()
            utime.sleep(1)
    except KeyboardInterrupt:
        print("Shutting down...")

    