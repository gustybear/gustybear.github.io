module lab15_serial(input wire clk,rst,input wire in_valid,output wire in_ready,
 input wire [31:0] a_vector,b_vector,output wire out_valid,input wire out_ready,
 output reg signed [17:0] result);
localparam IDLE=0,RUN=1,HOLD=2;
reg [1:0] state,index;reg [31:0] aq,bq;reg signed [17:0] accumulator;
wire signed [7:0] a=$signed(aq[8*index+:8]);
wire signed [7:0] b=$signed(bq[8*index+:8]);
wire signed [15:0] product=a*b;
// TODO L15A: advance the index and accumulate a sign-extended product.
wire [1:0] following_index=index;
wire signed [17:0] next_sum=accumulator;
assign in_ready=(state==IDLE)&&!rst;
assign out_valid=(state==HOLD)&&!rst;
always @(posedge clk) begin
 if(rst) begin state<=IDLE;index<=0;aq<=0;bq<=0;accumulator<=0;result<=0;end
 else case(state)
  IDLE:if(in_valid) begin aq<=a_vector;bq<=b_vector;index<=0;accumulator<=0;state<=RUN;end
  RUN:begin
   accumulator<=next_sum;
   if(index==3) begin result<=next_sum;state<=HOLD;end
   else index<=following_index;
  end
  HOLD:if(out_ready) state<=IDLE;
  default:state<=IDLE;
 endcase
end
endmodule
