`timescale 1ns/1ps
module lab01_core(input wire a,b,output wire y);
 // TODO: y is 1 exactly when a and b differ. Replace the incorrect expression.
 assign y=a & b;
endmodule
