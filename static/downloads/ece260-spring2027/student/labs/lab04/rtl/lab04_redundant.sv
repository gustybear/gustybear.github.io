// Supplied baseline, including the revised fault requirement.
module lab04_redundant(input wire [3:0] controls,input wire fault,
                       output wire grant,output wire alert);
    wire a=controls[0], b=controls[1], c=controls[2], d=controls[3];
    wire g0=(~d & ~a & b & c) | (~d & ~a & b & ~c) |
            (~d & a & c & b) | (~d & a & c & ~b);
    wire a0=(d & a) | (d & ~a) | (b & c & d) | (b & c & ~d);
    assign grant = g0 & ~fault;
    assign alert = a0 | fault;
endmodule
