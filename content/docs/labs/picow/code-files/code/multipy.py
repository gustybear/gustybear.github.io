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