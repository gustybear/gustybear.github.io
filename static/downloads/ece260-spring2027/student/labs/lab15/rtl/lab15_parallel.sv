module lab15_parallel(input wire clk,rst,input wire in_valid,output wire in_ready,
 input wire [31:0] a_vector,b_vector,output reg out_valid,input wire out_ready,
 output reg signed [17:0] result);
wire signed [7:0] a0=$signed(a_vector[7:0]),a1=$signed(a_vector[15:8]),a2=$signed(a_vector[23:16]),a3=$signed(a_vector[31:24]);
wire signed [7:0] b0=$signed(b_vector[7:0]),b1=$signed(b_vector[15:8]),b2=$signed(b_vector[23:16]),b3=$signed(b_vector[31:24]);
wire signed [15:0] p0=a0*b0,p1=a1*b1,p2=a2*b2,p3=a3*b3;
wire signed [16:0] pair0=$signed({p0[15],p0})+$signed({p1[15],p1});
wire signed [16:0] pair1=$signed({p2[15],p2})+$signed({p3[15],p3});
// TODO L15B: combine both signed 17-bit pair sums into an exact signed18-bit sum.
wire signed [17:0] total=18'sd0;
assign in_ready=(!out_valid||out_ready)&&!rst;
always @(posedge clk) begin
 if(rst) begin out_valid<=0;result<=0;end
 else if(in_ready) begin
  out_valid<=in_valid;
  if(in_valid) result<=total;
 end
end
endmodule
