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
