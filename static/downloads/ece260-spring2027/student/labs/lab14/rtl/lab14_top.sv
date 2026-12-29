// Supplied fixed-trace board experiment, using the same 14 requests as traces.csv.
// Complete lab14_lookup before comparing direct-mapped and two-way results.
module lab14_demo #(parameter WAYS=1)(input wire clk,rst,
 output reg done,output reg error,output reg [4:0] completed,
 output wire [31:0] hits,misses,service,output reg [31:0] last_data,
 output reg last_hit);
reg [4:0] position;
reg waiting;
reg [7:0] address;
always @* begin
 case(position)
  0:address=8'h00;1:address=8'h04;2:address=8'h00;3:address=8'h40;
  4:address=8'h00;5:address=8'h40;6:address=8'h10;7:address=8'h14;
  8:address=8'h50;9:address=8'h10;10:address=8'h80;11:address=8'h40;
  12:address=8'h80;13:address=8'h00;default:address=8'h00;
 endcase
end
wire req_valid=!rst&&!done&&!waiting;
wire req_ready,rsp_valid,rsp_hit;
wire [31:0] rsp_data,elapsed;
wire [31:0] expected=32'd3+32'd17*{26'b0,address[7:2]};
lab14_cache #(WAYS,3) cache(clk,rst,req_valid,address,req_ready,
 rsp_valid,1'b1,rsp_data,rsp_hit,hits,misses,service,elapsed);
always @(posedge clk) begin
 if(rst) begin
  position<=0;waiting<=0;done<=0;error<=0;completed<=0;last_data<=0;last_hit<=0;
 end else if(!done) begin
  if(req_valid&&req_ready) waiting<=1;
  if(rsp_valid) begin
   waiting<=0;completed<=completed+1'b1;last_data<=rsp_data;last_hit<=rsp_hit;
   if(rsp_data!=expected) error<=1;
   if(position==13) done<=1;
   else position<=position+1'b1;
  end
 end
end
endmodule

// sw[2]: 0=direct mapped, 1=two way. sw[1:0]: hits, misses, service, completed.
// Values are hexadecimal. LED15=data error, LED14=done, LED13=last response hit;
// LED[7:0] is the low byte of the last returned word. btn[0] restarts both caches.
module lab14_top(input wire clk,input wire [15:0] sw,input wire [4:0] btn,
 output wire [15:0] led,output wire [6:0] seg,output wire [3:0] an,output wire dp);
wire rst;reset_sync reset_input(clk,btn[0],rst);
(* ASYNC_REG="TRUE" *) reg [2:0] select_meta=0,select_sync=0;
always @(posedge clk) begin select_meta<=sw[2:0];select_sync<=select_meta;end
wire d0,e0,h0,d1,e1,h1;wire [4:0] c0,c1;
wire [31:0] hits0,misses0,service0,data0,hits1,misses1,service1,data1;
lab14_demo #(1) direct(clk,rst,d0,e0,c0,hits0,misses0,service0,data0,h0);
lab14_demo #(2) two_way(clk,rst,d1,e1,c1,hits1,misses1,service1,data1,h1);
reg [15:0] shown;
always @* begin
 case(select_sync[1:0])
  0:shown=select_sync[2]?hits1[15:0]:hits0[15:0];
  1:shown=select_sync[2]?misses1[15:0]:misses0[15:0];
  2:shown=select_sync[2]?service1[15:0]:service0[15:0];
  3:shown=select_sync[2]?{11'b0,c1}:{11'b0,c0};
 endcase
end
assign led=select_sync[2]?{e1,d1,h1,5'b0,data1[7:0]}:{e0,d0,h0,5'b0,data0[7:0]};
hex_display display(clk,rst,shown,seg,an,dp);
endmodule
