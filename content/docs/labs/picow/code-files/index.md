---
title: "Supplied Python code files"
subtitle: "Raspberry Pi Pico W laboratories"
date: 2026-12-29
type: book
draft: false
commentable: false
weight: 13
---

[All lab materials](../)

These are the standalone source files supplied with Labs 6 and 7. Inline examples and exercises also appear in the individual lab chapters. The original filenames, including `multipy.py`, are retained.

[Download the Lab 6 code archive](lab-06-code.zip)

## factorial.py

[Download factorial.py](code/factorial.py)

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
#    n! = 1         if n = 0 or 1
#    n! = n*(n-1)!  if n > 1
#
# We use this to define a recursive function, i.e., a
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

## multipy.py

[Download multipy.py](code/multipy.py)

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
    return product

x=500000
y=3000

delay(simple_mult,"simple_mult",x,y)
delay(simple_mult2,"simple_mult2",x,y)
delay(smart_mult,"smart_mult",x,y)
delay(smart_mult2,"smart_mult2",x,y)
```

## multitask.py

[Download multitask.py](code/multitask.py)

```python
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
```

## recursion.py

[Download recursion.py](code/recursion.py)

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

## sorting.py

[Download sorting.py](code/sorting.py)

```python
# Sorting

# Testing functions
def test_algm(algm,algm_name,val):
    import time
    test_val=val.copy()
    t1 = time.ticks_ms()
    result = algm(test_val)
    t2 = time.ticks_ms()
    tdiff = time.ticks_diff(t2,t1)
    print(algm_name+" Runtime: ",tdiff/1000.0,"sec")
    num_out_of_order(result)
    return

def num_out_of_order(val):
    result=0
    n=len(val)
    for i in range(n-1):
        if val[i]>val[i+1]:
            result=result+1
    print("Number of consecutive numbers out of order:",result)

def show_alg_sort(algm,algm_name,val):
    v = val.copy()
    sorted_list=algm(val.copy())
    print(algm_name+" sorted list:")
    list_display(sorted_list,10)
    return

# Create list of numbers to sort
def list_create(n):
    import random
    random.seed(19)
    list_data=[]
    for i in range(n):
        list_data.append(random.randrange(10*n))
    return list_data

# Display a list with a column width
def list_display(list_data, row_width):
    list_length=len(list_data)
    data_row=[]
    for i in range(list_length):
        if i%row_width==0:
            data_row=[]
        data_row.append(list_data[i])
        if i%row_width==row_width-1:
            print(data_row)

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
    
row_length=10

list_short = list_create(20)
list_long = list_create(1000)

print("Random list of length",len(list_short))
list_display(list_short,row_length)

print("")
show_alg_sort(selection_sort,"Selection sort",list_short)
print("")
show_alg_sort(bubble_sort,"Bubble sort",list_short)
print("")
show_alg_sort(quick_sort,"Quick sort",list_short)

print('')
print("Another random list of length",len(list_long))
num_out_of_order(list_long)
print("")
test_algm(selection_sort,"Selection sort",list_long)
print("")
test_algm(bubble_sort,"Bubble sort",list_long)
print("")
test_algm(quick_sort,"Quick sort",list_long)
```
