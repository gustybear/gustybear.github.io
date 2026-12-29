`timescale 1ns/1ps
// Supplied four-digit hexadecimal display; seg[6:0]={g,f,e,d,c,b,a}.
module hex_display(input wire clk, input wire rst,
 input wire [15:0] value, output reg [6:0] seg,
 output reg [3:0] an, output wire dp);
 reg [17:0] scan=0;
 reg [3:0] digit;
 always @(posedge clk) if(rst) scan<=0; else scan<=scan+1'b1;
 always @* begin
   an=4'b1111; digit=4'h0;
   case(scan[17:16])
     0:begin an=4'b1110; digit=value[3:0];end
     1:begin an=4'b1101; digit=value[7:4];end
     2:begin an=4'b1011; digit=value[11:8];end
     3:begin an=4'b0111; digit=value[15:12];end
   endcase
   case(digit)
     0:seg=7'b1000000;1:seg=7'b1111001;2:seg=7'b0100100;
     3:seg=7'b0110000;4:seg=7'b0011001;5:seg=7'b0010010;
     6:seg=7'b0000010;7:seg=7'b1111000;8:seg=7'b0000000;
     9:seg=7'b0010000;10:seg=7'b0001000;11:seg=7'b0000011;
     12:seg=7'b1000110;13:seg=7'b0100001;14:seg=7'b0000110;
     15:seg=7'b0001110;default:seg=7'b1111111;
   endcase
 end
 assign dp=1'b1;
endmodule
