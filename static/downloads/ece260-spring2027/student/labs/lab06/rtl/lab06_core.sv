module lab06_core(input wire [7:0] a,b,input wire [1:0] op,
    output wire [7:0] result,output wire carry,overflow,zero);
    // TODO: ADD 00, SUB 01, AND 10, XOR 11, with specified flags.
    // Explicitly widen arithmetic before calculating carry/no-borrow.
    assign result=8'h00;
    assign carry=1'b0;
    assign overflow=1'b0;
    assign zero=1'b0;
endmodule
