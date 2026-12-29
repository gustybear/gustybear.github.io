`timescale 1ns/1ps
// Two synchronizer stages, then STABLE_CYCLES opposite-level samples.
// At 100 MHz, 1,000,000 samples = 10 ms. pulse marks a debounced rising edge.
module button_conditioner #(parameter integer STABLE_CYCLES=1000000)(
 input wire clk,rst,raw, output reg level=0, output reg pulse=0);
 localparam integer CW=(STABLE_CYCLES<2)?1:$clog2(STABLE_CYCLES);
 (* ASYNC_REG="TRUE" *) reg sync1=0,sync2=0;
 reg [CW-1:0] count=0;
 always @(posedge clk) begin
   if(rst) begin sync1<=0;sync2<=0;count<=0;level<=0;pulse<=0;end
   else begin
     sync1<=raw;sync2<=sync1;pulse<=0;
     if(sync2==level) count<=0;
     else if(count==STABLE_CYCLES-1) begin
       level<=sync2; pulse<=sync2; count<=0;
     end else count<=count+1'b1;
   end
 end
endmodule
