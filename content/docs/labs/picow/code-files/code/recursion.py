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
