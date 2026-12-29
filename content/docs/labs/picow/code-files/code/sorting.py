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
