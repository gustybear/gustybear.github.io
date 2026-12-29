// Runtime vector loader: no compile-time-only demonstration vectors.
module lab15_board #(parameter ENGINE=-1)(input wire clk,input wire [15:0] sw,input wire [4:0] btn,
 output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp);
wire rst=btn[0];wire [4:1] pulse,level;
genvar g;generate for(g=1;g<5;g=g+1) begin: buttons
 button_conditioner bc(.clk(clk),.rst(rst),.raw(btn[g]),.level(level[g]),.pulse(pulse[g]));
end endgenerate
reg [31:0] staging_a,staging_b,snapshot_a,snapshot_b;
reg selected_parallel,pending,busy;reg [1:0] page;
wire sr,pr,sv,pv;wire signed [17:0] sy,py;
wire chosen_valid=selected_parallel?pv:sv;
wire chosen_ready=selected_parallel?pr:sr;
wire signed [17:0] chosen_result=selected_parallel?py:sy;
wire consume=pulse[3];
// Fixed-engine wrappers elaborate only one kernel for controlled resource comparison.
generate
 if(ENGINE!=1) begin: use_serial
  lab15_serial serial(clk,rst,pending&&!selected_parallel,sr,snapshot_a,snapshot_b,sv,consume&&!selected_parallel,sy);
 end else begin: no_serial
  assign sr=1'b0;assign sv=1'b0;assign sy=18'sd0;
 end
 if(ENGINE!=0) begin: use_parallel
  lab15_parallel parallel(clk,rst,pending&&selected_parallel,pr,snapshot_a,snapshot_b,pv,consume&&selected_parallel,py);
 end else begin: no_parallel
  assign pr=1'b0;assign pv=1'b0;assign py=18'sd0;
 end
endgenerate
reg tracking;reg [15:0] age,measured_latency;reg signed [17:0] saved_result;
wire [7:0] staged=sw[10]?staging_b[8*sw[9:8]+:8]:staging_a[8*sw[9:8]+:8];
reg [15:0] display_value;
always @* begin
 case(page)
  0:display_value={{8{staged[7]}},staged};
  1:display_value=saved_result[15:0];
  2:display_value={14'b0,saved_result[17:16]};
  3:display_value=measured_latency;
 endcase
end
hex_display display(.clk(clk),.rst(rst),.value(display_value),.seg(seg),.an(an),.dp(dp));
assign led={saved_result[17],pending,selected_parallel,chosen_valid,busy,sw[10],sw[9:8],staged};
always @(posedge clk) begin
 if(rst) begin
  staging_a<=0;staging_b<=0;snapshot_a<=0;snapshot_b<=0;
  selected_parallel<=(ENGINE==1);pending<=0;busy<=0;page<=0;
  tracking<=0;age<=0;measured_latency<=0;saved_result<=0;
 end else begin
  if(pulse[4]) page<=page+1'b1;
  // Load has priority over launch. Staging can be edited during an active transaction.
  if(pulse[1]) begin
   if(sw[10]) staging_b[8*sw[9:8]+:8]<=sw[7:0];
   else staging_a[8*sw[9:8]+:8]<=sw[7:0];
  end else if(pulse[2]&&!busy) begin
   snapshot_a<=staging_a;snapshot_b<=staging_b;selected_parallel<=(ENGINE==1)?1'b1:((ENGINE==0)?1'b0:sw[11]);pending<=1;busy<=1;
  end
  if(pending&&chosen_ready) begin pending<=0;tracking<=1;age<=0;end
  else if(tracking) begin
   if(chosen_valid) begin saved_result<=chosen_result;measured_latency<=age;tracking<=0;end
   else age<=age+1'b1;
  end
  if(chosen_valid&&consume) busy<=0;
 end
end
endmodule

// Interactive comparison: SW11 chooses the kernel at launch.
module lab15_top(input wire clk,input wire [15:0] sw,input wire [4:0] btn,
 output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp);
lab15_board #(.ENGINE(-1)) board(clk,sw,btn,led,seg,an,dp);
endmodule
// Same loader and display; only the selected kernel is elaborated.
module lab15_serial_top(input wire clk,input wire [15:0] sw,input wire [4:0] btn,
 output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp);
lab15_board #(.ENGINE(0)) board(clk,sw,btn,led,seg,an,dp);
endmodule
module lab15_parallel_top(input wire clk,input wire [15:0] sw,input wire [4:0] btn,
 output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp);
lab15_board #(.ENGINE(1)) board(clk,sw,btn,led,seg,an,dp);
endmodule
